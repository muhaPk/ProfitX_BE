import { ApiProperty } from '@nestjs/swagger';

export class BitcoinTransaction {
  @ApiProperty({ description: 'Unique identifier for the transaction' })
  id: string;

  @ApiProperty({ description: 'Bitcoin address ID' })
  addressId: string;

  @ApiProperty({ description: 'Transaction hash' })
  txHash: string;

  @ApiProperty({ description: 'Transaction amount in satoshis' })
  amount: bigint;

  @ApiProperty({ description: 'Number of confirmations' })
  confirmations: number;

  @ApiProperty({ description: 'Block height', required: false })
  blockHeight?: number;

  @ApiProperty({ description: 'Transaction timestamp' })
  timestamp: Date;

  @ApiProperty({ description: 'Transaction type', enum: ['received', 'sent'] })
  type: 'received' | 'sent';

  @ApiProperty({ description: 'Transaction status', enum: ['pending', 'confirmed', 'failed'] })
  status: 'pending' | 'confirmed' | 'failed';

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}





