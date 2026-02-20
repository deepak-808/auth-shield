import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('custom.mail.host'),
      port: this.configService.get<number>('custom.mail.port'),
      auth: {
        user: this.configService.get<string>('custom.mail.user'),
        pass: this.configService.get<string>('custom.mail.pass'),
      },
    });
  }

  async sendVerificationEmail(email: string, token: string) {
    const frontendUrl = this.configService.get<string>('frontendUrl');
    const url = `${frontendUrl}/auth/verify-email?token=${token}`;

    await this.transporter.sendMail({
      to: email,
      from: this.configService.get<string>('custom.mail.from'),
      subject: 'Verify your email',
      html: `<p>Click <a href="${url}">here</a> to verify your email.</p>`,
    });
    this.logger.log(`Verification email sent to ${email}`);
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const frontendUrl = this.configService.get<string>('frontendUrl');
    const url = `${frontendUrl}/auth/reset-password?token=${token}`;

    await this.transporter.sendMail({
      to: email,
      from: this.configService.get<string>('custom.mail.from'),
      subject: 'Reset your password',
      html: `<p>Click <a href="${url}">here</a> to reset your password.</p>`,
    });
    this.logger.log(`Reset email sent to ${email}`);
  }
}
