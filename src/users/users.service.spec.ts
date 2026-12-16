import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserRole } from '../prisma/types.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;
  let createMock: ReturnType<typeof vi.fn>;
  let selectMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    createMock = vi.fn();
    selectMock = vi.fn().mockReturnValue({ create: createMock });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: {
            orm: {
              public: {
                User: {
                  select: selectMock,
                },
              },
            },
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates a user and returns selected fields', async () => {
    const dto = {
      name: 'Alice',
      password: 'Password123!',
      phone: '+971501234567',
      role: UserRole.STUDENT,
    };

    const createdUser = {
      name: dto.name,
      phone: dto.phone,
      password: dto.password,
      role: UserRole.STUDENT,
    };

    createMock.mockResolvedValue(createdUser);

    const result = await service.create(dto);

    expect(selectMock).toHaveBeenCalledWith(
      'name',
      'phone',
      'password',
      'role',
    );
    expect(createMock).toHaveBeenCalledWith(dto);
    expect(result).toEqual(createdUser);
  });
});
