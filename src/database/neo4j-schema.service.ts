import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Driver } from 'neo4j-driver';

// Index og constraints. IF NOT EXISTS: sker intet hvis de allerede findes.
// Unique constraint = index + regel om at værdien kun må findes én gang.
const SCHEMA = [
  'CREATE CONSTRAINT event_id IF NOT EXISTS FOR (e:Event) REQUIRE e.id IS UNIQUE',
  'CREATE CONSTRAINT user_id IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE',
  'CREATE CONSTRAINT user_email IF NOT EXISTS FOR (u:User) REQUIRE u.email IS UNIQUE',
  'CREATE INDEX user_name IF NOT EXISTS FOR (u:User) ON (u.name)',
  // Opslag på verifikationstoken når linket i mailen åbnes
  'CREATE INDEX user_verification_token IF NOT EXISTS FOR (u:User) ON (u.verification_token_hash)',
];

// Kører én gang når appen starter
@Injectable()
export class Neo4jSchemaService implements OnModuleInit {
  constructor(
    @Inject('NEO4J_DRIVER') private readonly driver: Driver,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    const session = this.driver.session({
      database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
    });
    try {
      for (const query of SCHEMA) await session.run(query);
    } finally {
      await session.close();
    }
  }
}
