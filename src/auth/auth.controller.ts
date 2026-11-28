
import { Body, Controller, Get, Post, Patch, Delete, Param, ParseIntPipe, ValidationPipe, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service.js'
import { CreateUserDto } from "../users/dto/create-user.dto.js"
import { LoginAuthDto } from "./dto/login-auth.dto.js"
import { AuthGuard } from './guards/auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js'
import { Roles } from './decorators/roles.decorators.js';
import { UserRole } from '../common/enums/user-role.enum.js';


@Controller('auth')
export class AuthController {
constructor(private readonly authService: AuthService) {}


@Post('login')
login(@Body(ValidationPipe) loginAuthDto: LoginAuthDto){
    return this.authService.authenticate(loginAuthDto)
}

@Post('signup')
create(@Body(ValidationPipe) createUserDto: CreateUserDto){
    return this.authService.create(createUserDto)
}

// AUTHGUARD = CHECKS THAT YOU ARE LOGGED IN AND CAN SEE THE STUFF IN YOUR JWT
// ROLESGUARD = CHECKS YOUR ROLE
@UseGuards(AuthGuard, RolesGuard) 
@Get('me')
@Roles(UserRole.ADMIN)
getUserInfo(@Request() request: any) {
    return request.user
}
}
