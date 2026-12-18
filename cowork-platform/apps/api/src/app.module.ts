import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module.js';
import { BoardsModule } from './modules/boards/boards.module.js';
import { MembersModule } from './modules/members/members.module.js';
import { ColumnsModule } from './modules/columns/columns.module.js';
import { TasksModule } from './modules/tasks/tasks.module.js';
import { CommentsModule } from './modules/comments/comments.module.js';
import { RealtimeModule } from './modules/realtime/realtime.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      // O npm roda o script com cwd em apps/api, então o .env da raiz fica dois níveis acima
      envFilePath: ['.env', '../../.env'],
      validate: validateEnv,
    }),
    DatabaseModule,
    UsersModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]), // Padrão (10 tentativas por min, por ip) aplicado aos não especificados
    AuthModule,
    BoardsModule,
    MembersModule,
    ColumnsModule,
    TasksModule,
    CommentsModule,
    RealtimeModule
  ],
})
export class AppModule {}