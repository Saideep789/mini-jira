import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';

import { JwtService } from '@nestjs/jwt';

import { User, UserDocument } from '../users/schemas/user.schema';
import {
  EmailVerification,
  EmailVerificationDocument,
} from './schemas/email-verification.schema';
import { MailService } from '../mail/mail.service';

/** How long (ms) an OTP is valid */
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

/** Minimum gap (ms) between OTP requests for the same email */
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds

/** Max wrong attempts before the OTP record is locked */
const MAX_OTP_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,

    @InjectModel(EmailVerification.name)
    private verificationModel: Model<EmailVerificationDocument>,

    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  // ─────────────────────────────────────────────────────────────────────────
  // EXISTING LOGIN — unchanged
  // ─────────────────────────────────────────────────────────────────────────

  async login(email: string, password: string) {
    const normalised = email.toLowerCase().trim();
    const user = await this.userModel.findOne({ email: normalised });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({
      id: user._id,
      email: user.email,
    });

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      token,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // EXISTING GET ME — unchanged
  // ─────────────────────────────────────────────────────────────────────────

  async getMe(userId: string) {
    const user = await this.userModel.findById(userId).select('-password');

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user._id,
      name: user.name,
      email: user.email,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // LEGACY REGISTER — kept so existing tokens still work, but new flow
  // uses sendOtp → verifyOtp → createAccount instead
  // ─────────────────────────────────────────────────────────────────────────

  async register(name: string, email: string, password: string) {
    const normalised = email.toLowerCase().trim();
    const existingUser = await this.userModel.findOne({ email: normalised });

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userModel.create({
      name,
      email: normalised,
      password: hashedPassword,
    });

    const token = this.jwtService.sign({ id: user._id, email: user.email });

    return {
      user: { id: user._id, name: user.name, email: user.email },
      token,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 1 — SEND OTP
  // ─────────────────────────────────────────────────────────────────────────

  async sendOtp(email: string) {
    const normalised = email.toLowerCase().trim();

    // Block if a verified account already exists
    const existingUser = await this.userModel.findOne({ email: normalised });
    if (existingUser) {
      throw new BadRequestException(
        'An account with this email already exists. Please log in.',
      );
    }

    // Rate-limit: prevent spamming OTP requests
    const recent = await this.verificationModel
      .findOne({ email: normalised })
      .sort({ createdAt: -1 });

    if (recent) {
      const createdAt = (recent as any).createdAt as Date;
      const msSinceLastRequest = Date.now() - createdAt.getTime();
      if (msSinceLastRequest < OTP_RESEND_COOLDOWN_MS) {
        const secondsLeft = Math.ceil(
          (OTP_RESEND_COOLDOWN_MS - msSinceLastRequest) / 1000,
        );
        throw new HttpException(
  `Please wait ${secondsLeft} seconds before requesting a new code.`,
  HttpStatus.TOO_MANY_REQUESTS,
);
      }
    }

    // Generate a cryptographically random 6-digit OTP
    const otp = this.generateOtp();

    // Hash before storing (never store plain OTP)
    const otpHash = await bcrypt.hash(otp, 10);

    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    // Delete any previous pending verifications for this email
    await this.verificationModel.deleteMany({ email: normalised });

    await this.verificationModel.create({
      email: normalised,
      otpHash,
      expiresAt,
    });

    // Send the plain OTP via email
    await this.mailService.sendOtp(normalised, otp);

    return {
      message: 'Verification code sent to your email.',
      expiresIn: 300, // seconds
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 2 — VERIFY OTP
  // ─────────────────────────────────────────────────────────────────────────

  async verifyOtp(email: string, otp: string) {
    const normalised = email.toLowerCase().trim();

    const record = await this.verificationModel
      .findOne({ email: normalised })
      .sort({ createdAt: -1 });

    if (!record) {
      throw new BadRequestException(
        'No verification request found for this email. Please request a new code.',
      );
    }

    // Check expiry
    if (new Date() > record.expiresAt) {
      await this.verificationModel.deleteOne({ _id: record._id });
      throw new BadRequestException(
        'Verification code has expired. Please request a new one.',
      );
    }

    // Check attempt lockout
    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await this.verificationModel.deleteOne({ _id: record._id });
      throw new BadRequestException(
        'Too many incorrect attempts. Please request a new verification code.',
      );
    }

    // Already verified guard
    if (record.verified) {
      return { message: 'Email already verified. Proceed to create your account.' };
    }

    // Verify OTP hash
    const isValid = await bcrypt.compare(otp, record.otpHash);

    if (!isValid) {
      // Increment attempts counter
      await this.verificationModel.updateOne(
        { _id: record._id },
        { $inc: { attempts: 1 } },
      );
      const remaining = MAX_OTP_ATTEMPTS - (record.attempts + 1);
      throw new BadRequestException(
        remaining > 0
          ? `Incorrect code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
          : 'Too many incorrect attempts. Please request a new verification code.',
      );
    }

    // Mark as verified
    await this.verificationModel.updateOne(
      { _id: record._id },
      { verified: true },
    );

    return { message: 'Email verified. Proceed to create your account.' };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 3 — CREATE ACCOUNT (after OTP verified)
  // ─────────────────────────────────────────────────────────────────────────

  async createAccount(name: string, email: string, password: string) {
    const normalised = email.toLowerCase().trim();

    // Check OTP was verified
    const record = await this.verificationModel
      .findOne({ email: normalised, verified: true })
      .sort({ createdAt: -1 });

    if (!record) {
      throw new BadRequestException(
        'Email not verified. Please complete the OTP verification step.',
      );
    }

    // OTP verification must still be within 10 min window (expiresAt + 5 min grace)
    const gracePeriod = new Date(record.expiresAt.getTime() + OTP_TTL_MS);
    if (new Date() > gracePeriod) {
      await this.verificationModel.deleteOne({ _id: record._id });
      throw new BadRequestException(
        'Verification has expired. Please start the registration process again.',
      );
    }

    // Prevent duplicate accounts
    const existingUser = await this.userModel.findOne({ email: normalised });
    if (existingUser) {
      throw new BadRequestException(
        'An account with this email already exists.',
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userModel.create({
      name: name.trim(),
      email: normalised,
      password: hashedPassword,
    });

    // Clean up verification record
    await this.verificationModel.deleteMany({ email: normalised });

    return {
      message: 'Account created successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // RESEND OTP
  // ─────────────────────────────────────────────────────────────────────────

  async resendOtp(email: string) {
    // Reuse sendOtp — it already handles rate-limiting and cleanup
    return this.sendOtp(email);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────────────────────────────────

  private generateOtp(): string {
    // crypto.randomInt gives a cryptographically secure integer
    const num = crypto.randomInt(100000, 999999);
    return num.toString();
  }
}
