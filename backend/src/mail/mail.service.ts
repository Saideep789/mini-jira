import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { buildOtpEmail } from './templates/otp.template';

/**
 * MailService — sends transactional emails.
 *
 * Provider priority (whichever env var is set wins):
 *   1. Resend   — set RESEND_API_KEY in .env
 *   2. Nodemailer SMTP — set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
 *   3. Console logger  — fallback for local dev (prints OTP to terminal)
 *
 * For production, Resend is recommended (free tier: 3000 emails/month).
 *   Sign up at https://resend.com → get API key → add to .env
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly fromAddress: string;

  constructor(private config: ConfigService) {
    this.fromAddress =
      config.get<string>('MAIL_FROM') || 'noreply@mini-jira.com';
  }

  async sendOtp(toEmail: string, otp: string): Promise<void> {
    const subject = `${otp} is your Mini Jira verification code`;
    const html = buildOtpEmail(otp, toEmail);

    const resendKey = this.config.get<string>('RESEND_API_KEY');
    const smtpHost = this.config.get<string>('SMTP_HOST');

    if (resendKey) {
      await this.sendViaResend(toEmail, subject, html, resendKey);
    } else if (smtpHost) {
      await this.sendViaSmtp(toEmail, subject, html);
    } else {
      // Dev fallback — print to console so you can test without a mail provider
      this.logger.warn('═══════════════════════════════════════════');
      this.logger.warn('  NO MAIL PROVIDER CONFIGURED');
      this.logger.warn(`  OTP for ${toEmail} → ${otp}`);
      this.logger.warn('  Set RESEND_API_KEY in .env to send real emails');
      this.logger.warn('═══════════════════════════════════════════');
    }
  }

  // ─── Resend ───────────────────────────────────────────────────────────────

  private async sendViaResend(
    to: string,
    subject: string,
    html: string,
    apiKey: string,
  ): Promise<void> {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: this.fromAddress,
        to,
        subject,
        html,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      this.logger.error(`Resend error: ${response.status} — ${body}`);
      throw new Error('Failed to send verification email. Please try again.');
    }

    this.logger.log(`OTP email sent via Resend to ${to}`);
  }

  // ─── Nodemailer SMTP ──────────────────────────────────────────────────────

  private async sendViaSmtp(
    to: string,
    subject: string,
    html: string,
  ): Promise<void> {
    // Dynamic import so nodemailer is optional (only needed if SMTP_HOST is set)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const nodemailer = require('nodemailer');

    const transporter = nodemailer.createTransport({
      host: this.config.get('SMTP_HOST'),
      port: Number(this.config.get('SMTP_PORT') || 587),
      secure: this.config.get('SMTP_SECURE') === 'true',
      auth: {
        user: this.config.get('SMTP_USER'),
        pass: this.config.get('SMTP_PASS'),
      },
    });

    await transporter.sendMail({
      from: this.fromAddress,
      to,
      subject,
      html,
    });

    this.logger.log(`OTP email sent via SMTP to ${to}`);
  }
}
