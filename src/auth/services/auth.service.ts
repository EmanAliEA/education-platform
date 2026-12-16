import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto, RegisterDto, ResetPassDto } from '../dto/auth.dto.js';
import { UsersService } from '../../users/users.service.js';
import { OtpService } from './otp.service.js';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { UserRole } from '../../prisma/types.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly otpService: OtpService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  SHORT_SESSION_MS = 24 * 60 * 60 * 1000; // 24h when rememberMe is false

  private isUniqueViolation(error: unknown): boolean {
    if (!error || typeof error !== 'object') return false;
    const err = error as { code?: unknown; cause?: { code?: unknown } };
    return err.code === '23505' || err.cause?.code === '23505';
  }

  async register(registerDto: RegisterDto) {
    // check if phone already exists
    const existingByPhone = registerDto.phone
      ? await this.usersService.findOne(registerDto.phone)
      : null;
    if (existingByPhone) {
      throw new ConflictException('Phone number already exists');
    }
    //hash password
    const hashedPassword = await this.passwordHasher.hash(registerDto.password);

    //send otp or not
    // create user with pending status till check otp
    try {
      await this.usersService.create({
        ...registerDto,
        password: hashedPassword,
        role:(registerDto.role).toUpperCase() as UserRole
      });
    } catch (error: unknown) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('phone number already exists');
      }
      throw error;
    }
    // after creating account , he will login or not
    return 'User created successfully';
  }

  async login(data: LoginDto) {
    // check if user exists and password correct and user verified
    const user = await this.usersService.findCredentials(data.phone);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const isPasswordValid = await this.passwordHasher.verify(
      data.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    // returns { accessToken, expiresIn, refreshToken }
    const tokens = await this.tokenService.issue(user.id, {
      method: 'password',
    });

    return {
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    return await this.tokenService.refresh(refreshToken, {
      claims: (current) => {
        return current;
      },
    });
  }

  async resetPassword(dto: ResetPassDto) {
    //check user exists
    const user = await this.usersService.findOne(dto.phone);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    // then generate new password and hash it && update it
    await this.usersService.update(user.id, {
      password: await this.passwordHasher.hash(dto.newPassword),
    });
    // login after reset password and return token
    return await this.login({ phone: dto.phone, password: dto.newPassword });
  }

  async forgetPassword(data: string) {
    // data -> email / phone
    // check if user exists
    const existingUser = await this.usersService.findOne(data);
    if (!existingUser) {
      throw new NotFoundException('User not found');
    }
    // send otp
    await this.otpService.sendOtp({
      userId: existingUser.id,
      channel: data.includes('@') ? 'email' : 'sms',
      to: data,
    });

    return {
      message: 'Verification code sent successfully',
      expiresIn: 300, // seconds (handy so the frontend can show a 5-minute timer)
    };
  }
}
