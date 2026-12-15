// lib/permissions.ts
import type { BoardRole } from '@cowork/shared';

export const ROLE_LABEL: Record<BoardRole, string> = {
  owner: 'Owner',
  manager: 'Manager',
  member: 'Member',
};

// A interface só esconde o que o papel não pode fazer. Quem barra de verdade é a API.
export function permissions(role: BoardRole | undefined) {
  const isOwner = role === 'owner';
  const isStaff = role === 'owner' || role === 'manager';
  return {
    isOwner,
    isStaff,
    canEditBoard: isOwner, // nome, descrição, exclusão, papéis e transferência
    canManage: isStaff, // colunas, tarefas, mover e moderar
    canOpenConfig: isStaff,
    canLeave: role !== undefined && !isOwner,
  };
}