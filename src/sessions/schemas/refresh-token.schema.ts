import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type RefreshTokenDocument = RefreshToken & Document;

@Schema({ timestamps: true })
export class RefreshToken {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  userId: Types.ObjectId;

  @Prop({ required: true, index: true })
  tokenHash: string; // Store hash of the refresh token

  @Prop({ required: true })
  clientId: string; // Project/App ID

  @Prop({ required: true })
  expiresAt: Date;

  @Prop({ required: true })
  familyId: string; // UUID for token rotation family

  @Prop({ default: 1 })
  generation: number; // Incremented on rotation

  @Prop({ default: false })
  isRevoked: boolean;

  @Prop()
  ipAddress: string;

  @Prop()
  userAgent: string;

  @Prop()
  deviceInfo: string; // Parsed device info
}

export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);
