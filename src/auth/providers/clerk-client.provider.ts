// import { ConfigService } from '@nestjs/config';
// import { createClerkClient } from '@clerk/backend';

// export const ClerkClientProvider = {
//   provide: 'ClerkClient',
//   useFactory: (configService: ConfigService) => {
//     return createClerkClient({
//       secretKey: configService.getOrThrow<string>('CLERK_SECRET_KEY'),
//       publishableKey: configService.getOrThrow<string>('CLERK_PUBLISHABLE_KEY'),
//     });
//   },
//   inject: [ConfigService],
// };
