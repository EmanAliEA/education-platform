import { Module } from '@nestjs/common';
import { OtpController } from '../controllers/otp.controller.js';
import { OtpService } from '../services/otp.service.js';
import { RedisModule } from '../../redis/redis.module.js';
import { NotificationModule } from './notification.module.js';
import { UsersModule } from '../../users/users.module.js';

@Module({
  controllers: [OtpController],
  providers: [OtpService],
  exports: [OtpService],
  imports: [RedisModule, NotificationModule, UsersModule],
})
export class OtpModule {}
