import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import type { LoginInput, RegisterInput } from '@cowork/shared';
import type { Env } from '../../config/env.js';
import { isUniqueViolation } from '../../database/pg-errors.js';
import type { AuthUser } from '../../common/decorators/current-user.decorator.js';
import { UsersService } from '../users/users.service.js';
import { SessionsRepository } from './sessions.repository.js';
import type { JwtPayload } from './auth.types.js';
import { RealtimeService } from '../realtime/realtime.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
    // Usado quando o email não existe, para gastar o mesmo tempo e não revelar quais emails têm conta
    private readonly dummyHash = argon2.hash('dummy-password');

    constructor(
        private readonly users: UsersService,
        private readonly sessions: SessionsRepository,
        private readonly jwt: JwtService,
        private readonly config: ConfigService<Env, true>,
        private readonly realtime: RealtimeService
    ) {}

    async register (input: RegisterInput) {
        if (await this.users.findByEmail(input.email)) {
            throw new ConflictException('Email already in use')
        }
        const passwordHash = await argon2.hash(input.password)
        
        try {
            const user = await this.users.create({
                name: input.name,
                email: input.email,
                passwordHash
            })

            return this.users.toPublic(user)
        } catch (error) {
            if(isUniqueViolation(error)) throw new ConflictException('Email already in use')
            throw error
        }
    }

    async login (input: LoginInput) {
        const user = await this.users.findByEmail(input.email)
        const hash = user ? user.passwordHash : await this.dummyHash
        const valid = await argon2.verify(hash, input.password)
        if (!user || !valid) throw new UnauthorizedException('Invalid credentials')

        const ttlDays = this.config.get('SESSION_TTL_DAYS', { infer: true });
        const expiresAt = new Date(Date.now() + ttlDays * DAY_MS);
        const session = await this.sessions.create({ userId: user.id, expiresAt });

        // O jti liga o JWT à linha da tabela sessions, e o exp acompanha o expires_at
        const token = await this.jwt.signAsync(
        { sub: user.id },
        { jwtid: session.id, expiresIn: ttlDays * 24 * 60 * 60 },
        );

        return { token, expiresAt, user: this.users.toPublic(user) };
    }

    async logout (sessionId: string) {
        return this.sessions.revoke(sessionId)
        this.realtime.disconnectSession(sessionId)       
    }

    // Chamado pelo guard a cada requisição autenticada
    async validateSession(payload: JwtPayload): Promise<AuthUser | null> {
        if (!payload.jti) return null;
        const session = await this.sessions.findById(payload.jti);
        if (!session || session.userId !== payload.sub) return null;
        if (session.revokedAt || session.expiresAt <= new Date()) return null;
        return { id: session.userId, sessionId: session.id };
    }
}