import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  UseGuards,
  Query,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { AuditService } from '../audit/audit.service';
import { SessionsService } from '../sessions/sessions.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRoleEnum } from '../common/enums/user-role.enum';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRoleEnum.Admin)
export class AdminController {
  constructor(
    private readonly usersService: UsersService,
    private readonly auditService: AuditService,
    private readonly sessionsService: SessionsService,
  ) {}

  @Get('users')
  getUsers() {
    // TODO: Implement pagination and filtering in UsersService
    return { message: 'List of users (TODO)' };
  }

  @Get('audit-logs')
  async getAuditLogs(
    @Query('userId') userId: string,
    @Query('limit') limit: number,
  ) {
    return this.auditService.getLogs(userId, limit);
  }

  @Post('users/:id/role')
  async assignRole(
    @Param('id') userId: string,
    @Body('clientId') clientId: string,
    @Body('role') role: UserRoleEnum,
  ) {
    return this.usersService.addRoleToUser(userId, clientId, role);
  }

  @Post('users/:id/block')
  async blockUser(@Param('id') userId: string) {
    const user = await this.usersService.updateStatus(userId, false);
    if (user) {
      await this.sessionsService.revokeAllSessions(userId);
    }
    return { message: 'User blocked and sessions revoked' };
  }

  @Post('users/:id/unblock')
  async unblockUser(@Param('id') userId: string) {
    await this.usersService.updateStatus(userId, true);
    return { message: 'User unblocked' };
  }

  @Post('users/:id/logout')
  async forceLogout(@Param('id') userId: string) {
    await this.sessionsService.revokeAllSessions(userId);
    return { message: 'User sessions revoked' };
  }
}
