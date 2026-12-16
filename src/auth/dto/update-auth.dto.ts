import { PartialType } from '@nestjs/swagger';
import { RegisterDto } from './auth.dto.js';

export class UpdateAuthDto extends PartialType(RegisterDto) {}
