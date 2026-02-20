import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Types } from 'mongoose';
import { Response } from 'express';
import { SessionsService } from '../sessions/sessions.service';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { RegisterDto } from './dto/register.dto';
import { TokenPayload } from './interfaces/token-payload.interface';
import { User, UserDocument } from '../users/schemas/user.schema';
import { MailService } from '../mail/mail.service';
import { AuditService } from '../audit/audit.service';
// Removed unused Types import

import { AuthCore } from '../core/auth.core';
import { MongooseUserRepository } from '../users/repositories/mongoose-user.repository';
import { BcryptProvider } from '../core/utils/bcrypt.provider';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

// Define helper type for User with ID
type UserWithId = User & { _id: Types.ObjectId };

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private usersService: UsersService,
    private sessionsService: SessionsService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
    private auditService: AuditService,
  ) {
    const userRepository = new MongooseUserRepository(this.userModel);
    const cryptoProvider = new BcryptProvider();
    this.authCore = new AuthCore(userRepository, cryptoProvider);
  }

  private authCore: AuthCore;

  async register(registerDto: RegisterDto) {
    const user = await this.authCore.register(registerDto);

    // Send Verification Email
    const verificationToken = crypto.randomBytes(32).toString('hex');
    await this.usersService.setVerificationToken(user._id, verificationToken);
    await this.mailService.sendVerificationEmail(user.email, verificationToken);

    await this.auditService.log({
      action: 'REGISTER',
      email: user.email,
      status: 'SUCCESS',
      metadata: { clientId: registerDto.clientId },
    });

    return user;
  }

  async validateUser(email: string, pass: string): Promise<UserWithId | null> {
    const user = await this.authCore.validateUser(email, pass);
    return user as UserWithId | null;
  }

  async login(
    user: UserWithId | UserDocument,
    response: Response,
    clientId: string,
    rememberMe: boolean = false,
  ) {
    const roleEntry = user.roles.find((r) => r.projectId === clientId);
    const role = roleEntry ? roleEntry.role : 'user';

    const tokenPayload: TokenPayload = {
      sub: user._id.toString(),
      email: user.email,
      role: role,
    };

    const accessToken = this.jwtService.sign(tokenPayload);
    const refreshToken = await this.sessionsService.createRefreshToken(
      user._id,
      clientId,
      rememberMe,
    );

    // Set Cookies
    response.cookie('Authentication', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict', // Adjust for cross-subdomain if needed
      path: '/',
      maxAge: 15 * 60 * 1000, // 15m
    });

    response.cookie('Refresh', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/auth', // Only sent to auth endpoints
      maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000,
    });

    await this.auditService.log({
      action: 'LOGIN',
      userId: user._id.toString(),
      email: user.email,
      status: 'SUCCESS',
      metadata: { clientId },
    });

    return { user };
  }

  async logout(response: Response, refreshToken?: string) {
    if (refreshToken) {
      await this.sessionsService.revokeRefreshToken(refreshToken);
    }
    // We should also invalidate the refresh token if we had it from request
    response.clearCookie('Authentication');
    response.clearCookie('Refresh', { path: '/auth' });
  }

  // Removed async since calling it returns null essentially immediately or promise of null
  // But to satisfy interface or usage, best to keep signature but remove async keyword if no await used.
  // Or just use Promise.resolve(null).
  getUserFromRefreshToken(token: string) {
    // Suppress unused
    void token;
    return Promise.resolve(null);
  }

  async revokeAllSessions(userId: string) {
    await this.sessionsService.revokeAllSessions(userId);
  }

  async verifyEmail(token: string) {
    const user = await this.usersService.findByVerificationToken(token);
    if (!user) {
      throw new BadRequestException('Invalid or expired verification token');
    }
    await this.usersService.markEmailAsVerified(user._id);

    await this.auditService.log({
      action: 'VERIFY_EMAIL',
      userId: user._id.toString(),
      email: user.email,
      status: 'SUCCESS',
    });

    return { message: 'Email verified successfully' };
  }

  async forgotPassword(email: string) {
    const user = await this.usersService.findOneByEmail(email);
    if (!user) return; // Don't reveal user existence

    const token = crypto.randomBytes(32).toString('hex');
    await this.usersService.setResetPasswordToken(user._id, token);
    await this.mailService.sendPasswordResetEmail(user.email, token);

    await this.auditService.log({
      action: 'FORGOT_PASSWORD',
      userId: user._id.toString(),
      email: user.email,
      status: 'SUCCESS',
    });
  }

  async resetPassword(token: string, newPass: string) {
    const user = await this.usersService.findByResetPasswordToken(token);
    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }
    const hashedPassword = await bcrypt.hash(newPass, 10);
    await this.usersService.updatePassword(user._id, hashedPassword);

    await this.auditService.log({
      action: 'RESET_PASSWORD',
      userId: user._id.toString(),
      email: user.email,
      status: 'SUCCESS',
    });

    return { message: 'Password reset successfully' };
  }
}
