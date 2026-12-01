import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, UsePipes, ValidationPipe, UseGuards, Request } from '@nestjs/common';
import { EventsService } from './events.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';

@UsePipes(new ValidationPipe({ whitelist: true }))
@Controller('events')
export class EventsController {

    constructor(private readonly eventsService: EventsService) {}

    @Get()
    findAll() {
        return this.eventsService.findAll()
    }

    @UseGuards(AuthGuard)
    @Post()
    create(@Body() createEventDto: CreateEventDto){
        return this.eventsService.create(createEventDto)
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
}
