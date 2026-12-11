import { Module } from '@nestjs/common';
import { ColumnsRepository } from './columns.repository.js';
import { ColumnsService } from './columns.service.js';
import { BoardsModule } from '../boards/boards.module.js';
import { ColumnsController } from './columns.controller.js';

@Module({
    controllers: [ColumnsController],
    providers: [ColumnsRepository, ColumnsService],
    imports: [BoardsModule]
})

export class ColumnsModule {}