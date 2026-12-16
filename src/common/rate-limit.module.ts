import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60_000, // 1 minute (in milliseconds)
          limit: 100, // 100 requests per minute globally
        },
      ],
      getTracker: (req: Record<string, any>) =>
        req.user ? `user:${req.user.id}` : `ip:${req.ip}`,
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class RateLimitModule {}
