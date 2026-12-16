// import * as backend from '@clerk/backend';
// import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import { PassportStrategy } from '@nestjs/passport';
// import { Request } from 'express';
// import { Strategy } from 'passport-custom';
// import { UsersService } from '../users/users.service.js';

// @Injectable()
// export class ClerkStrategy extends PassportStrategy(Strategy, 'clerk') {
//   constructor(
//     @Inject('ClerkClient')
//     private readonly clerkClient: backend.ClerkClient,
//     private readonly configService: ConfigService,
//     private readonly userService: UsersService,
//   ) {
//     super();
//   }
//   async validate(req: Request) {
//     const token = req.headers.authorization?.split(' ')[1];

//     if (!token) throw new UnauthorizedException('No token provided');

//     try {
//       const tokenPaylod = await backend.verifyToken(token, {
//         secretKey: this.configService.get<string>('CLERK_SECRET_KEY'),
//       });

//       const user = await this.clerkClient.users.getUser(tokenPaylod.sub);
//       // Fast path (Login / Returning user): already in Postgres -> no Clerk API call needed!
//       const existingUser = await this.userService.findByClerkId(user.id);
//       if (existingUser) return existingUser;
//       // First-time path (Sign up / Account link): fetch profile from Clerk & save to Postgres
//       const newUser = await this.userService.syncClerkUser({
//         clerkUserId: user.id,
//         email: user.emailAddresses[0].emailAddress,
//         name: user.firstName + ' ' + user.lastName,
//         isVerified: true,
//       });
//       return newUser;
//     } catch (error) {
//       console.log(error);
//       throw new UnauthorizedException('Invalid Token');
//     }
//   }
// }
