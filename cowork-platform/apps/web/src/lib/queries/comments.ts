// lib/queries/comments.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { TaskComment } from '@cowork/shared';
import { api } from '../client';
import { useMe } from './auth';

export const commentsKey = (taskId: string) => ['tasks', taskId, 'comments'] as const;

export function useComments(taskId: string) {
  return useQuery({
    queryKey: commentsKey(taskId),
    queryFn: ({ signal }) => api.get<TaskComment[]>(`/tasks/${taskId}/comments`, { signal }),
  });
}

// Otimista: o comentário aparece na hora, com um id provisório
export function useAddComment(taskId: string) {
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const key = commentsKey(taskId);

  return useMutation({
    mutationFn: (content: string) => api.post<TaskComment>(`/tasks/${taskId}/comments`, { content }),
    onMutate: async (content) => {
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData<TaskComment[]>(key);
      const temporary: TaskComment = {
        id: `temp-${Date.now()}`,
        taskId,
        authorId: me?.id ?? null,
        authorName: me?.name ?? null,
        content,
        createdAt: new Date().toISOString(),
      };
      queryClient.setQueryData<TaskComment[]>(key, (old) => [...(old ?? []), temporary]);
      return { snapshot };
    },
    onError: (_error, _content, context) => queryClient.setQueryData(key, context?.snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}

export function useDeleteComment(taskId: string) {
  const queryClient = useQueryClient();
  const key = commentsKey(taskId);

  return useMutation({
    mutationFn: (commentId: string) => api.delete(`/comments/${commentId}`),
    onMutate: async (commentId) => {
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData<TaskComment[]>(key);
      queryClient.setQueryData<TaskComment[]>(key, (old) => old?.filter((comment) => comment.id !== commentId));
      return { snapshot };
    },
    onError: (_error, _id, context) => queryClient.setQueryData(key, context?.snapshot),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}