import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EmailVerificationDocument = EmailVerification & Document;

/**
 * Stores pending OTP verifications.
 * A record is created when /auth/send-otp is called.
 * It is deleted (or marked) once an account is created.
 *
 * Security:
 *  - otpHash   : bcrypt hash of the 6-digit OTP (never store plain OTP)
 *  - expiresAt : 5-minute window enforced at the service layer
 *  - attempts  : max 5 wrong guesses before lockout (require resend)
 *  - verified  : true after correct OTP entry, gates the create-account step
 */
@Schema({ timestamps: true })
export class EmailVerification extends Document {
  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  /** bcrypt hash of the 6-digit OTP */
  @Prop({ required: true })
  otpHash: string;

  @Prop({ required: true })
  expiresAt: Date;

  /** becomes true after correct OTP — gates the create-account step */
  @Prop({ default: false })
  verified: boolean;

  /** counts wrong guesses; locked after 5 */
  @Prop({ default: 0 })
  attempts: number;
}

export const EmailVerificationSchema =
  SchemaFactory.createForClass(EmailVerification);

// Auto-delete documents 10 minutes after expiresAt
EmailVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 300 });
