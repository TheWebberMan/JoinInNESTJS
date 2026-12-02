import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, UsePipes, ValidationPipe, UseGuards, Request } from '@nestjs/common';
import { EventsService } from './events.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorators.js';
import { UserRole } from '../common/enums/user-role.enum.js';

@UsePipes(new ValidationPipe({ whitelist: true }))
@Controller('events')
export class EventsController {

    constructor(private readonly eventsService: EventsService) {}

    @Get()
    findAll() {
        return this.eventsService.findAll()
    }

    // The logged-in user becomes the host (HOSTS edge)
    @UseGuards(AuthGuard)
    @Post()
    create(@Body() createEventDto: CreateEventDto, @Request() request: any){
        return this.eventsService.create(createEventDto, request.user.id)
    }

    @UseGuards(AuthGuard) //TODO - CHECK IF THE HOST IS LOGGED IN
    @Patch(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() updateEventDto: UpdateEventDto){
        return this.eventsService.update(id, updateEventDto)
    }

    @UseGuards(AuthGuard) //TODO - CHECK IF THE HOST IS LOGGED IN
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number){
        return this.eventsService.remove(id)
    }


    @UseGuards(AuthGuard)
    @Post(':id/participants')
    participate(@Param('id', ParseIntPipe) id: number, @Request() request: any){
        return this.eventsService.participate(id, request.user.id)
    }

    // Admin only: full names of the participants
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @Get(':id/participants')
    findParticipants(@Param('id', ParseIntPipe) id: number){
        return this.eventsService.findParticipants(id)
    }
}
