import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserRoleEnum } from '../../common/enums/user-role.enum';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true, select: false }) // Select false for security
  password: string;

  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop()
  name: string; // duplicate of firstName + lastName? Backend had it.

  @Prop({
    type: [
      {
        projectId: { type: String, required: true },
        role: {
          type: String,
          enum: UserRoleEnum,
          default: UserRoleEnum.User,
        },
      },
    ],
    default: [],
  })
  roles: { projectId: string; role: UserRoleEnum }[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isEmailVerified: boolean;

  @Prop({ default: 0 })
  failedLoginAttempts: number;

  @Prop({ type: Date })
  lockUntil: Date;

  @Prop()
  verificationToken: string;

  @Prop()
  verificationTokenExpires: Date;

  @Prop()
  resetPasswordToken: string;

  @Prop()
  resetPasswordTokenExpires: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
