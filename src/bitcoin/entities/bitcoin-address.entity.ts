import { ApiProperty } from '@nestjs/swagger';

export class BitcoinAddress {
  @ApiProperty({ description: 'Unique identifier for the Bitcoin address' })
  id: string;

  @ApiProperty({ description: 'User ID who owns this address' })
  userId: string;

  @ApiProperty({ description: 'Bitcoin address string' })
  address: string;

  @ApiProperty({ description: 'Optional label for the address', required: false })
  label?: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}





