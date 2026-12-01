import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AuthGuard } from './auth.guard.js';
import { PrismaService } from './prisma.service.js';
import { AwsDiscoveryService } from './aws-discovery.service.js';

@Module({
  imports: [
    JwtModule.register({ secret: process.env.JWT_SECRET, signOptions: { expiresIn: '8h' } }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
  ],
  controllers: [AppController],
  providers: [PrismaService, AuthGuard, AwsDiscoveryService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
