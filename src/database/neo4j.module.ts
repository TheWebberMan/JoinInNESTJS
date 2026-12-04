import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import neo4j from 'neo4j-driver';
import { Neo4jSchemaService } from './neo4j-schema.service.js';

// @Global: modulet skal kun importeres én gang (i AppModule),
// derefter kan alle repositories injicere 'NEO4J_DRIVER'.
@Global()
@Module({
  providers: [
    {
      // Navnet (token) man bruger med @Inject('NEO4J_DRIVER')
      provide: 'NEO4J_DRIVER',
      // ConfigService gives til useFactory nedenfor
      inject: [ConfigService],
      // Factory: opretter én fælles Neo4j-driver ud fra værdierne i .env.
      // getOrThrow fejler ved opstart hvis en værdi mangler.
      useFactory: (config: ConfigService) => {
        return neo4j.driver(
          config.getOrThrow<string>('NEO4J_URI'),
          neo4j.auth.basic(
            config.getOrThrow<string>('NEO4J_USERNAME'),
            config.getOrThrow<string>('NEO4J_PASSWORD'),
          ),
        );
      },
    },
    // Opretter index og constraints ved opstart
    Neo4jSchemaService,
  ],
  // Gør driveren tilgængelig udenfor modulet
  exports: ['NEO4J_DRIVER'],
})
export class Neo4jModule {}
