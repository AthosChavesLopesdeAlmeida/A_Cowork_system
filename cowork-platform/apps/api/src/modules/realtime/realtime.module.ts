// modules/realtime/realtime.module.ts
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import type { Env } from '../../config/env.js';
import { PresenceService } from './presence.service.js';
import { RealtimeAccessRepository } from './realtime-access.repository.js';
import { RealtimeGateway } from './realtime.gateway.js';
import { RealtimeService } from './realtime.service.js';

@Module({
  imports: [
    // Só verifica o JWT do cookie. A mesma chave do AuthModule.
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({ secret: config.get('JWT_SECRET', { infer: true }) }),
    }),
  ],
  providers: [RealtimeGateway, RealtimeService, PresenceService, RealtimeAccessRepository],
  exports: [RealtimeService], // só isto é público
})
export class RealtimeModule {}