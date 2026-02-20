import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import * as crypto from 'crypto';
import { Model, Types } from 'mongoose';
import {
  RefreshToken,
  RefreshTokenDocument,
} from './schemas/refresh-token.schema';

@Injectable()
export class SessionsService {
  constructor(
    @InjectModel(RefreshToken.name)
    private refreshTokenModel: Model<RefreshTokenDocument>,
    private configService: ConfigService,
  ) {}

  async createRefreshToken(
    userId: Types.ObjectId,
    clientId: string,
    rememberMe: boolean = false,
  ): Promise<string> {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const expiresInDays = rememberMe ? 30 : 7;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    await this.refreshTokenModel.create({
      userId,
      tokenHash,
      clientId,
      expiresAt,
      familyId: crypto.randomUUID(),
      generation: 1,
      isRevoked: false,
      ipAddress: '::1', // Placeholder
      userAgent: 'Unknown', // Placeholder
    });

    return token; // Return plain token to user
  }

  async validateRefreshToken(
    userId: string,
    token: string,
  ): Promise<RefreshTokenDocument | null> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    return this.refreshTokenModel.findOne({
      userId,
      tokenHash,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
    });
  }

  async revokeRefreshToken(token: string) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // Find token to get familyId
    const found = await this.refreshTokenModel.findOne({ tokenHash });
    if (found) {
      // Revoke just this token for now
      await this.refreshTokenModel.updateOne(
        { _id: found._id },
        { isRevoked: true },
      );
    }
  }

  async revokeAllSessions(userId: string) {
    await this.refreshTokenModel.updateMany({ userId }, { isRevoked: true });
  }

  async getActiveSessions(userId: string) {
    return this.refreshTokenModel
      .find({
        userId,
        isRevoked: false,
        expiresAt: { $gt: new Date() },
      })
      .select('-tokenHash');
  }
}
