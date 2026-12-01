import { Module } from '@nestjs/common';
import { MembersRepository } from './members.repository.js';
import { UsersModule } from '../users/users.module.js';
import { MembersService } from './members.service.js';
import { MembersController } from './members.controller.js';

@Module({
  controllers: [MembersController],
  providers: [MembersRepository, MembersService],
  exports: [MembersRepository],
  imports: [UsersModule]
})
export class MembersModule {}