import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { UsersService } from '../../users/users.service.js';
import type { UserEntity } from '../../users/entities/user.entity.js';

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<UserEntity> {
  constructor(
    private readonly usersService: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate({ sub }: JwtClaims) {
    if (!sub) return null;
    const user = await this.usersService.findOne(sub); // matches UUIDv7 id!
    return user?.isVerified ? user : null;
  }
}