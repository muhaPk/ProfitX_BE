import { Controller, Get, Post, Body, Param, UseGuards, Request, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { BitcoinService } from './bitcoin.service';

@ApiTags('Bitcoin')
@Controller('bitcoin')
@UseGuards(AuthGuard())
@ApiBearerAuth()
export class BitcoinController {
  constructor(private readonly bitcoinService: BitcoinService) {}

  @Get('address')
  @ApiOperation({ summary: 'Get Bitcoin address for user (if activated)' })
  @ApiResponse({ status: 200, description: 'Bitcoin address retrieved successfully' })
  @ApiResponse({ status: 404, description: 'No activated address found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAddress(@Request() req) {
    try {
      const userId = req.user.id;
      const address = await this.bitcoinService.getUserAddress(userId);
      
      if (!address) {
        return {
          success: false,
          message: 'No activated address found. Please activate an address first.',
          data: null,
        };
      }

      return {
        success: true,
        data: address,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to get Bitcoin address',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('address/activate')
  @ApiOperation({ summary: 'Activate a Bitcoin address for user' })
  @ApiResponse({ status: 201, description: 'Bitcoin address activated successfully' })
  @ApiResponse({ status: 400, description: 'User already has an activated address' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async activateAddress(@Request() req) {
    try {
      const userId = req.user.id;
      
      // Check if user already has an activated address
      const existingAddress = await this.bitcoinService.getUserAddress(userId);
      if (existingAddress) {
        return {
          success: false,
          message: 'User already has an activated address',
          data: existingAddress,
        };
      }

      // Activate a new address
      const address = await this.bitcoinService.activateAddress(userId);

      return {
        success: true,
        message: 'Bitcoin address activated successfully',
        data: address,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to activate Bitcoin address',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('balance')
  @ApiOperation({ summary: 'Get Bitcoin balance for user' })
  @ApiResponse({ status: 200, description: 'Balance retrieved successfully' })
  @ApiResponse({ status: 404, description: 'No Bitcoin address found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getBalance(@Request() req) {
    try {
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
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to get balance',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get Bitcoin transaction history for user' })
  @ApiResponse({ status: 200, description: 'Transactions retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getTransactions(@Request() req) {
    try {
      const userId = req.user.id;
      const transactions = await this.bitcoinService.getUserTransactions(userId);
      
      return {
        success: true,
        data: transactions,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to get transactions',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('sync/:address')
  @ApiOperation({ summary: 'Sync transactions for a specific address' })
  @ApiResponse({ status: 200, description: 'Transactions synced successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async syncTransactions(@Param('address') address: string) {
    try {
      await this.bitcoinService.syncAddressTransactions(address);
      
      return {
        success: true,
        message: 'Transactions synced successfully',
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Failed to sync transactions',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
