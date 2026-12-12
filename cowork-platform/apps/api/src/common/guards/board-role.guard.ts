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
import { BoardLookupRepository } from './board-lookup.repository.js';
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
    private readonly lookup: BoardLookupRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<
        Request & { user: AuthUser; boardId?: string; boardRole?: BoardRoleName }
      >();

    // Resolve o board pelo :boardId, :taskId ou :columnId da rota.
    // Id malformado ou recurso inexistente viram 404, o mesmo de quem não participa.
    const boardId = await this.resolveBoardId(request.params);
    if (!boardId) throw new NotFoundException();

    // Não participante recebe 404, para não revelar que o board existe
    const role = await this.members.findRole(boardId, request.user.id);
    if (!role) throw new NotFoundException();

    const allowed = this.reflector.getAllAndOverride<BoardRoleName[] | undefined>(
      BOARD_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    // Participante sem o papel exigido recebe 403
    if (allowed && !allowed.includes(role)) throw new ForbiddenException();

    request.boardId = boardId;
    request.boardRole = role;
    return true;
  }

  private async resolveBoardId(params: Request['params']): Promise<string | null> {
    const { boardId, taskId, columnId, commentId } = params;

    if (typeof boardId === 'string') return UUID.test(boardId) ? boardId : null;
    if (typeof taskId === 'string') {
      return UUID.test(taskId) ? this.lookup.findBoardIdByTask(taskId) : null;
    }
    if (typeof columnId === 'string') {
      return UUID.test(columnId) ? this.lookup.findBoardIdByColumn(columnId) : null;
    }
    if (typeof commentId === 'string') {
      return UUID.test(commentId) ? this.lookup.findBoardIdByComment(commentId) : null;
    }
    return null;
  }
}