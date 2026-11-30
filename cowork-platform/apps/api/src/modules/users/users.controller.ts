import { Controller, Get, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator.js';

@Controller('me')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async me(@CurrentUser() current: AuthUser) {
    console.log('current:', current);
    const user = await this.usersService.findById(current.id);
    if (!user) throw new NotFoundException();
    return this.usersService.toPublic(user);
  }
}