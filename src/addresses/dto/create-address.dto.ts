import { IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAddressDto {
  @ApiProperty({ description: 'User ID who owns this address', example: 'uuid-string' })
  @IsString()
  user_id: string;

  @ApiProperty({ description: 'Address text', example: '123 Main St, City, Country' })
  @IsString()
  address: string;

  @ApiProperty({ description: 'Address status', example: false, required: false })
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}
