import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { AuthService } from '../services/auth.service.js';
import { OtpService } from '../services/otp.service.js';
import { UsersService } from '../../users/users.service.js';
import { UserRole } from '../../prisma/types.js';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: {
    findOne: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    findCredentials: ReturnType<typeof vi.fn>;
  };

  const registerDto = {
    name: 'Test User',
    password: 'Password123',
    phone: '+971501234567',
    role: UserRole.STUDENT,
  };

  beforeEach(async () => {
    usersService = {
      findOne: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      findCredentials: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: usersService,
        },
        {
          provide: OtpService,
          useValue: { sendOtp: vi.fn(), verifyOtp: vi.fn() },
        },
        { provide: PasswordHasher, useValue: new PasswordHasher({ logN: 10 }) },
        {
          provide: TokenService,
          useValue: { issue: vi.fn(), refresh: vi.fn(), revoke: vi.fn() },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('creates a user when phone does not exist', async () => {
      usersService.findOne.mockResolvedValue(null);
      usersService.create.mockResolvedValue({ id: 'user-1' });

      const result = await service.register(registerDto);

      expect(result).toBe('User created successfully');
      expect(usersService.findOne).toHaveBeenCalledWith(registerDto.phone);
      expect(usersService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: registerDto.name,
          phone: registerDto.phone,
          role: registerDto.role,
        }),
      );
    });

    it('throws ConflictException when phone already exists', async () => {
      usersService.findOne.mockResolvedValue({
        id: 'u1',
        phone: registerDto.phone,
      });

      await expect(service.register(registerDto)).rejects.toThrow(
        new ConflictException('Phone number already exists'),
      );
      expect(usersService.create).not.toHaveBeenCalled();
    });

    it('maps PostgreSQL unique constraint error (23505) to ConflictException', async () => {
      usersService.findOne.mockResolvedValue(null);
      usersService.create.mockRejectedValue({ code: '23505' });

      await expect(service.register(registerDto)).rejects.toThrow(
        new ConflictException('Email or phone number already exists'),
      );
    });
  });
});
