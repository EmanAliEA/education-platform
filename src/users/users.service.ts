import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserEntity } from './entities/user.entity.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    return await this.prisma.orm.public.User.select(
      'name',
      'phone',
      'password',
      'role',
    ).create(createUserDto);
  }

  findAll() {
    return `This action returns all users`;
  }

  async findOne(data: string): Promise<UserEntity | null> {
    return await this.prisma.orm.public.User.select(
      'id',
      'name',
      'phone',
      'isVerified',
      'role',
    )
      .where((u) => u.phone.eq(data))
      .first();
  }

  async findCredentials(phone: string): Promise<{
    id: string;
    password: string | null;
    isVerified: boolean;
  } | null> {
    return await this.prisma.orm.public.User.select(
      'id',
      'password',
      'isVerified',
    )
      .where((u) => u.phone.eq(phone))
      .first();
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const updated = await this.prisma.orm.public.User.where({ id })
      .select('name', 'phone', 'isVerified')
      .update(updateUserDto);

    if (!updated) {
      throw new NotFoundException('User not found');
    }
    return updated;
  }

  remove(id: string) {
    return `This action removes a #${id} user`;
  }
}
