import { ConflictException } from '@nestjs/common';
import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';

// Chave entre dois vizinhos. null significa "sem vizinho desse lado".
// Se os vizinhos não estão mais em ordem (outro usuário moveu algo no meio do caminho),
// a biblioteca lança erro, e respondemos 409 para o cliente recarregar a lista.
export function positionBetween(prev: string | null, next: string | null): string {
  try {
    return generateKeyBetween(prev, next);
  } catch {
    throw new ConflictException('The order changed, reload and try again');
  }
}

// Fim da lista: recebe a maior posição existente (ou null se a lista está vazia)
export function positionAtEnd(last: string | null): string {
  return positionBetween(last, null);
}

// Várias chaves de uma vez (por exemplo, colunas padrão ao criar um board)
export function positionsAtEnd(last: string | null, count: number): string[] {
  return generateNKeysBetween(last, null, count);
}