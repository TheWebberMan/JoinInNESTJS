import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorators.js';
import { UserRole } from '../../common/enums/user-role.enum.js';

// Guard der tjekker om brugerens rolle matcher @Roles(...) på routen.
// Skal køre efter AuthGuard, fordi den bruger request.user.
@Injectable()
export class RolesGuard implements CanActivate {

  // Reflector bruges til at læse metadata sat med decorators
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {

    // Hent rollerne fra @Roles: først på metoden, ellers på hele controller-klassen
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [
        context.getHandler(),
        context.getClass(),
      ],
    );

    // Ingen @Roles på routen = alle må komme ind
    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
console.log('Required roles:', requiredRoles);
console.log('Actual user role:', user?.role);
    // Adgang hvis brugeren har mindst én af de krævede roller
    return requiredRoles.some((role) => user?.role === role);
  }
}