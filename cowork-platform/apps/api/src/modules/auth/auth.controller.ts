import { Body, Controller, HttpCode, HttpStatus, UseGuards, Post, Res } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from '@cowork/shared';
import type { Env } from '../../config/env.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';
import { SESSION_COOKIE } from './auth.constants.js';

@UseGuards(ThrottlerGuard)
@Controller('auth')
export class AuthController {
    constructor(
        private readonly auth: AuthService,
        private readonly config: ConfigService<Env, true>
    ) {}

    @Public()
    @Post('register')
    register (@Body(new ZodValidationPipe(registerSchema)) body: RegisterInput) {
        return this.auth.register(body)
    }

    @Public()
    @Post('login')
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    @HttpCode(HttpStatus.OK)
    async login (
        @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
        @Res({passthrough: true}) res: Response
    ) {
        const { token, expiresAt, user } = await this.auth.login(body);
        res.cookie(SESSION_COOKIE, token, this.cookieOptions(expiresAt));
        return user;
    }

    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    async logout(
        @CurrentUser() current: AuthUser,
        @Res({ passthrough: true }) res: Response,
    ) {
        await this.auth.logout(current.sessionId);
        res.clearCookie(SESSION_COOKIE, this.cookieOptions());
    }

    private cookieOptions(expires?: Date): CookieOptions {
        return {
        httpOnly: true,
        secure: this.config.get('COOKIE_SECURE', { infer: true }),
        sameSite: 'lax',
        path: '/',
        ...(expires && { expires }),
        };
    }
}