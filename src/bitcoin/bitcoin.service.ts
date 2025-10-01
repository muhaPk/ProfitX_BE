import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { PrismaService } from 'src/prisma/prisma.service';
import { BitcoinAddress } from './entities/bitcoin-address.entity';

@Injectable()
export class BitcoinService {
  private readonly logger = new Logger(BitcoinService.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    this.baseUrl = this.configService.get<string>('BLOCKCYPHER_BASE_URL') || 'https://api.blockcypher.com/v1/btc/main';
    this.apiKey = this.configService.get<string>('BLOCKCYPHER_API_KEY');
  }

  async activateAddress(userId: string): Promise<BitcoinAddress> {
    // Get an available address from the Addresses table
    const availableAddress = await this.getAvailableAddress();
    
    if (!availableAddress) {
      throw new Error('No available addresses found in the system');
    }

    // Toggle the status and assign to user
    await this.prisma.addresses.update({
      where: { id: availableAddress.id },
      data: { 
        user_id: userId,
        status: !availableAddress.status // Toggle the status
      },
    });
    
    // Check if BitcoinAddress already exists for this user
    let bitcoinAddress = await this.prisma.bitcoinAddress.findFirst({
      where: { userId },
    });

    if (bitcoinAddress) {
      // Update existing BitcoinAddress with new address
      bitcoinAddress = await this.prisma.bitcoinAddress.update({
        where: { id: bitcoinAddress.id },
        data: {
          address: availableAddress.address,
          label: `User ${userId} Address`,
        },
      });
    } else {
      // Create new BitcoinAddress entry
      bitcoinAddress = await this.prisma.bitcoinAddress.create({
        data: {
          userId,
          address: availableAddress.address,
          label: `User ${userId} Address`,
        },
      });
    }

    // Setup webhook for the new address
    await this.setupWebhook(availableAddress.address);

    return bitcoinAddress;
  }

  async getUserAddress(userId: string): Promise<BitcoinAddress | null> {
    // First check if user already has an address in BitcoinAddress table
    let bitcoinAddress = await this.prisma.bitcoinAddress.findFirst({
      where: { userId },
    });

    // If not found, check if user has an address in the Addresses table
    if (!bitcoinAddress) {
      const userAddress = await this.prisma.addresses.findFirst({
        where: { user_id: userId },
      });

      if (userAddress) {
        // Create BitcoinAddress entry for consistency
        bitcoinAddress = await this.prisma.bitcoinAddress.create({
          data: {
            userId,
            address: userAddress.address,
            label: `User ${userId} Address`,
          },
        });
      }
    }

    return bitcoinAddress;
  }

  async getAddressBalance(address: string): Promise<any> {
    try {
      if (!this.apiKey) {
        this.logger.warn('BLOCKCYPHER_API_KEY not configured, returning mock balance');
        return {
          balance: 0,
          confirmed: 0,
          unconfirmed: 0,
          address: address,
        };
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/addrs/${address}/balance`, {
          params: { token: this.apiKey },
        }),
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching balance for address ${address}:`, error);
      
      // Return mock data if API fails
      return {
        balance: 0,
        confirmed: 0,
        unconfirmed: 0,
        address: address,
        error: 'API not configured or address not found',
      };
    }
  }

  async getAddressTransactions(address: string): Promise<any[]> {
    try {
      if (!this.apiKey) {
        this.logger.warn('BLOCKCYPHER_API_KEY not configured, returning empty transactions');
        return [];
      }

      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/addrs/${address}/txs`, {
          params: { token: this.apiKey },
        }),
      );
      return response.data.txs || [];
    } catch (error) {
      this.logger.error(`Error fetching transactions for address ${address}:`, error);
      return []; // Return empty array instead of throwing
    }
  }

  async getUserTransactions(userId: string): Promise<any[]> {
    const address = await this.getUserAddress(userId);
    if (!address) {
      return [];
    }

    return await this.prisma.bitcoinTransaction.findMany({
      where: { addressId: address.id },
      orderBy: { timestamp: 'desc' },
    });
  }

  async setupWebhook(address: string): Promise<void> {
    try {
      const webhookUrl = this.configService.get<string>('BLOCKCYPHER_WEBHOOK_URL');
      
      if (!webhookUrl) {
        this.logger.warn('BLOCKCYPHER_WEBHOOK_URL not configured, skipping webhook setup');
        return;
      }

      await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/hooks`, {
          event: 'tx-confirmation',
          address: address,
          url: webhookUrl,
          token: this.apiKey,
        }),
      );
      
      this.logger.log(`Webhook setup for address: ${address}`);
    } catch (error) {
      this.logger.error(`Error setting up webhook for address ${address}:`, error);
      throw error;
    }
  }

  async processWebhookTransaction(data: any): Promise<void> {
    try {
      const { address, tx_hash, confirmations, block_height, timestamp, value } = data;
      
      // Find the address in our database
      const bitcoinAddress = await this.prisma.bitcoinAddress.findFirst({
        where: { address },
      });

      if (!bitcoinAddress) {
        this.logger.warn(`Received webhook for unknown address: ${address}`);
        return;
      }

      // Check if transaction already exists
      const existingTransaction = await this.prisma.bitcoinTransaction.findFirst({
        where: { txHash: tx_hash },
      });

      if (existingTransaction) {
        // Update existing transaction
        await this.prisma.bitcoinTransaction.update({
          where: { id: existingTransaction.id },
          data: {
            confirmations,
            blockHeight: block_height,
            status: confirmations >= 6 ? 'confirmed' : 'pending',
          },
        });
      } else {
        // Create new transaction
        await this.prisma.bitcoinTransaction.create({
          data: {
            addressId: bitcoinAddress.id,
            txHash: tx_hash,
            amount: BigInt(value || 0),
            confirmations,
            blockHeight: block_height,
            timestamp: new Date(timestamp),
            type: 'received',
            status: confirmations >= 6 ? 'confirmed' : 'pending',
          },
        });
      }

      this.logger.log(`Processed transaction ${tx_hash} for address ${address}`);
    } catch (error) {
      this.logger.error('Error processing webhook transaction:', error);
      throw error;
    }
  }

  async syncAddressTransactions(address: string): Promise<void> {
    try {
      const transactions = await this.getAddressTransactions(address);
      
      const bitcoinAddress = await this.prisma.bitcoinAddress.findFirst({
        where: { address },
      });

      if (!bitcoinAddress) {
        this.logger.warn(`Address not found in database: ${address}`);
        return;
      }

      for (const tx of transactions) {
        const existingTransaction = await this.prisma.bitcoinTransaction.findFirst({
          where: { txHash: tx.hash },
        });

        if (!existingTransaction) {
          await this.prisma.bitcoinTransaction.create({
            data: {
              addressId: bitcoinAddress.id,
              txHash: tx.hash,
              amount: BigInt(tx.total || 0),
              confirmations: tx.confirmations || 0,
              blockHeight: tx.block_height,
              timestamp: new Date(tx.received || tx.confirmed),
              type: 'received',
              status: (tx.confirmations || 0) >= 6 ? 'confirmed' : 'pending',
            },
          });
        }
      }

      this.logger.log(`Synced ${transactions.length} transactions for address ${address}`);
    } catch (error) {
      this.logger.error(`Error syncing transactions for address ${address}:`, error);
      throw error;
    }
  }

  private async getAvailableAddress(): Promise<any> {
    // First try to get an unused address
    let address = await this.prisma.addresses.findFirst({
      where: {
        OR: [
          { status: false }, // Not used
          { user_id: null }, // No user assigned
        ],
      },
      orderBy: {
        createdAt: 'asc', // Get the oldest available address
      },
    });

    // If no unused addresses, get the oldest used address to cycle through
    if (!address) {
      address = await this.prisma.addresses.findFirst({
        where: {
          status: true, // Used addresses
        },
        orderBy: {
          updatedAt: 'asc', // Get the least recently updated address
        },
      });
    }

    return address;
  }

  private generateBitcoinAddress(): string {
    // This is a simplified example - use a proper Bitcoin library in production
    // For demo purposes, we'll generate a valid-looking testnet address
    // Using a more realistic format for Bitcoin addresses
    const randomBytes = Array.from({ length: 20 }, () => 
      Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
    ).join('');
    
    // Generate a valid-looking testnet address (bc1 prefix for bech32)
    return `bc1q${randomBytes}`;
  }
}
