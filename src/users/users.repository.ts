import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Driver } from 'neo4j-driver';
import { User } from './users.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserDto } from './dto/user.dto.js';
import { UserRole } from '../common/enums/user-role.enum.js';
import { ProfileStanding } from '../common/enums/profile-standing.enum.js';

// Al kommunikation med Neo4j om brugere sker her (Cypher-queries)
@Injectable()
export class UsersRepository {
  constructor(
    // Den fælles driver fra Neo4jModule
    @Inject('NEO4J_DRIVER')
    private readonly driver: Driver,
    private readonly config: ConfigService,
  ) {}

  // Mønstret i alle metoder: åbn en session, kør query, luk sessionen i finally (også ved fejl)
  async findAll(): Promise<User[]> {
    const session = this.driver.session({
  database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
});

    try {
      const result = await session.run(`
        MATCH (a:User)
        RETURN a
      `);
      const node = result.records[0].get('a');
      

      // .properties er nodens felter (id, name, email osv.)
      return result.records.map(record =>
        this.mapUser(record.get('a').properties),
      );
    } finally {
      await session.close();
    }
}

// Returnerer null hvis brugeren ikke findes
async findByID(id: string): Promise<User | null> {
    const session = this.driver.session({
  database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
});

    try {
      const result = await session.run(
        `
        MATCH (a:User {id: $id})
        RETURN a
        `,
        { id },
      );

      if (result.records.length === 0) {
        return null;
      }

      return this.mapUser(
        result.records[0].get('a').properties,
      );
    } finally {
      await session.close();
    }
  }

  // Bruges ved login. executeRead = en læse-transaktion.
  async findByEmail(email: string): Promise<User | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.executeRead(async (tx) => {
      return await tx.run(
        `
        MATCH (u:User {email: $email})
        RETURN u
        LIMIT 1
        `,
        { email },
      );
    });

    if (result.records.length === 0) {
      return null;
    }

    return this.mapUser(result.records[0].get('u').properties);
  } finally {
    await session.close();
  }
}

  // Bruges ved signup til at tjekke at emailen ikke allerede er taget
  async userExistsByEmail(email: string): Promise<boolean> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.executeRead(async (tx) => {
      return await tx.run(
        `
        MATCH (u:User {email: $email})
        RETURN u
        LIMIT 1
        `,
        { email },
      );
    });

    return result.records.length > 0;
  } finally {
    await session.close();
  }
}

// Bruges ved signup til at tjekke at brugernavnet ikke allerede er taget
async userExistsByName(name: string): Promise<boolean> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.executeRead(async (tx) => {
      return await tx.run(
        `
        MATCH (u:User {name: $name})
        RETURN u
        LIMIT 1
        `,
        { name },
      );
    });

    return result.records.length > 0;
  } finally {
    await session.close();
  }
}


// Opretter User-noden. role, profile_standing, created_at og reports
// får standardværdier her i queryen og kommer ikke fra klienten.
async create(newUser: any): Promise<UserDto> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    // executeWrite = en skrive-transaktion
    const result = await session.executeWrite(async (tx) => {
      const created = await tx.run(
        `
        MERGE (c:Counter {name: 'User'})

        CREATE (a:User {
          id: $id,
          name: $name,
          gender: $gender,
          role: 'USER',
          age: $age,
          email: $email,
          profile_standing: 'OKAY',
          created_at: datetime(),
          password: $password,
          reports: 0,
          email_verified: false,
          verification_token_hash: $tokenHash,
          verification_expires: datetime() + duration({hours: 24})
        })

        RETURN a
        `,
        {
          id: newUser.id,
          name: newUser.name,
          gender: newUser.gender,
          age: newUser.age,
          email: newUser.email,
          password: newUser.password,
          tokenHash: newUser.verificationTokenHash,
        },
      );

      return created.records[0].get('a').properties;
    });

    return this.mapUser(result);
  } finally {
    await session.close();
  }
}

async update(
    id: string,
    dto: UpdateUserDto,
  ): Promise<User | null> {
    const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

    try {
      // Fjerner felter der ikke er sendt med (undefined), så de ikke overskrives
      const properties = Object.fromEntries(
        Object.entries(dto).filter(
          ([, value]) => value !== undefined,
        ),
      );

      // SET a += $properties: opdaterer kun de givne felter, resten bevares
      const result = await session.run(
        `
        MATCH (a:User {id: $id})
        SET a += $properties
        RETURN a
        `,
        { id, properties },
      );

      if (result.records.length === 0) {
        return null;
      }

      return this.mapUser(
        result.records[0].get('a').properties,
      );
    } finally {
      await session.close();
    }
  }

  // Sætter brugerens rolle til ADMIN. Returnerer null hvis brugeren ikke findes.
  async makeAdmin(id: string): Promise<User | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.run(
      `
      MATCH (a:User {id: $id})
      SET a.role = $role
      RETURN a
      `,
      { id, role: UserRole.ADMIN },
    );

    if (result.records.length === 0) {
      return null;
    }

    return this.mapUser(result.records[0].get('a').properties);
  } finally {
    await session.close();
  }
}

// Ban/unban: skifter profile_standing mellem BANNED og OKAY
async banUser(id: string): Promise<User | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    // CASE i Cypher virker som if/else: er brugeren bannet, bliver den OKAY, ellers BANNED
    const result = await session.run(
      `
      MATCH (a:User {id: $id})
      SET a.profile_standing =
        CASE
          WHEN a.profile_standing = $banned THEN $okay
          ELSE $banned
        END
      RETURN a
      `,
      {
        id,
        banned: ProfileStanding.BANNED,
        okay: ProfileStanding.OKAY,
      },
    );

    if (result.records.length === 0) {
      return null;
    }

    return this.mapUser(result.records[0].get('a').properties);
  } finally {
    await session.close();
  }
}

// Returnerer true hvis brugeren blev slettet, false hvis den ikke fandtes
async delete(id: string): Promise<boolean> {
    const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

    try {
      // DETACH DELETE sletter noden og alle dens kanter (HOSTS, PARTICIPATES_IN)
      const result = await session.run(
        `
        MATCH (a:User {id: $id})
        WITH a, a.id AS deletedId
        DETACH DELETE a
        RETURN deletedId
        `,
        { id },
      );

      return result.records.length > 0;
    } finally {
      await session.close();
    }
  }

// Email-verifikation: gemmer et nyt token (hashet) der udløber om 24 timer.
// Bruges når man trykker "Send mailen igen". Gør intet hvis brugeren allerede er verificeret.
async setVerificationToken(id: string, tokenHash: string): Promise<void> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    await session.executeWrite((tx) =>
      tx.run(
        `
        MATCH (u:User {id: $id})
        WHERE u.email_verified = false
        SET u.verification_token_hash = $tokenHash,
            u.verification_expires = datetime() + duration({hours: 24})
        `,
        { id, tokenHash },
      ),
    );
  } finally {
    await session.close();
  }
}

// Email-verifikation: finder brugeren med tokenet, tjekker at det ikke er udløbet,
// markerer emailen som bekræftet og sletter tokenet (så linket kun virker én gang).
// Returnerer false hvis tokenet er ugyldigt, brugt eller udløbet.
async verifyEmail(tokenHash: string): Promise<boolean> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
    const result = await session.executeWrite((tx) =>
      tx.run(
        `
        MATCH (u:User {verification_token_hash: $tokenHash})
        WHERE u.verification_expires > datetime()
        SET u.email_verified = true
        REMOVE u.verification_token_hash, u.verification_expires
        RETURN u.id AS id
        `,
        { tokenHash },
      ),
    );

    return result.records.length > 0;
  } finally {
    await session.close();
  }
}

// Laver nodens properties om til et User-objekt (inkl. password, kun til intern brug)
private mapUser(properties: any): User {
  return {
    id: properties.id,
    name: properties.name,
    gender: properties.gender,
    role: properties.role,
    age: this.toNumber(properties.age),
    email: properties.email,
    profile_standing: properties.profile_standing,
    created_at: new Date(properties.created_at.toString()),
    password: properties.password,
    reports: this.toNumber(properties.reports),
    // Brugere oprettet før email-verifikation har ikke feltet: de tæller som verificerede
    email_verified: properties.email_verified !== false,
  };
}


// Neo4j returnerer heltal som sin egen Integer-type. Her laves de om til almindelige JS-tal.
private toNumber(value: any): number {
  if (value === undefined || value === null) {
    return 0;
  }

  return typeof value === 'number' ? value : value.toNumber();
}

    
}