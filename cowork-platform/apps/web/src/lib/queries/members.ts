// lib/queries/members.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Member } from '@cowork/shared';
import { api } from '../client';
import { boardKeys } from './boards';

type AssignableRole = 'manager' | 'member';

export function useMembers(boardId: string) {
  return useQuery({
    queryKey: boardKeys.members(boardId),
    queryFn: ({ signal }) => api.get<Member[]>(`/boards/${boardId}/members`, { signal }),
  });
}

export function useAddMember(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { email: string; role: AssignableRole }) =>
      api.post<Member>(`/boards/${boardId}/members`, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardKeys.members(boardId) }),
  });
}

export function useChangeMemberRole(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: AssignableRole }) =>
      api.patch<Member>(`/boards/${boardId}/members/${userId}`, { role }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardKeys.members(boardId) }),
  });
}

export function useRemoveMember(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.delete(`/boards/${boardId}/members/${userId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardKeys.members(boardId) }),
  });
}

export function useTransferOwnership(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.post<void>(`/boards/${boardId}/transfer-ownership`, { userId }),
    // O papel de quem transferiu muda, então o board e a lista de boards também são recarregados
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: boardKeys.detail(boardId) });
      await queryClient.invalidateQueries({ queryKey: boardKeys.list() });
    },
  });
}