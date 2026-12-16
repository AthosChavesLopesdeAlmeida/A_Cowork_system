// lib/board-utils.ts
import { generateKeyBetween } from 'fractional-indexing';
import type { Column, Task } from '@cowork/shared';
import { ApiError, getErrorMessage } from './client';

type Positioned = { id: string; position: string };

// Compara byte a byte, o mesmo critério do COLLATE "C" que a API usa na listagem
export function sortByPosition<T extends Positioned>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => {
    if (a.position !== b.position) return a.position < b.position ? -1 : 1;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

// { columnId: [taskId, ...] }, com as tarefas já ordenadas
export function groupTaskIds(columns: readonly Column[], tasks: readonly Task[]) {
  const grouped: Record<string, string[]> = {};
  for (const column of columns) grouped[column.id] = [];
  for (const task of sortByPosition(tasks)) grouped[task.columnId]?.push(task.id);
  return grouped;
}

// Mesma conta da API. Se a biblioteca recusar os vizinhos, não há atualização otimista.
export function positionBetween(prev: string | null, next: string | null): string | null {
  try {
    return generateKeyBetween(prev, next);
  } catch {
    return null;
  }
}

export function moveErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 409) return 'A ordem mudou enquanto você movia. O quadro foi atualizado.';
    if (error.status === 403) return 'Você não tem permissão para mover itens neste board.';
    if (error.status === 404) return 'O item não existe mais. O quadro foi atualizado.';
  }
  return getErrorMessage(error);
}