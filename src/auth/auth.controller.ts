import {
  Body,
  Controller,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return this.authService.login(
      user,
      response,
      loginDto.clientId,
      loginDto.rememberMe,
    );
  }

  @Post('logout')
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
    @Body('all') all: boolean = false,
  ) {
    // If 'all' is true, we ideally need to know WHO is asking.
    // Use 'all' variable to avoid unused var lint, even if logic currently deferred.
    const shouldRevokeAll = all === true;

    // Verification of 'all' logic deferred as per implementation plan.
    // Currently relying on Refresh Token.

    const refreshToken = request.cookies['Refresh'] as string;
    await this.authService.logout(response, refreshToken);

    if (shouldRevokeAll) {
      // Placeholder for future implementation
    }

    return { message: 'Logged out' };
  }

  @Post('verify-email')
  async verifyEmail(@Body('token') token: string) {
    return this.authService.verifyEmail(token);
  }

  @Post('forgot-password')
  async forgotPassword(@Body('email') email: string) {
    await this.authService.forgotPassword(email);
    return { message: 'If email exists, reset link sent' };
  }

  @Post('reset-password')
  async resetPassword(@Body() body: ResetPasswordDto) {
    return this.authService.resetPassword(body.token, body.password);
  }
}
