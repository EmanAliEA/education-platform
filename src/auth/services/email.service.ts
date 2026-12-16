import { Injectable } from '@nestjs/common';
import { html, Mailer } from '@nestjs/mail';

@Injectable()
export class EmailService {
  constructor(private readonly mailer: Mailer) {}

  async sendOtpEmail(to: string, otp: string): Promise<void> {
    await this.mailer.send({
      to,
      subject: 'Your verification code',
      html: html`<p>Your verification code is <strong>${otp}</strong>. It expires in 5 minutes.</p>`,
    });
  }
}