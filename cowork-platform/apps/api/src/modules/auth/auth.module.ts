import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import type { Env } from '../../config/env.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { SessionsRepository } from './sessions.repository.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RealtimeModule } from '../realtime/realtime.module.js';

@Module({
    imports: [
        UsersModule,
        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService<Env, true>) => ({
                secret: config.get('JWT_SECRET', { infer: true }),
            }),
        }),
        RealtimeModule
    ],
    controllers: [AuthController],
    providers: [
        AuthService,
        SessionsRepository,
        // Guard global: toda rota exige sessão, exceto as marcadas com @Public()
        { provide: APP_GUARD, useClass: JwtAuthGuard },
    ]
})

export class AuthModule {}
