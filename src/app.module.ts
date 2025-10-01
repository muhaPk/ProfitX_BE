import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { AddressesModule } from './addresses/addresses.module';
import { BitcoinModule } from './bitcoin/bitcoin.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    AuthModule,
    PrismaModule,
    UserModule,
    AddressesModule,
    BitcoinModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
