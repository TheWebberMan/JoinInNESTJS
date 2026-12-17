import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, UsePipes, ValidationPipe, UseGuards, Request } from '@nestjs/common';
import { EventsService } from './events.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorators.js';
import { UserRole } from '../common/enums/user-role.enum.js';

// Validering for hele controlleren. whitelist: true fjerner felter
// i body'en som ikke står i DTO'en.
@UsePipes(new ValidationPipe({ whitelist: true }))
@Controller('events')
export class EventsController {

    constructor(private readonly eventsService: EventsService) {}

    // GET /events: kræver login, så backend kender brugerens alder.
    // Kun events i brugerens aldersgruppe (admins ser alle).
    @UseGuards(AuthGuard)
    @Get()
    findAll(@Request() request: any) {
        return this.eventsService.findAll(request.user)
    }

    @UseGuards(AuthGuard)
    @Get('/related/:id')
    findReletadEvents(@Param('id', ParseIntPipe) id: number, @Request() request: any) {
        return  this.eventsService.findRelatedEvents(id, request.user)
    }
    

    // GET /events/participating: id'erne på de events den indloggede bruger deltager i.
    // Skal stå før @Get(':id'), ellers bliver "participating" fanget som et id.
    @UseGuards(AuthGuard)
    @Get('participating')
    findParticipating(@Request() request: any) {
        return this.eventsService.findParticipatingEventIds(request.user.id)
    }

    // GET /events/:id: ét event. Kræver login; 404 hvis brugeren ikke er i aldersgruppen.
    @UseGuards(AuthGuard)
    @Get(':id')
    findByID(@Param('id', ParseIntPipe) id: number, @Request() request: any) {
        return  this.eventsService.findById(id, request.user)
    }

    // The logged-in user becomes the host (HOSTS edge)
    // POST /events: kræver login. request.user.id kommer fra JWT'en via AuthGuard.
    @UseGuards(AuthGuard)
    @Post()
    create(@Body() createEventDto: CreateEventDto, @Request() request: any){
        return this.eventsService.create(createEventDto, request.user.id)
    }

    // PATCH /events/:id: kræver login. ParseIntPipe laver ":id" om fra tekst til tal (400 hvis det ikke er et tal)
    @UseGuards(AuthGuard) //TODO - CHECK IF THE HOST IS LOGGED IN
    @Patch(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() updateEventDto: UpdateEventDto, @Request() request: any){
        const loggedInUserId = request.user.id
        return this.eventsService.update(id, updateEventDto, loggedInUserId)
    }

    // DELETE /events/:id: kræver login
    @UseGuards(AuthGuard) //TODO - CHECK IF THE HOST IS LOGGED IN
    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number, @Request() request: any){
        const loggedInUserId = request.user.id
        return this.eventsService.remove(id, loggedInUserId)
    }


    // POST /events/:id/participate: den indloggede bruger tilmelder sig eventet
    @UseGuards(AuthGuard)
    @Post('/participate/:id')
    participate(@Param('id', ParseIntPipe) id: number, @Request() request: any){
        return this.eventsService.participate(id, request.user)
    }

    // Admin only: full names of the participants
    // GET /events/:id/participants: AuthGuard tjekker login, RolesGuard tjekker ADMIN
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @Get('/participants/:id')
    findParticipants(@Param('id', ParseIntPipe) id: number){
        return this.eventsService.findParticipants(id)
    }
}
