import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { db } from './db.js';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  readonly db = db;
  readonly client = db;

  get orm() {
    return this.client.orm;
  }

  get sql() {
    return this.client.sql;
  }

  async onModuleInit() {
    await this.client.connect();
  }

  async onModuleDestroy() {
    await this.client.close();
  }

  async $connect() {
    await this.client.connect();
  }

  async $disconnect() {
    await this.client.close();
  }
}
