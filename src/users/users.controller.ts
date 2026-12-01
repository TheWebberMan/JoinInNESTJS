import { Body, Controller, Get, Post, Patch, Delete, Param, ParseIntPipe, ValidationPipe, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service.js'
import { CreateUserDto } from "./dto/create-user.dto.js"
import { UpdateUserDto } from "./dto/update-user.dto.js"
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js'
import { Roles } from '../auth/decorators/roles.decorators.js';
import { UserRole } from '../common/enums/user-role.enum.js';
import { log } from 'console';

@Controller('users')
export class UsersController {

    constructor(private readonly usersService: UsersService) {}

    @UseGuards(AuthGuard) 
    @Get()
    findAll() {
        return this.usersService.findAll()
    }

    @UseGuards(AuthGuard)
    @Get(':id')
    findByID(@Param('id') id: string) {
        return  this.usersService.findByID(id)
    }

    @UseGuards(AuthGuard, RolesGuard) 
    @Get('/reports/:id')
    @Roles(UserRole.ADMIN)
    getReports(@Param('id') id: string) {
        return  this.usersService.getReports(id)
    }

    @UseGuards(AuthGuard, RolesGuard) 
    @Get('/ban/:id')
    @Roles(UserRole.ADMIN)
    banUser(@Param('id') id: string) {
        return  this.usersService.banUser(id)
    }

    @UseGuards(AuthGuard, RolesGuard) 
    @Get('/admins/:id')
    @Roles(UserRole.ADMIN)
    makeAdmin(@Param('id') id: string) {
        return  this.usersService.makeAdmin(id)
    }

    @UseGuards(AuthGuard) 
    @Patch(':id')
    update(@Param('id') id: string, @Request() request: any, @Body(ValidationPipe) userUpdateDto: UpdateUserDto) {
        const loggedInUserId = request.user.id
        return  this.usersService.update(id, userUpdateDto, loggedInUserId)
    }

    @UseGuards(AuthGuard) 
    @Delete(':id')
    delete(@Param('id') id: string, @Request() request: any,) {
        const loggedInUserId = request.user.id
        return  this.usersService.delete(id, loggedInUserId)
    }
}
