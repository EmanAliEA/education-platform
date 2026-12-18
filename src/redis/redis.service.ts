import { Injectable , OnModuleDestroy } from '@nestjs/common';
import { Redis } from 'ioredis'
import { ConfigService } from '@nestjs/config'
@Injectable()
export class RedisService implements OnModuleDestroy{
    private readonly client: Redis;

    constructor(private readonly config: ConfigService) {
    this.client = new Redis(
  this.config.get<string>('REDIS_URL') ?? 'redis://localhost:6380',
  {
    keyPrefix: this.config.get<string>('REDIS_KEY_PREFIX') ?? 'edu:',
  },
);

    this.client.on('connect', () => {
        console.log('Connected to Redis');
    });
    this.client.on('error', (err) => {
        console.log('Redis connection error:', err);
    });
}
    async setValue(key: string, value: string , ttlSeconds?:number) {
         if (ttlSeconds !== undefined) {
    return this.client.set(key, value, 'EX', ttlSeconds);
    }
  return this.client.set(key, value);
    }
    async getValue(key: string) {
        return this.client.get(key);
    }
    async delValue(key:string)
    {
        return await this.client.del(key)
    }

    async onModuleDestroy()
    {
       return await this.client.quit()
    }
}
