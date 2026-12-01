import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { UsersRepository } from './users.repository.js';
import { User } from './users.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserDto } from './dto/user.dto.js';
import { StringDecoder } from 'string_decoder';
import { UserRole } from '../common/enums/user-role.enum.js';
import { ProfileStanding } from '../common/enums/profile-standing.enum.js';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';

@Injectable()
export class UsersService {
constructor(
    private readonly usersRepository: UsersRepository,
  ) {}

  async findAll(): Promise<UserDto[]> {
    const users = await this.usersRepository.findAll();

    return users.map((user) => this.mapUserDto(user));
  }

  async findByID(id: string): Promise<UserDto> {
    const user = await this.usersRepository.findByID(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapUserDto(user);
  }

  async getReports(id: string): Promise<number> {
    const user = await this.usersRepository.findByID(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.reports
  }

  async banUser(id: string): Promise<UserDto> {
    const user = await this.usersRepository.banUser(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapUserDto(user)
  }

  async getStatus(id: string): Promise<string> {
    const user = await this.usersRepository.findByID(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.profile_standing
  }

  async makeAdmin(id: string): Promise<UserDto> {
    const user = await this.usersRepository.makeAdmin(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapUserDto(user);
  }


  async update(id: string, dto: UpdateUserDto, loggedInUserId: string): Promise<UserDto> {
    const salt = bcrypt.genSaltSync()
    const hashedPassword = bcrypt.hashSync(dto.password, salt)
    dto.password = hashedPassword
    
    const updatedUser = {
          ...dto,
          password: hashedPassword
      };

    const user = await this.usersRepository.update(id, updatedUser);
    if (!user) {
      throw new NotFoundException(
        `User with ID ${id} not found`,
      );
    }

    if (id !== loggedInUserId) {
    throw new ForbiddenException(
      'You can only update your own account',
    );
  }

    return this.mapUserDto(user)
  }

  async delete(id: string, loggedInUserId: string): Promise<void> {
    if (id !== loggedInUserId) {
    throw new ForbiddenException(
      'You can only update your own account',
    );
  }

    const deleted = await this.usersRepository.delete(id);

    if (!deleted) {
      throw new NotFoundException(
        `User with ID ${id} not found`,
      );
      
    }
  }

  private mapUserDto(user: User): UserDto {
  return {
    id: user.id,
    name: user.name,
    gender: user.gender,
    role: user.role,
    age: user.age,
    email: user.email,
    profile_standing: user.profile_standing,
  };
}


}
