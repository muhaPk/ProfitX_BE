import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBitcoinAddressDto {
  @ApiProperty({ description: 'User ID who owns this address' })
  @IsString()
  userId: string;

  @ApiProperty({ description: 'Bitcoin address string' })
  @IsString()
  address: string;

  @ApiProperty({ description: 'Optional label for the address', required: false })
  @IsOptional()
  @IsString()
  label?: string;
}





