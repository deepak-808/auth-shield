import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AuditLogDocument = AuditLog & Document;

@Schema({ timestamps: true })
export class AuditLog {
  @Prop({ required: true })
  action: string;

  @Prop({ type: Types.ObjectId })
  userId: Types.ObjectId;

  @Prop()
  email: string;

  @Prop()
  ipAddress: string;

  @Prop()
  userAgent: string;

  @Prop({ required: true })
  status: string; // SUCCESS, FAILURE

  @Prop({ type: Object })
  metadata: any;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
