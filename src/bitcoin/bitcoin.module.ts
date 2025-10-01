import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { BitcoinService } from './bitcoin.service';
import { BitcoinController } from './bitcoin.controller';
import { BitcoinWebhookController } from './bitcoin-webhook.controller';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [HttpModule, ConfigModule, AuthModule, PrismaModule],
  controllers: [BitcoinController, BitcoinWebhookController],
  providers: [BitcoinService],
  exports: [BitcoinService],
})
export class BitcoinModule {}





