import { SetMetadata, createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export type BoardRoleName = 'owner' | 'manager' | 'member';

export const BOARD_ROLES_KEY = 'boardRoles';

// Sem @BoardRoles, qualquer participante do board passa
export const BoardRoles = (...roles: BoardRoleName[]) => SetMetadata(BOARD_ROLES_KEY, roles);

// Papel do usuário no board, colocado na requisição pelo guard
export const CurrentBoardRole = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): BoardRoleName => {
    const request = ctx.switchToHttp().getRequest<Request & { boardRole: BoardRoleName }>();
    return request.boardRole;
  },
);

export const CurrentBoardId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<Request & { boardId: string }>();
    return request.boardId;
  },
);