import { Module } from '@nestjs/common';
import { TasksRepository } from './tasks.repository.js';
import { ColumnsModule } from '../columns/columns.module.js';
import { MembersModule } from '../members/members.module.js';
import { TasksService } from './tasks.service.js';

@Module({
    controllers: [],
    providers: [TasksRepository, TasksService],
    imports: [ColumnsModule, MembersModule]
})

export class TasksModule {}