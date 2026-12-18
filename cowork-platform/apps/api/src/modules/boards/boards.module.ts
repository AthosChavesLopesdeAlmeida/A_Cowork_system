import { Module } from '@nestjs/common';
import { BoardsRepository } from './boards.repository.js';
import { MembersModule } from '../members/members.module.js';
import { BoardsService } from './boards.service.js';
import { RealtimeModule } from '../realtime/realtime.module.js';
import { BoardsController } from './boards.controller.js';

@Module({
    controllers: [BoardsController],
    providers: [BoardsRepository, BoardsService],
    imports: [MembersModule, RealtimeModule]
})

export class BoardsModule {}