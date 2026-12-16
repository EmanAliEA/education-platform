import { Module } from '@nestjs/common';
import { AuthService } from '../services/auth.service.js';
import { AuthController } from '../controllers/auth.controller.js';
import { UsersModule } from '../../users/users.module.js';
import { OtpModule } from './otp.module.js';
import { JwtAuthProvider } from '../providers/jwt-auth.provider.js';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule } from '@nestjs/config';

@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtAuthProvider],
  imports: [UsersModule, OtpModule, PassportModule, ConfigModule],
  exports: [PassportModule],
})
export class AuthModule {}
