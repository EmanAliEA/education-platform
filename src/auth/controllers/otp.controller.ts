import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Throttle } from '@nestjs/throttler';
import { OtpService } from '../services/otp.service.js';
import { CreateOtpDto, VerifyOtpDto } from '../dto/otp.dto.js';

@Controller('otp')
export class OtpController {
  constructor(private readonly otpService: OtpService) {}

  /**
   * Send an OTP code to a user's registered email or phone
   * @throws {400} Validation failed
   * @throws {404} User not found
   */
  @Public()
  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  sendOtp(@Body() createOtpDto: CreateOtpDto) {
    return this.otpService.requestOtp(createOtpDto);
  }

  /**
   * Verify an OTP code sent to a user's registered email or phone
   * @throws {400} Validation failed
   * @throws {404} User not found
   */
  @Public()
  @Post('verify-otp')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  verifyOtp(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.otpService.verifyOtp(verifyOtpDto);
  }
}
