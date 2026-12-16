import {
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
  IsEnum
} from 'class-validator';
import { UserRole } from '../../prisma/types.js';
export class RegisterDto {
  @IsString()
  name: string;

  @IsString()
  @MinLength(8)
  @MaxLength(18)
  password: string;

  @IsString()
  @IsPhoneNumber()
  phone: string;

  @IsString()
  role:string
}

export class LoginDto {
  @IsString()
  @MinLength(8)
  @MaxLength(18)
  password: string;

  @IsString()
  @IsPhoneNumber()
  phone: string;
}

export class ResetPassDto {
  @IsString()
  @IsPhoneNumber()
  phone: string; // phone 

  @IsString()
  @MinLength(8)
  @MaxLength(18)
  newPassword: string;
}
