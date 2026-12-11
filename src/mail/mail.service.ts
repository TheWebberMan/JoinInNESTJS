import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { verifyEmailTemplate } from './templates/verify-email.template.js';

// Al afsendelse af mails sker her, via Resend (https://resend.com).
// .env:
//   RESEND_API_KEY  – API-nøglen fra Resends dashboard (uden den sendes intet)
//   MAIL_FROM       – afsender. Uden eget verificeret domæne: "JoinIn <onboarding@resend.dev>",
//                     og så kan Resend KUN sende til den email Resend-kontoen er oprettet med.
//   FRONTEND_URL    – hvor /verify-siden ligger (Next-appen), fx http://localhost:3001
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend | null;
  private readonly from: string;
  private readonly frontendUrl: string;

  constructor(config: ConfigService) {
    const apiKey = config.get<string>('RESEND_API_KEY');
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.from = config.get<string>('MAIL_FROM') ?? 'JoinIn <onboarding@resend.dev>';
    this.frontendUrl = (config.get<string>('FRONTEND_URL') ?? 'http://localhost:3001').replace(/\/$/, '');
  }

  // Sender verifikationsmailen. Returnerer true hvis Resend tog imod den.
  // Fejler det, skrives linket i terminalen, så man stadig kan teste lokalt.
  async sendVerificationEmail(to: string, name: string, token: string): Promise<boolean> {
    const link = `${this.frontendUrl}/verify?token=${encodeURIComponent(token)}`;
    const { subject, html, text } = verifyEmailTemplate({ name, link });

    if (!this.resend) {
      this.logger.warn(`RESEND_API_KEY mangler – ingen mail sendt. Verifikationslink til ${to}: ${link}`);
      return false;
    }

    // Resend kaster ikke ved API-fejl, men returnerer { data, error }
    const { error } = await this.resend.emails.send({ from: this.from, to, subject, html, text });
    if (error) {
      this.logger.warn(`Resend kunne ikke sende til ${to} (${error.message}). Verifikationslink: ${link}`);
      return false;
    }
    return true;
  }
}
