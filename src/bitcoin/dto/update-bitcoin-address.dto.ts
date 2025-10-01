import { PartialType } from '@nestjs/swagger';
import { CreateBitcoinAddressDto } from './create-bitcoin-address.dto';

export class UpdateBitcoinAddressDto extends PartialType(CreateBitcoinAddressDto) {}





