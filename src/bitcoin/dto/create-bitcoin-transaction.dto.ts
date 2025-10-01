import { IsString, IsNumber, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBitcoinTransactionDto {
  @ApiProperty({ description: 'Bitcoin address ID' })
  @IsString()
  addressId: string;

  @ApiProperty({ description: 'Transaction hash' })
  @IsString()
  txHash: string;

  @ApiProperty({ description: 'Transaction amount in satoshis' })
  @IsNumber()
  amount: number;

  @ApiProperty({ description: 'Number of confirmations', required: false })
  @IsOptional()
  @IsNumber()
  confirmations?: number;

  @ApiProperty({ description: 'Block height', required: false })
  @IsOptional()
  @IsNumber()
  blockHeight?: number;

  @ApiProperty({ description: 'Transaction timestamp' })
  @IsDateString()
  timestamp: string;

  @ApiProperty({ description: 'Transaction type', enum: ['received', 'sent'] })
  @IsEnum(['received', 'sent'])
  type: 'received' | 'sent';

  @ApiProperty({ description: 'Transaction status', enum: ['pending', 'confirmed', 'failed'] })
  @IsEnum(['pending', 'confirmed', 'failed'])
  status: 'pending' | 'confirmed' | 'failed';
}





