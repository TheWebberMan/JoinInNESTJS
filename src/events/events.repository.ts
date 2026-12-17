import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import neo4j, { Driver, Record as Neo4jRecord } from 'neo4j-driver';
import { Event, Participant, Participation } from './events.entity.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';

// Shared end of every query that returns events:
// the event node, its host (from the HOSTS edge) and the number of participants.
// OPTIONAL MATCH: eventet returneres også selvom det ikke har en vært.
// h { .id, .name }: map projection, tager kun id og name fra værten.
// COUNT { ... }: tæller hvor mange brugere der har en PARTICIPATES_IN-kant til eventet.
const EVENT_RETURN = `
  OPTIONAL MATCH (h:User)-[:HOSTS]->(e)
  RETURN e,
         h { .id, .name } AS host,
         COUNT { (:User)-[:PARTICIPATES_IN]->(e) } AS participantCount
`;

// Aldersfilter: kræver at brugeren er matchet som "me" og eventet som "e".
// Brugeren ser eventet hvis minAge <= alder <= maxAge, eller hvis brugeren selv er vært.
// Events uden minAge/maxAge (oprettet før funktionen) har ingen grænse.
// Har brugeren ingen alder, bliver sammenligningen null, og eventet vises ikke.
const AGE_FILTER = `
  (coalesce(e.minAge, 0) <= me.age AND me.age <= coalesce(e.maxAge, 1000))
  OR (me)-[:HOSTS]->(e)
`;

// Al kommunikation med Neo4j om events sker her (Cypher-queries)
@Injectable()
export class EventsRepository {
  constructor(
    // Den fælles driver fra Neo4jModule
    @Inject('NEO4J_DRIVER')
    private readonly driver: Driver,
    private readonly config: ConfigService,
  ) {}

  // Med userId: returnerer kun eventet hvis brugeren er i aldersgruppen (ellers null).
  // Uden userId: intet filter (bruges internt, fx til at tjekke vært ved update/delete).
  async findById(id: number, userId?: string): Promise<Event
   | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.run(
      `
        MATCH (e:Event {id: $id})
        ${userId ? `MATCH (me:User {id: $userId}) WHERE ${AGE_FILTER}` : ''}
        WITH e
        ${EVENT_RETURN}
      `,
      { id: neo4j.int(id), userId: userId ?? null },
    );

    if (result.records.length === 0) {
      return null;
    }

    return this.mapEventRecord(result.records[0]);
  } finally {
    await session.close();
  }
}

  // Mønstret i alle metoder: åbn en session, kør query, luk sessionen i finally (også ved fejl)
  // Med userId: kun events hvor brugerens alder er inden for aldersgruppen.
  // Uden userId: alle events (admins).
  async findAll(userId?: string): Promise<Event[]> {
    const session = this.driver.session({
  database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
});

    try {
      const result = await session.run(
        `
        MATCH (e:Event)
        ${userId ? `MATCH (me:User {id: $userId}) WHERE ${AGE_FILTER}` : ''}
        WITH e
        ${EVENT_RETURN}
      `,
        { userId: userId ?? null },
      );

      // Hver række (record) laves om til et Event-objekt
      return result.records.map(record => this.mapEventRecord(record));
    } finally {
      await session.close();
    }
}

// Uden userId: intet aldersfilter (admins)
async findRelatedEvents(eventId: number, userId?: string): Promise<Event[]> {
    const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });
    try {
        const result = await session.run(
            `
            MATCH (u:User)-[:PARTICIPATES_IN]->(e:Event)
            WHERE e.id = $eventId

            MATCH (u)-[:PARTICIPATES_IN]->(other:Event)
            WHERE other.id <> $eventId

            ${userId ? `
            // Aldersfilter på de relaterede events
            WITH u, other, other AS e
            MATCH (me:User {id: $userId})
            WHERE ${AGE_FILTER}` : ''}

            WITH other, COUNT(DISTINCT u) AS sharedParticipants

            OPTIONAL MATCH (host:User)-[:HOSTS]->(other)

            WITH other, host, sharedParticipants

            RETURN
                other AS e,
                host,
                COUNT {
                    MATCH (:User)-[:PARTICIPATES_IN]->(other)
                } AS participantCount

            ORDER BY sharedParticipants DESC
            `,
            { eventId: neo4j.int(eventId), userId: userId ?? null }
        );

        return result.records.map(record => this.mapEventRecord(record));

    } finally {
        await session.close();
    }
}

async create(dto: CreateEventDto, hostId: string): Promise<Event | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    // One transaction: the event and its HOSTS edge are created together, or not at all.
    const result = await session.executeWrite(async (tx) => {
      const created = await tx.run(
        // 1. Find værten. Findes brugeren ikke, stopper queryen og returnerer 0 rækker.
        // 2. Counter-noden giver fortløbende id'er: MERGE opretter den første gang,
        //    og værdien tælles én op for hvert nyt event.
        // 3. Opret eventet og HOSTS-kanten fra brugeren til eventet.
        `
        MATCH (u:User {id: $hostId})

        MERGE (c:Counter {name: 'Event'})
        ON CREATE SET c.value = 0
        SET c.value = c.value + 1
        WITH u, c.value AS newId

        CREATE (e:Event {
          id: newId,
          title: $title,
          description: $description,
          tags: $tags,
          image: $image,
          date: $date,
          address: $address,
          minAge: $minAge,
          maxAge: $maxAge
        })
        CREATE (u)-[:HOSTS]->(e)

        WITH e
        ${EVENT_RETURN}
        `,
        // Parametrene ($navn i queryen). Beskytter mod Cypher-injection.
        {
          hostId: hostId,     // Brugerens id er en UUID-streng
          title: dto.title,
          description: dto.description,
          tags: dto.tags,
          image: dto.image,
          date: dto.date,
          address: dto.address,
          minAge: neo4j.int(dto.minAge),
          maxAge: neo4j.int(dto.maxAge),
        },
      );

      return created.records[0] ?? null; // null = host user not found
    });

    return result ? this.mapEventRecord(result) : null;
  } finally {
    await session.close();
  }
}

async update(id: number, dto: UpdateEventDto): Promise<Event | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      const updated = await tx.run(
        // SET e += $changes: overskriver kun de felter der er med, resten bevares
        `
        MATCH (e:Event {id: $id})
        SET e += $changes
        WITH e
        ${EVENT_RETURN}
        `,
        {
          id: neo4j.int(id),   // ids are stored as Neo4j integers
          changes: this.toChanges(dto), // only the fields sent in the request
        },
      );

      return updated.records[0] ?? null;
    });

    return result ? this.mapEventRecord(result) : null;
  } finally {
    await session.close();
  }
}

async remove(id: number): Promise<Event | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      const deleted = await tx.run(
        // Gemmer eventets data (properties) inden sletning, så det kan returneres bagefter.
        // DETACH DELETE sletter noden og alle dens kanter (HOSTS, PARTICIPATES_IN).
        `
        MATCH (e:Event {id: $id})
        OPTIONAL MATCH (h:User)-[:HOSTS]->(e)
        WITH e, properties(e) AS props, h { .id, .name } AS host,
             COUNT { (:User)-[:PARTICIPATES_IN]->(e) } AS participantCount
        DETACH DELETE e
        RETURN props AS e, host, participantCount
        `,
        {
          id: neo4j.int(id),
        },
      );

      return deleted.records[0] ?? null;
    });

    return result ? this.mapEventRecord(result) : null;
  } finally {
    await session.close();
  }
}

async participate(
  eventId: number,
  userId: string,
): Promise<{
  action: 'joined' | 'left' | 'not_found';
  participation?: Participation;
}> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      // Check if the user already participates and remove them if so.
      const existing = await tx.run(
        `
        MATCH (u:User {id: $userId})-[r:PARTICIPATES_IN]->(e:Event {id: $eventId})
        DELETE r
        RETURN u.id AS userId
        `,
        {
          userId,
          eventId: neo4j.int(eventId),
        },
      );

      if (existing.records.length > 0) {
        return { action: 'left' as const };
      }

      // Otherwise, create a new participation.
      const joined = await tx.run(
        `
        MATCH (u:User {id: $userId}), (e:Event {id: $eventId})
        CREATE (u)-[r:PARTICIPATES_IN]->(e)
        SET r.joinedAt = datetime()
        RETURN u.id AS userId, e.id AS eventId, r.joinedAt AS joinedAt
        `,
        {
          userId,
          eventId: neo4j.int(eventId),
        },
      );

      if (joined.records.length === 0) {
        return { action: 'not_found' as const };
      }

      return {
        action: 'joined' as const,
        participation: {
          userId: joined.records[0].get('userId'),
          eventId: joined.records[0].get('eventId').toNumber(),
          joinedAt: joined.records[0].get('joinedAt').toString(),
        },
      };
    });

    return result;
  } finally {
    await session.close();
  }
}

// Id'erne på de events en bruger deltager i (bruges af frontenden til Deltag/Afmeld-knappen)
async findParticipatingEventIds(userId: string): Promise<number[]> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.run(
      `
      MATCH (:User {id: $userId})-[:PARTICIPATES_IN]->(e:Event)
      RETURN e.id AS eventId
      `,
      { userId },
    );

    return result.records.map((record) => this.toNumber(record.get('eventId')));
  } finally {
    await session.close();
  }
}

// Admin only: full names of everyone participating in an event.
// Returns null if the event does not exist, [] if it has no participants.
async findParticipants(eventId: number): Promise<Participant[] | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.run(
      // collect() samler alle deltagere i én liste, sorteret efter tilmeldingstid.
      // CASE ... null: et event uden deltagere giver en tom liste (collect springer null over).
      `
      MATCH (e:Event {id: $eventId})
      OPTIONAL MATCH (u:User)-[r:PARTICIPATES_IN]->(e)
      WITH u, r
      ORDER BY r.joinedAt
      RETURN collect(CASE WHEN u IS NULL THEN null
                     ELSE { id: u.id, name: u.name, joinedAt: r.joinedAt } END) AS participants
      `,
      { eventId: neo4j.int(eventId) },
    );

    // Ingen række = eventet findes ikke
    if (result.records.length === 0) return null;

    return result.records[0].get('participants').map((p: any) => ({
      id: p.id,
      name: p.name,
      joinedAt: p.joinedAt.toString(),
    }));
  } finally {
    await session.close();
  }
}

// Turns one result row (e, host, participantCount) into the Event JSON.
private mapEventRecord(record: Neo4jRecord): Event {
    const node = record.get('e');
    const properties = node.properties ?? node; // node from MATCH, or plain map from remove()
    const host = record.get('host');
    // Ældre events kan stadig have lat/long i databasen. De sendes ikke med i svaret.
    const { lat: _lat, long: _long, ...fields } = properties;

    return {
      ...fields,
      id: this.toNumber(properties.id),
      minAge: properties.minAge != null ? this.toNumber(properties.minAge) : null,
      maxAge: properties.maxAge != null ? this.toNumber(properties.maxAge) : null,
      host: host ? { id: host.id, name: host.name } : null,
      participantCount: this.toNumber(record.get('participantCount')),
    };
  }

// PATCH-felterne klar til Neo4j: aldre gemmes som heltal, ligesom ved create.
private toChanges(dto: UpdateEventDto): Record<string, unknown> {
    const changes: Record<string, unknown> = { ...dto };
    if (dto.minAge !== undefined) changes.minAge = neo4j.int(dto.minAge);
    if (dto.maxAge !== undefined) changes.maxAge = neo4j.int(dto.maxAge);
    return changes;
  }

// Neo4j returnerer heltal som sin egen Integer-type. Her laves de om til almindelige JS-tal.
private toNumber(value: any): number {
    return typeof value === 'number' ? value : value?.toNumber?.() ?? 0;
  }
}
