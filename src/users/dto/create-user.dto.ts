import {
  IsPhoneNumber,
  IsString,
  MaxLength,
  MinLength,
  IsEnum
} from 'class-validator';
import { UserRole } from '../../prisma/types.js';


export class CreateUserDto {
  @IsString()
  name: string;

  @IsString()
  @MinLength(8)
  @MaxLength(18)
  password: string;

  @IsString()
  @IsPhoneNumber()
  phone: string;

  @IsEnum(UserRole)
  role: UserRole;

}
