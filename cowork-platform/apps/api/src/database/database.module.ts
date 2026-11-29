import { Global, Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createDb } from '@cowork/db';
import type { Env } from '../config/env.js';
import { DB, DB_CONNECTION } from './database.constants.js';

type Connection = ReturnType<typeof createDb>;

@Global()
@Module({
  providers: [
    {
      provide: DB_CONNECTION,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>): Connection =>
        createDb(config.get('DATABASE_URL', { infer: true })),
    },
    {
      provide: DB,
      inject: [DB_CONNECTION],
      useFactory: (connection: Connection) => connection.db,
    },
  ],
  exports: [DB],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DB_CONNECTION) private readonly connection: Connection) {}

  // Fecha o pool de conexões quando a aplicação encerra
  async onApplicationShutdown() {
    await this.connection.pool.end();
  }
}