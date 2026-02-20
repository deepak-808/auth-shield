import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { UserRoleEnum } from '../../common/enums/user-role.enum';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { RequestWithUser } from '../interfaces/request-with-user.interface';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRoleEnum[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles) {
      return true;
    }
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    // Ensure user has role property
    // UserDocument has 'roles' array, preventing direct .role access if it's not on the document root or virtual
    // Wait, UserSchema has 'roles' array: { projectId: string; role: UserRoleEnum }[]
    // But JwtStrategy returns: { userId, email, role } (payload.role)
    // The `request.user` populated by Passport is user object from validate(), which returns plain object { userId, email, role }.
    // It is NOT UserDocument.
    // I need to fix RequestWithUser or JwtStrategy return.
    // AuthGuard('jwt') populates req.user with return value of validate().
    // JwtStrategy validate() returns { userId: ..., role: ... }.
    // So req.user has .role.
    // So I should define interface for that payload, not UserDocument.

    if (!user || !('role' in user)) {
      return false;
    }

    return requiredRoles.some((role) => (user.role as UserRoleEnum) === role);
  }
}
