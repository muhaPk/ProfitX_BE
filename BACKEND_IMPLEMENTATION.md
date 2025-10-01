# Bitcoin Address Monitoring - Backend Implementation Guide

## Overview
This document outlines the backend implementation for Bitcoin address monitoring using NestJS and BlockCypher API.

## Required Dependencies

```bash
npm install @nestjs/axios axios @nestjs/config @nestjs/schedule
```

## Database Schema

### Bitcoin Address Table
```sql
CREATE TABLE bitcoin_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  address VARCHAR(255) NOT NULL UNIQUE,
  label VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Bitcoin Transactions Table
```sql
CREATE TABLE bitcoin_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  address_id UUID NOT NULL REFERENCES bitcoin_addresses(id),
  tx_hash VARCHAR(255) NOT NULL UNIQUE,
  amount BIGINT NOT NULL, -- in satoshis
  confirmations INTEGER DEFAULT 0,
  block_height INTEGER,
  timestamp TIMESTAMP NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('received', 'sent')),
  status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'confirmed', 'failed')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Environment Variables

```env
# .env
BLOCKCYPHER_API_KEY=your_blockcypher_api_key
BLOCKCYPHER_WEBHOOK_URL=https://your-domain.com/api/v1/bitcoin/webhook
BLOCKCYPHER_BASE_URL=https://api.blockcypher.com/v1/btc/main
```

## Implementation Files

### 1. Bitcoin Module (`src/bitcoin/bitcoin.module.ts`)

```typescript
import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { BitcoinService } from './bitcoin.service';
import { BitcoinController } from './bitcoin.controller';
import { BitcoinWebhookController } from './bitcoin-webhook.controller';

@Module({
  imports: [HttpModule, ConfigModule],
  controllers: [BitcoinController, BitcoinWebhookController],
  providers: [BitcoinService],
  exports: [BitcoinService],
})
export class BitcoinModule {}
```

### 2. Bitcoin Service (`src/bitcoin/bitcoin.service.ts`)

```typescript
import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BitcoinAddress } from './entities/bitcoin-address.entity';
import { BitcoinTransaction } from './entities/bitcoin-transaction.entity';

@Injectable()
export class BitcoinService {
  private readonly logger = new Logger(BitcoinService.name);
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    @InjectRepository(BitcoinAddress)
    private readonly addressRepository: Repository<BitcoinAddress>,
    @InjectRepository(BitcoinTransaction)
    private readonly transactionRepository: Repository<BitcoinTransaction>,
  ) {
    this.baseUrl = this.configService.get<string>('BLOCKCYPHER_BASE_URL');
    this.apiKey = this.configService.get<string>('BLOCKCYPHER_API_KEY');
  }

  async generateAddress(userId: string): Promise<BitcoinAddress> {
    // Generate a new Bitcoin address (you might use a wallet service)
    const address = this.generateBitcoinAddress(); // Implement this method
    
    const bitcoinAddress = this.addressRepository.create({
      userId,
      address,
      label: `User ${userId} Address`,
    });

    return await this.addressRepository.save(bitcoinAddress);
  }

  async getUserAddress(userId: string): Promise<BitcoinAddress | null> {
    return await this.addressRepository.findOne({
      where: { userId },
    });
  }

  async getAddressBalance(address: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/addrs/${address}/balance`, {
          params: { token: this.apiKey },
        }),
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Error fetching balance for address ${address}:`, error);
      throw error;
    }
  }

  async getAddressTransactions(address: string): Promise<any[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/addrs/${address}/txs`, {
          params: { token: this.apiKey },
        }),
      );
      return response.data.txs || [];
    } catch (error) {
      this.logger.error(`Error fetching transactions for address ${address}:`, error);
      throw error;
    }
  }

  async setupWebhook(address: string): Promise<void> {
    try {
      const webhookUrl = this.configService.get<string>('BLOCKCYPHER_WEBHOOK_URL');
      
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
      const { address, tx_hash, confirmations, block_height, timestamp } = data;
      
      // Find the address in our database
      const bitcoinAddress = await this.addressRepository.findOne({
        where: { address },
      });

      if (!bitcoinAddress) {
        this.logger.warn(`Received webhook for unknown address: ${address}`);
        return;
      }

      // Check if transaction already exists
      const existingTransaction = await this.transactionRepository.findOne({
        where: { txHash: tx_hash },
      });

      if (existingTransaction) {
        // Update existing transaction
        existingTransaction.confirmations = confirmations;
        existingTransaction.blockHeight = block_height;
        existingTransaction.status = confirmations >= 6 ? 'confirmed' : 'pending';
        await this.transactionRepository.save(existingTransaction);
      } else {
        // Create new transaction
        const transaction = this.transactionRepository.create({
          addressId: bitcoinAddress.id,
          txHash: tx_hash,
          amount: data.value || 0,
          confirmations,
          blockHeight: block_height,
          timestamp: new Date(timestamp),
          type: 'received',
          status: confirmations >= 6 ? 'confirmed' : 'pending',
        });

        await this.transactionRepository.save(transaction);
      }

      this.logger.log(`Processed transaction ${tx_hash} for address ${address}`);
    } catch (error) {
      this.logger.error('Error processing webhook transaction:', error);
      throw error;
    }
  }

  private generateBitcoinAddress(): string {
    // Implement Bitcoin address generation
    // This is a simplified example - use a proper Bitcoin library
    return 'bc1' + Math.random().toString(36).substring(2, 15);
  }
}
```

### 3. Bitcoin Controller (`src/bitcoin/bitcoin.controller.ts`)

```typescript
import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BitcoinService } from './bitcoin.service';

@Controller('bitcoin')
@UseGuards(JwtAuthGuard)
export class BitcoinController {
  constructor(private readonly bitcoinService: BitcoinService) {}

  @Get('address')
  async getAddress(@Request() req) {
    const userId = req.user.id;
    let address = await this.bitcoinService.getUserAddress(userId);
    
    if (!address) {
      address = await this.bitcoinService.generateAddress(userId);
      // Setup webhook for the new address
      await this.bitcoinService.setupWebhook(address.address);
    }

    return {
      success: true,
      data: address,
    };
  }

  @Get('balance')
  async getBalance(@Request() req) {
    const userId = req.user.id;
    const address = await this.bitcoinService.getUserAddress(userId);
    
    if (!address) {
      return {
        success: false,
        message: 'No Bitcoin address found',
      };
    }

    const balance = await this.bitcoinService.getAddressBalance(address.address);
    
    return {
      success: true,
      data: {
        address: address.address,
        balance: balance.balance,
        confirmedBalance: balance.confirmed,
        unconfirmedBalance: balance.unconfirmed,
        lastUpdated: new Date().toISOString(),
      },
    };
  }

  @Get('transactions')
  async getTransactions(@Request() req) {
    const userId = req.user.id;
    const address = await this.bitcoinService.getUserAddress(userId);
    
    if (!address) {
      return {
        success: false,
        message: 'No Bitcoin address found',
      };
    }

    const transactions = await this.bitcoinService.getAddressTransactions(address.address);
    
    return {
      success: true,
      data: transactions,
    };
  }
}
```

### 4. Bitcoin Webhook Controller (`src/bitcoin/bitcoin-webhook.controller.ts`)

```typescript
import { Controller, Post, Body, Logger } from '@nestjs/common';
import { BitcoinService } from './bitcoin.service';

@Controller('bitcoin/webhook')
export class BitcoinWebhookController {
  private readonly logger = new Logger(BitcoinWebhookController.name);

  constructor(private readonly bitcoinService: BitcoinService) {}

  @Post()
  async handleWebhook(@Body() data: any) {
    this.logger.log('Received Bitcoin webhook:', JSON.stringify(data));
    
    try {
      await this.bitcoinService.processWebhookTransaction(data);
      return { success: true };
    } catch (error) {
      this.logger.error('Error processing webhook:', error);
      return { success: false, error: error.message };
    }
  }
}
```

## Setup Instructions

1. **Install Dependencies:**
   ```bash
   npm install @nestjs/axios axios @nestjs/config @nestjs/schedule
   ```

2. **Add to App Module:**
   ```typescript
   import { BitcoinModule } from './bitcoin/bitcoin.module';
   
   @Module({
     imports: [
       // ... other imports
       BitcoinModule,
     ],
   })
   export class AppModule {}
   ```

3. **Configure Environment Variables:**
   Add the BlockCypher API key and webhook URL to your `.env` file.

4. **Run Database Migrations:**
   Create and run migrations for the Bitcoin tables.

5. **Test the Implementation:**
   - Test address generation
   - Test balance fetching
   - Test webhook processing

## Security Considerations

1. **API Key Protection:** Store BlockCypher API key securely
2. **Webhook Validation:** Validate webhook signatures
3. **Rate Limiting:** Implement rate limiting for API calls
4. **Error Handling:** Comprehensive error handling and logging
5. **Data Validation:** Validate all incoming data

## Monitoring and Maintenance

1. **Log Monitoring:** Monitor webhook processing logs
2. **Balance Sync:** Regular balance synchronization
3. **Webhook Health:** Monitor webhook delivery status
4. **Database Cleanup:** Regular cleanup of old transactions
