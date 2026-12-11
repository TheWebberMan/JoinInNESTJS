import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { Neo4jModule } from './database/neo4j.module.js';
import { UsersModule } from './users/users.module.js';
import { EventsModule } from './events/events.module.js';

import { AuthModule } from './auth/auth.module.js';
import { MailModule } from './mail/mail.module.js';

// Rodmodulet: samler alle appens moduler, så Nest kender dem ved opstart.
@Module({
  imports: [
    // Indlæser .env, og isGlobal gør ConfigService tilgængelig i alle moduler uden at importere den igen
    ConfigModule.forRoot({ isGlobal: true }),
    Neo4jModule,   // Forbindelsen til databasen (global)
    UsersModule,   // /users endpoints
    EventsModule,  // /events endpoints
    AuthModule,    // /auth endpoints (login, signup, verify) og JWT
    MailModule,    // Sender mails via Resend (global)
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
