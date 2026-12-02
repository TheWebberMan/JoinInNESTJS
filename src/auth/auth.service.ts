import { Injectable, ConflictException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { UsersRepository } from '../users/users.repository.js';
import { User } from '../users/users.entity.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { UserDto } from '../users/dto/user.dto.js';
import { LoginAuthDto } from "./dto/login-auth.dto.js"
import { JwtService } from "@nestjs/jwt"
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { ProfileStanding } from '../common/enums/profile-standing.enum.js';

type AuthResult = { accesToken: string; id: string; email: string, name: string} // THIS PART IS RETURNED WHEN THE USER LOGS IN

// Logikken bag login og signup
@Injectable()
export class AuthService {
constructor(
    private readonly usersRepository: UsersRepository,
    private jwtService: JwtService
    ) {}


// Login trin 1: tjek at brugeren findes, ikke er bannet, og at password passer
async authenticate(dto: LoginAuthDto): Promise<AuthResult> {
  const user = await this.usersRepository.findByEmail(dto.email)
  if (!user) {
    // Samme fejlbesked for forkert email og forkert password,
    // så man ikke kan gætte hvilke emails der findes
    throw new UnauthorizedException('Invalid email or password');
  }

  // Bannede brugere må ikke logge ind (403 Forbidden)
  if (user.profile_standing === ProfileStanding.BANNED) {
    throw new ForbiddenException('Your account has been banned');
  }

  // bcrypt hasher det indtastede password og sammenligner med hashen i databasen
  const isPasswordValid = await bcrypt.compare(
    dto.password,
    user.password,
  );

  if (!isPasswordValid) {
    throw new UnauthorizedException('Invalid email or password');
  }

  return this.signIn(dto)
}

// Login trin 2: lav en JWT med brugerens data
async signIn(dto: LoginAuthDto): Promise<AuthResult>{
  const user = await this.usersRepository.findByEmail(dto.email)
  if(!user){ // THIS CHECK HAS TO BE HERE OR THE ATTRIBUTES IN THE TOKENPAYLOAD WILL HAVE AN ERROR
    throw new ConflictException('Invalid email or password');
  }
  
  const tokenPayload ={ // THIS PART IS SAVED IN THE JWT
    sub: user.id,       // "sub" (subject) er JWT-standarden for brugerens id
    name: user.name,
    email: user.email,
    role: user.role     // Bruges senere af RolesGuard
  }

  // Signerer tokenet med secret og udløbstid fra AuthModule
  const accesToken = await this.jwtService.signAsync(tokenPayload)

  return {accesToken,  id: user.id, email: user.email, name: user.name,}
}




// Signup: opretter en ny bruger med hashet password
async create(dto: CreateUserDto): Promise<UserDto> {
  // Email og brugernavn skal være unikke
  if (await this.usersRepository.userExistsByEmail(dto.email)) {
    throw new ConflictException('A user with this email already exists');
  }

  if (await this.usersRepository.userExistsByName(dto.name)) {
    throw new ConflictException('A user with this username already exists');
  }

  // Password gemmes aldrig i klartekst: salt + hash med bcrypt
  const salt = bcrypt.genSaltSync()
  const hashedPassword = bcrypt.hashSync(dto.password, salt)
  dto.password = hashedPassword
  
  // Den nye bruger får et tilfældigt UUID som id
  const newUser = {
        ...dto,
        id: randomUUID(),
        password: hashedPassword
    };


    return this.usersRepository.create(newUser);
  }
}
