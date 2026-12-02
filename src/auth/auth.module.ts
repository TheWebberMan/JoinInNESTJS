import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersRepository } from '../users/users.repository.js';
import { JwtModule } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [AuthController],
  // UsersRepository bruges til at slå brugere op ved login og signup
  providers: [AuthService, UsersRepository],
  imports: [
    // Sætter JwtService op til at signere og verificere tokens
    JwtModule.register({
      global: true,                     // JwtService kan bruges overalt, fx i AuthGuard
      secret: 'JWT_SECRET',             // Nøglen tokens signeres med
      signOptions: {expiresIn: '30m'}   // Et token udløber efter 30 minutter

    })
  ]
})
export class AuthModule {}
