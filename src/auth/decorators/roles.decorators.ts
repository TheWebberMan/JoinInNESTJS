import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../common/enums/user-role.enum.js';

// Nøglen rollerne gemmes under, så RolesGuard kan finde dem igen
export const ROLES_KEY = 'roles';

// Egen decorator: @Roles(UserRole.ADMIN) gemmer de krævede roller som metadata på en route.
// RolesGuard læser dem og tjekker brugerens rolle.
export const Roles = (...roles: UserRole[]) =>
  SetMetadata(ROLES_KEY, roles);