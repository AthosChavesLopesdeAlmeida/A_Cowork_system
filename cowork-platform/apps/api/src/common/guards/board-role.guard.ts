import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { MembersRepository } from '../../modules/members/members.repository.js';
import {
  BOARD_ROLES_KEY,
  type BoardRoleName,
} from '../decorators/board-roles.decorator.js';
import type { AuthUser } from '../decorators/current-user.decorator.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class BoardRoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly members: MembersRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user: AuthUser; boardRole?: BoardRoleName }>();

    const boardId = request.params.boardId;
    // Um id malformado nem chega ao banco (o Postgres daria erro 500)
    if (typeof boardId !== 'string' || !UUID.test(boardId)) throw new NotFoundException();

    // Não participante recebe 404, para não revelar que o board existe
    const role = await this.members.findRole(boardId, request.user.id);
    if (!role) throw new NotFoundException();

    const allowed = this.reflector.getAllAndOverride<BoardRoleName[] | undefined>(
      BOARD_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    // Participante sem o papel exigido recebe 403
    if (allowed && !allowed.includes(role)) throw new ForbiddenException();

    request.boardRole = role;
    return true;
  }
}