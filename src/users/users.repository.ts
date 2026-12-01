import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Driver } from 'neo4j-driver';
import { User } from './users.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserDto } from './dto/user.dto.js';
import { UserRole } from '../common/enums/user-role.enum.js';
import { ProfileStanding } from '../common/enums/profile-standing.enum.js';

@Injectable()
export class UsersRepository {
  constructor(
    @Inject('NEO4J_DRIVER')
    private readonly driver: Driver,
    private readonly config: ConfigService,
  ) {}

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
      

      return result.records.map(record =>
        this.mapUser(record.get('a').properties),
      );
    } finally {
      await session.close();
    }
}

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


async create(newUser: any): Promise<UserDto> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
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
          reports: 0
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
      const properties = Object.fromEntries(
        Object.entries(dto).filter(
          ([, value]) => value !== undefined,
        ),
      );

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

async banUser(id: string): Promise<User | null> {
  const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

  try {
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

async delete(id: string): Promise<boolean> {
    const session = this.driver.session({
    database: this.config.getOrThrow<string>('NEO4J_DATABASE'),
  });

    try {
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
  };
}


private toNumber(value: any): number {
  if (value === undefined || value === null) {
    return 0;
  }

  return typeof value === 'number' ? value : value.toNumber();
}

    
}