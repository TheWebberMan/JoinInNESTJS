import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { EventsRepository } from './events.repository.js';
import { Event, Participant, Participation } from './events.entity.js';

// Laget mellem controller og repository. Repository returnerer null når noget
// ikke findes, og her bliver det lavet om til en 404 (NotFoundException).
@Injectable()
export class EventsService {
constructor(
    private readonly eventsRepository: EventsRepository,
  ) {}

  async findAll(): Promise<Event[]> {
    return this.eventsRepository.findAll();
  }

  // null fra repository = værten (brugeren) blev ikke fundet
  async create(dto: CreateEventDto, hostId: string): Promise<Event> {
    const event = await this.eventsRepository.create(dto, hostId);
    if (!event) {
      throw new NotFoundException(`User with id ${hostId} not found`);
    }
    return event;
  }

  async update(id: number, dto: UpdateEventDto): Promise<Event> {
    const event = await this.eventsRepository.update(id, dto);
    if (!event) {
      throw new NotFoundException(`Event with id ${id} not found`);
    }
    return event;
  }

  // Returnerer det slettede event
  async remove(id: number): Promise<Event> {
    const event = await this.eventsRepository.remove(id);
    if (!event) {
      throw new NotFoundException(`Event with id ${id} not found`);
    }
    return event;
  }

  async participate(eventId: number, userId: String): Promise<Participation> {
    const participation = await this.eventsRepository.participate(eventId, userId);
    if (!participation) {
      throw new NotFoundException(`Event with id ${eventId} or user with id ${userId} not found`);
    }
    return participation;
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
