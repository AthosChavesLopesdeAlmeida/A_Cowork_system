// lib/queries/boards.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Board } from '@cowork/shared';
import { api } from '../client';

export const boardKeys = {
  list: () => ['boards', 'list'] as const,
  detail: (id: string) => ['boards', id] as const,
  members: (id: string) => ['boards', id, 'members'] as const,
  columns: (id: string) => ['boards', id, 'columns'] as const,
  tasks: (id: string) => ['boards', id, 'tasks'] as const,
};

export type BoardPatch = { name?: string; description?: string | null };

export function useBoards() {
  return useQuery({
    queryKey: boardKeys.list(),
    queryFn: ({ signal }) => api.get<Board[]>('/boards', { signal }),
  });
}

export function useBoard(boardId: string) {
  return useQuery({
    queryKey: boardKeys.detail(boardId),
    queryFn: ({ signal }) => api.get<Board>(`/boards/${boardId}`, { signal }),
  });
}

export function useCreateBoard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; description?: string }) => api.post<{ id: string }>('/boards', input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardKeys.list() }),
  });
}

export function useUpdateBoard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patch: BoardPatch) => api.patch<Board>(`/boards/${boardId}`, patch),
    onSuccess: (board) => {
      queryClient.setQueryData(boardKeys.detail(boardId), board);
      return queryClient.invalidateQueries({ queryKey: boardKeys.list() });
    },
  });
}

export function useDeleteBoard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(`/boards/${boardId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardKeys.list() }),
  });
}

// Sair do board = remover a si mesmo da lista de membros
export function useLeaveBoard(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.delete(`/boards/${boardId}/members/${userId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardKeys.list() }),
  });
}