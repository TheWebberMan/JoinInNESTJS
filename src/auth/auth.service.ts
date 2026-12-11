import { Injectable, ConflictException, UnauthorizedException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { UsersRepository } from '../users/users.repository.js';
import { User } from '../users/users.entity.js';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { UserDto } from '../users/dto/user.dto.js';
import { LoginAuthDto } from "./dto/login-auth.dto.js"
import { JwtService } from "@nestjs/jwt"
import * as bcrypt from 'bcrypt';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { ProfileStanding } from '../common/enums/profile-standing.enum.js';
import { MailService } from '../mail/mail.service.js';

type AuthResult = { accesToken: string; id: string; email: string, name: string} // THIS PART IS RETURNED WHEN THE USER LOGS IN

// Verifikationstoken: det rå token står i mailens link, kun SHA-256-hashen gemmes i databasen.
// Så kan en der læser databasen ikke bruge tokens.
function newVerificationToken() {
  const token = randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
}
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

// Logikken bag login og signup
@Injectable()
export class AuthService {
constructor(
    private readonly usersRepository: UsersRepository,
    private jwtService: JwtService,
    private readonly mailService: MailService,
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

  // Emailen skal være bekræftet før man kan logge ind.
  // Frontenden (app/login/page.tsx) genkender præcis denne besked og viser "Send mailen igen".
  if (!user.email_verified) {
    throw new ForbiddenException('Please verify your email before logging in');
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
async create(dto: CreateUserDto): Promise<UserDto & { verificationEmailSent: boolean }> {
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
  
  // Den nye bruger får et tilfældigt UUID som id og et verifikationstoken
  const { token, hash } = newVerificationToken()
  const newUser = {
        ...dto,
        id: randomUUID(),
        password: hashedPassword,
        verificationTokenHash: hash,
    };

    const created = await this.usersRepository.create(newUser);

    // Send mailen med linket. Fejler det, er kontoen stadig oprettet,
    // og frontenden viser at mailen ikke kom afsted.
    const verificationEmailSent = await this.mailService.sendVerificationEmail(created.email, created.name, token);

    // Password-hashen sendes ikke tilbage til klienten
    const { password, ...user } = created as UserDto & { password?: string };
    return { ...user, verificationEmailSent };
  }

// GET /auth/verify?token=...: kaldes af /verify-siden i Next-appen når linket i mailen åbnes
async verifyEmail(token: string | undefined): Promise<{ verified: true }> {
  if (!token || !(await this.usersRepository.verifyEmail(hashToken(token)))) {
    // Frontenden (app/verify/VerifyEmail.tsx) genkender præcis denne besked
    throw new BadRequestException('The verification link is invalid or has expired');
  }
  return { verified: true };
}

// POST /auth/resend-verification: laver et nyt token og sender mailen igen.
// Svaret er det samme uanset om emailen findes, så man ikke kan gætte hvilke emails der er oprettet.
async resendVerification(email: string): Promise<{ message: string }> {
  const user = await this.usersRepository.findByEmail(email);
  if (user && !user.email_verified) {
    const { token, hash } = newVerificationToken();
    await this.usersRepository.setVerificationToken(user.id, hash);
    await this.mailService.sendVerificationEmail(user.email, user.name, token);
  }
  return { message: 'If the account exists and is not verified, a new email has been sent' };
}
}
