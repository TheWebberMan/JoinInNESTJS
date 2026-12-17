import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { EventsRepository } from './events.repository.js';
import { Event as EventEntity, Participant, Participation } from './events.entity.js'; //EVENT IS A KEYWORD IN TYPESCRIPT
import { UserRole } from '../common/enums/user-role.enum.js';

// Den indloggede bruger som AuthGuard lægger på request.user
export interface Viewer {
  id: string;
  role: UserRole;
}

// Admins ser alle events; alle andre filtreres på alder (undefined = intet filter)
function ageFilterFor(viewer: Viewer): string | undefined {
  return viewer.role === UserRole.ADMIN ? undefined : viewer.id;
}

// minAge må ikke være større end maxAge
function assertAgeRange(minAge: number | null | undefined, maxAge: number | null | undefined) {
  if (minAge != null && maxAge != null && minAge > maxAge) {
    throw new BadRequestException('minAge cannot be greater than maxAge');
  }
}

// Et event er aktuelt hvis datoen kan læses og ikke ligger tilbage i tiden.
// Datoer gemmes som tekst, enten "2026-12-11T17:00:00.000Z" eller "2026-12-11T17:00" (fra formularen).
function isUpcoming(event: EventEntity): boolean {
  const time = new Date(event.date).getTime();
  return !Number.isNaN(time) && time >= Date.now();
}

// Laget mellem controller og repository. Repository returnerer null når noget
// ikke findes, og her bliver det lavet om til en 404 (NotFoundException).
@Injectable()
export class EventsService {
constructor(
    private readonly eventsRepository: EventsRepository,
  ) {}

  // Kun aktuelle events: dem med en gyldig dato der ikke er passeret endnu
  // og kun dem brugerens alder passer til (admins ser alle)
  async findAll(viewer: Viewer): Promise<EventEntity[]> {
    const events = await this.eventsRepository.findAll(ageFilterFor(viewer));
    return events.filter(isUpcoming);
  }

  // 404 hvis eventet ikke findes, eller brugeren ikke er i aldersgruppen
  async findById(id: number, viewer: Viewer): Promise<EventEntity> {

    const event = await this.eventsRepository.findById(id, ageFilterFor(viewer))
    if (!event) {
      throw new NotFoundException(`Event with id ${id} not found`);
    }

    return event
  }

async findRelatedEvents(id: number, viewer: Viewer): Promise<EventEntity[]> {
    const event = await this.eventsRepository.findById(id, ageFilterFor(viewer));

    if (!event) {
        throw new NotFoundException(`Event with id ${id} not found`);
    }

    // Repository returnerer dem sorteret efter relevans; vi fjerner de overståede og tager top 10
    const related = await this.eventsRepository.findRelatedEvents(id, ageFilterFor(viewer));
    return related.filter(isUpcoming).slice(0, 10);
}

  // null fra repository = værten (brugeren) blev ikke fundet
  async create(dto: CreateEventDto, hostId: string): Promise<EventEntity> {
    assertAgeRange(dto.minAge, dto.maxAge);
    const event = await this.eventsRepository.create(dto, hostId);
    if (!event) {
      throw new NotFoundException(`Event with id ${hostId} not found`);
    }
    return event;
  }

  async update(id: number, dto: UpdateEventDto, loggedInUserId: string): Promise<EventEntity> {
    const event = await this.eventsRepository.findById(id)

    
    if (!event) {
      throw new NotFoundException(`Event with id ${id} not found`);
    }

    
    if (!event.host || event.host.id !== loggedInUserId) {
    throw new ForbiddenException('You can only edit your own events');
  }

    // Tjek det samlede interval: de nye værdier, ellers de eksisterende
    assertAgeRange(dto.minAge ?? event.minAge, dto.maxAge ?? event.maxAge);

    await this.eventsRepository.update(id, dto);
    return event;
  }

  // Returnerer det slettede event
  async remove(id: number, loggedInUserId: string): Promise<EventEntity> {
    const event = await this.eventsRepository.findById(id)
    if (!event) {
      throw new NotFoundException(`Event with id ${id} not found`);
    }


    if (!event.host || event.host.id !== loggedInUserId) {
    throw new ForbiddenException('You can only delete your own events');
  }

    this.eventsRepository.remove(id);


    return event;
  }

  // Events den indloggede bruger deltager i (liste af event-id'er)
  async findParticipatingEventIds(userId: string): Promise<number[]> {
    return this.eventsRepository.findParticipatingEventIds(userId);
  }

  // Man kan kun tilmelde sig events man kan se (aldersgruppe)
  async participate(eventId: number, viewer: Viewer) {
  const userId = viewer.id;
  const visible = await this.eventsRepository.findById(eventId, ageFilterFor(viewer));
  if (!visible) {
    throw new NotFoundException(`Event with id ${eventId} not found`);
  }

  const result = await this.eventsRepository.participate(eventId, userId);

  if (result.action === 'not_found') {
    throw new NotFoundException(
      `Event with id ${eventId} or user with id ${userId} not found`,
    );
  }

  return result;
}

  // null = eventet findes ikke. En tom liste [] = eventet findes, men ingen deltagere.
  async findParticipants(eventId: number): Promise<Participant[]> {
    const participants = await this.eventsRepository.findParticipants(eventId);
    if (!participants) {
      throw new NotFoundException(`Event with id ${eventId} not found`);
    }
    return participants;
  }
}
