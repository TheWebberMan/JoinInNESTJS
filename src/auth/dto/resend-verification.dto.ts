import { IsEmail } from 'class-validator';

// Body'en til POST /auth/resend-verification
export class ResendVerificationDto {
  @IsEmail()
  email: string;
}
