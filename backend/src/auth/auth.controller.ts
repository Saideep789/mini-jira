import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { CreateAccountDto } from './dto/create-account.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // ─── Existing endpoints (unchanged) ────────────────────────────────────

  /** Legacy register — still works for direct API use */
  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto.name, dto.email, dto.password);
  }

  @Post('login')
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto.email, dto.password);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Request() req: { user: { userId: string; email: string } }) {
    return this.authService.getMe(req.user.userId);
  }

  // ─── New OTP endpoints ──────────────────────────────────────────────────

  /**
   * Step 1 — POST /auth/send-otp
   * Body: { email }
   * Sends a 6-digit OTP to the given email.
   */
  @Post('send-otp')
  async sendOtp(@Body() dto: SendOtpDto) {
    return this.authService.sendOtp(dto.email);
  }

  /**
   * Step 2 — POST /auth/verify-otp
   * Body: { email, otp }
   * Verifies the OTP. Returns 200 on success.
   */
  @Post('verify-otp')
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto.email, dto.otp);
  }

  /**
   * Step 3 — POST /auth/create-account
   * Body: { name, email, password }
   * Creates the user account after OTP is verified.
   * Returns the new user (no auto-login — user must log in separately).
   */
  @Post('create-account')
  async createAccount(@Body() dto: CreateAccountDto) {
    return this.authService.createAccount(dto.name, dto.email, dto.password);
  }

  /**
   * Utility — POST /auth/resend-otp
   * Body: { email }
   * Resends OTP (rate-limited to once per 60 seconds).
   */
  @Post('resend-otp')
  async resendOtp(@Body() dto: SendOtpDto) {
    return this.authService.resendOtp(dto.email);
  }
}
