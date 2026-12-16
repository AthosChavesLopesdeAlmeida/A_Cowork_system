// common/decorators/mutation-id.decorator.ts
import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

// Id que o cliente gera por mutação (header X-Mutation-Id). Volta nos eventos, e quem
// originou a mudança descarta o próprio eco.
export const MutationId = createParamDecorator((_data: unknown, ctx: ExecutionContext): string | undefined => {
  const value = ctx.switchToHttp().getRequest<Request>().headers['x-mutation-id'];
  return typeof value === 'string' && value.length > 0 && value.length <= 100 ? value : undefined;
});