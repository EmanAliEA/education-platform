import type { PrismaField } from '../../prisma/types.js';
export class UserEntity {
  id: PrismaField<'User', 'id'>;
  phone: PrismaField<'User', 'phone'>;
  name: PrismaField<'User', 'name'>;
  role: PrismaField<'User', 'role'>;
  isVerified: PrismaField<'User', 'isVerified'>;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
