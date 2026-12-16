import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class SmsService {
    // for logging 
    private readonly logger = new Logger(SmsService.name);
    // for read environment variables 
    constructor(private readonly config: ConfigService) {}
    async sendSms(to: string, body: string): Promise<void> {
    const accountSid = this.config.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.config.get<string>('TWILIO_AUTH_TOKEN');
    const from = this.config.get<string>('TWILIO_PHONE_NUMBER');
    // Local dev fallback when SMS credentials aren't configured yet
    if (!accountSid || !authToken || !from) {
      if (this.config.get<string>('NODE_ENV') === 'production') {
        throw new InternalServerErrorException('SMS provider is not configured');
      }
      this.logger.log(`[DEV SMS] To ${to}: ${body}`);
      return;
    }
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ To: to, From: from, Body: body }),
    });
    if (!res.ok) {
      const errText = await res.text();
      this.logger.error(`Failed to send SMS to ${to}: ${errText}`);
      throw new InternalServerErrorException('Failed to send OTP SMS');
    }
  }
}
