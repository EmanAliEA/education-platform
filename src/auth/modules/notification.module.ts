import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LogMailTransport, MailModule, ResendTransport } from '@nestjs/mail';
import { SmsService } from '../services/sms.service.js';
import { EmailService } from '../services/email.service.js';

@Module({
  imports: [
    MailModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const apiKey = config.get<string>('RESEND_API_KEY');
        return {
          from:
            config.get<string>('MAIL_FROM') ??
            'UAE Furniture <no-reply@yourdomain.ae>',
          transport: apiKey
            ? new ResendTransport({ apiKey })
            : new LogMailTransport(),
        };
      },
    }),
  ],
  providers: [SmsService, EmailService],
  exports: [SmsService, EmailService],
})
export class NotificationModule {}
