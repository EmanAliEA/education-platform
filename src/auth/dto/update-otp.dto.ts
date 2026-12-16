import { PartialType } from '@nestjs/swagger';
import { CreateOtpDto } from './otp.dto.js';

export class UpdateOtpDto extends PartialType(CreateOtpDto) {}
