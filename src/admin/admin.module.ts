import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuditModule } from '../audit/audit.module';
import { SessionsModule } from '../sessions/sessions.module';
import { AdminController } from './admin.controller';

@Module({
  imports: [UsersModule, AuditModule, SessionsModule],
  controllers: [AdminController],
})
export class AdminModule {}
