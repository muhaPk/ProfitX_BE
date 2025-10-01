import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class AddressesService {
  constructor(private prisma: PrismaService) {}

  create(createAddressDto: CreateAddressDto) {
    return this.prisma.addresses.create({ data: createAddressDto });
  }

  findAll() {
    return this.prisma.addresses.findMany();
  }

  findOne(id: string) {
    return this.prisma.addresses.findUnique({ where: { id } });
  }

  update(id: string, updateAddressDto: UpdateAddressDto) {
    return this.prisma.addresses.update({ where: { id }, data: updateAddressDto });
  }

  remove(id: string) {
    return this.prisma.addresses.delete({ where: { id } });
  }
}

