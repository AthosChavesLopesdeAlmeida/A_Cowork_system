import { Controller, Get, NotFoundException, Delete, HttpCode, Body, Res, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { SESSION_COOKIE } from '../auth/auth.constants.js';
import type { Response } from 'express';
import { type DeleteAccountInput, DeleteAccountSchema } from '@cowork/shared';
import { UsersService } from './users.service.js';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator.js';

@Controller('me')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly config: ConfigService<Env, true>
  ) {}

  @Get()
  async me(@CurrentUser() current: AuthUser) {
    const user = await this.usersService.findById(current.id);
    if (!user) throw new NotFoundException();
    return this.usersService.toPublic(user);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser() current: AuthUser,
    @Body(new ZodValidationPipe(DeleteAccountSchema)) body: DeleteAccountInput,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.usersService.deleteAccount(current.id, body.password);
    // As opções precisam ser as mesmas da criação do cookie
    res.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      secure: this.config.get('COOKIE_SECURE', { infer: true }),
      sameSite: 'lax',
      path: '/',
    });
  }
}