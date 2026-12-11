import { Module } from '@nestjs/common';
import { MembersRepository } from './members.repository.js';
import { UsersModule } from '../users/users.module.js';
import { MembersService } from './members.service.js';
import { MembersController } from './members.controller.js';
import { BoardLookupRepository } from '../../common/guards/board-lookup.repository.js';

@Module({
  controllers: [MembersController],
  providers: [MembersRepository, MembersService, BoardLookupRepository],
  exports: [MembersRepository, BoardLookupRepository, MembersService],
  imports: [UsersModule]
})
export class MembersModule {}