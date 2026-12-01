import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import neo4j, { Driver, Record as Neo4jRecord } from 'neo4j-driver';
import { Event, Participant, Participation } from './events.entity.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';

// Shared end of every query that returns events:
// the event node, its host (from the HOSTS edge) and the number of participants.
const EVENT_RETURN = `
  OPTIONAL MATCH (h:User)-[:HOSTS]->(e)
  RETURN e,
         h { .id, .name } AS host,
         COUNT { (:User)-[:PARTICIPATES_IN]->(e) } AS participantCount
`;

@Injectable()
export class EventsRepository {
  constructor(
    @Inject('NEO4J_DRIVER')
    private readonly driver: Driver,
    private readonly config: ConfigService,
  ) {}

  async findAll(): Promise<Event[]> {
    const session = this.driver.session({
  database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
});

    try {
      const result = await session.run(`
        MATCH (e:Event)
        ${EVENT_RETURN}
      `);

      return result.records.map(record => this.mapEventRecord(record));
    } finally {
      await session.close();
    }
}


async create(dto: CreateEventDto, hostId: number): Promise<Event | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    // One transaction: the event and its HOSTS edge are created together, or not at all.
    const result = await session.executeWrite(async (tx) => {
      const created = await tx.run(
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
          lat: $lat,
          long: $long,
          date: $date,
          address: $address
        })
        CREATE (u)-[:HOSTS]->(e)

        WITH e
        ${EVENT_RETURN}
        `,
        {
          hostId: neo4j.int(hostId),
          title: dto.title,
          description: dto.description,
          tags: dto.tags,
          image: dto.image,
          lat: dto.lat,
          long: dto.long,
          date: dto.date,
          address: dto.address,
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
        `
        MATCH (e:Event {id: $id})
        SET e += $changes
        WITH e
        ${EVENT_RETURN}
        `,
        {
          id: neo4j.int(id),   // ids are stored as Neo4j integers
          changes: { ...dto }, // only the fields sent in the request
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

async participate(eventId: number, userId: number): Promise<Participation | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.executeWrite(async (tx) => {
      const joined = await tx.run(
        `
        MATCH (u:User {id: $userId}), (e:Event {id: $eventId})
        MERGE (u)-[r:PARTICIPATES_IN]->(e)
        ON CREATE SET r.joinedAt = datetime()
        RETURN u.id AS userId, e.id AS eventId, r.joinedAt AS joinedAt
        `,
        {
          userId: neo4j.int(userId),
          eventId: neo4j.int(eventId),
        },
      );

      return joined.records[0] ?? null;
    });

    if (!result) return null;

    return {
      userId: result.get('userId').toNumber(),
      eventId: result.get('eventId').toNumber(),
      joinedAt: result.get('joinedAt').toString(),
    };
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

    if (result.records.length === 0) return null;

    return result.records[0].get('participants').map((p: any) => ({
      id: p.id.toNumber(),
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

    return {
      ...properties,
      id: this.toNumber(properties.id),
      host: host ? { id: this.toNumber(host.id), name: host.name } : null,
      participantCount: this.toNumber(record.get('participantCount')),
    };
  }

private toNumber(value: any): number {
    return typeof value === 'number' ? value : value?.toNumber?.() ?? 0;
  }
}
