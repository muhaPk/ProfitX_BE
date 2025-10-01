import { Controller, Post, Body, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BitcoinService } from './bitcoin.service';

@ApiTags('Bitcoin Webhook')
@Controller('bitcoin/webhook')
export class BitcoinWebhookController {
  private readonly logger = new Logger(BitcoinWebhookController.name);

  constructor(private readonly bitcoinService: BitcoinService) {}

  @Post()
  @ApiOperation({ summary: 'Handle Bitcoin transaction webhook from BlockCypher' })
  @ApiResponse({ status: 200, description: 'Webhook processed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid webhook data' })
  async handleWebhook(@Body() data: any) {
    this.logger.log('Received Bitcoin webhook:', JSON.stringify(data));
    
    try {
      await this.bitcoinService.processWebhookTransaction(data);
      return { 
        success: true,
        message: 'Webhook processed successfully'
      };
    } catch (error) {
      this.logger.error('Error processing webhook:', error);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to process webhook',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}





