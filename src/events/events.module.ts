import { Module } from '@nestjs/common';
import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';
import { EventsRepository } from './events.repository.js';
// Samler alt om events: controller (routes), service (logik) og repository (database)
@Module({
  controllers: [EventsController],
  providers: [EventsService, EventsRepository]
})
export class EventsModule {}
