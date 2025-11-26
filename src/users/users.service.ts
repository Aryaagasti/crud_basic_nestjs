import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from '../users/interfaces/user.interface';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UpdateUserDto } from '../users/dto/update-user.dto';

import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private users: User[] = [];
  private idCounter = 1;

  async create(dto: CreateUserDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const newUser: User = {
      id: this.idCounter++,
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
    };
    this.users.push(newUser);
    return newUser;
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email === email);
  }

  findAll(): User[] {
    return this.users;
  }

  findOne(id: number): User | undefined {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  update(id: number, dto: UpdateUserDto): User | null {
    const user = this.findOne(id);
    if (!user) return null;

    Object.assign(user, dto);
    return user;
  }

  delete(id: number): string {
    this.users = this.users.filter((u) => u.id !== id);
    return `User with id ${id} deleted.`;
  }
}
