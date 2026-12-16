import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OtpService } from '../services/otp.service.js';
import { RedisService } from '../../redis/redis.service.js';
import { SmsService } from '../services/sms.service.js';
import { EmailService } from '../services/email.service.js';
import { UsersService } from '../../users/users.service.js';

describe('OtpService', () => {
  let service: OtpService;
  const redisMock = {
    setValue: vi.fn().mockResolvedValue('OK'),
    getValue: vi.fn(),
    delValue: vi.fn(),
  };
  const smsMock = { sendSms: vi.fn().mockResolvedValue(undefined) };
  const emailMock = { sendOtpEmail: vi.fn().mockResolvedValue(undefined) };
  const usersMock = { findOne: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OtpService,
        { provide: RedisService, useValue: redisMock },
        { provide: SmsService, useValue: smsMock },
        { provide: EmailService, useValue: emailMock },
        { provide: UsersService, useValue: usersMock },
      ],
    }).compile();

    service = module.get<OtpService>(OtpService);
  });

  it('stores and returns an OTP when requesting OTP by phone', async () => {
    usersMock.findOne.mockResolvedValue({
      id: '019388c4-7c00-7000-8000-000000000001',
      phone: '+971501234567',
      isVerified: false,
    });

    const result = await service.requestOtp({
      phone: '+971501234567',
    });

    expect(redisMock.setValue).toHaveBeenCalledWith(
      'otp:019388c4-7c00-7000-8000-000000000001',
      expect.stringMatching(/^\d{6}$/),
      300,
    );
    expect(result).toEqual({
      message: 'Verification code sent successfully',
      otp: expect.stringMatching(/^\d{6}$/),
      expiresIn: 300,
    });
  });

  it('sends an SMS OTP when channel is sms', async () => {
    await service.sendOtp({
      userId: 'user-1',
      channel: 'sms',
      to: '+971501234567',
    });

    expect(smsMock.sendSms).toHaveBeenCalledWith(
      '+971501234567',
      expect.stringContaining('Your verification code is'),
    );
  });

  it('sends an email OTP when channel is email', async () => {
    await service.sendOtp({
      userId: 'user-1',
      channel: 'email',
      to: 'alice@example.com',
    });

    expect(emailMock.sendOtpEmail).toHaveBeenCalledWith(
      'alice@example.com',
      expect.stringMatching(/^\d{6}$/),
    );
  });

  it('throws NotFoundException when user does not exist', async () => {
    usersMock.findOne.mockResolvedValue(null);

    await expect(
      service.requestOtp({ phone: '+971501234567' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('verifies and deletes a matching OTP', async () => {
    usersMock.findOne.mockResolvedValue({
      id: 'user-1',
      phone: '+971501234567',
    });
    redisMock.getValue.mockResolvedValue('123456');

    const result = await service.verifyOtp({
      phone: '+971501234567',
      otp: '123456',
    });

    expect(redisMock.getValue).toHaveBeenCalledWith('otp:user-1');
    expect(redisMock.delValue).toHaveBeenCalledWith('otp:user-1');
    expect(result).toEqual({
      message: 'Verification code verified successfully',
    });
  });

  it('throws BadRequestException on invalid OTP', async () => {
    usersMock.findOne.mockResolvedValue({
      id: 'user-1',
      phone: '+971501234567',
    });
    redisMock.getValue.mockResolvedValue('123456');

    await expect(
      service.verifyOtp({ phone: '+971501234567', otp: '654321' }),
    ).rejects.toThrow(BadRequestException);
  });
});
