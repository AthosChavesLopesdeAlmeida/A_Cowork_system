// lib/queries/columns.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Column, Task } from '@cowork/shared';
import { useToast } from '@/components/ui/toast';
import { api } from '../client';  
import { moveErrorMessage, positionBetween } from '@/lib/board-utils';
import { boardKeys } from './boards';

export function useColumns(boardId: string) {
  return useQuery({
    queryKey: boardKeys.columns(boardId),
    queryFn: ({ signal }) => api.get<Column[]>(`/boards/${boardId}/columns`, { signal }),
  });
}

export function useCreateColumn(boardId: string) {
  const queryClient = useQueryClient();
  const key = boardKeys.columns(boardId);
  return useMutation({
    mutationFn: (name: string) => api.post<Column>(`/boards/${boardId}/columns`, { name }),
    onSuccess: (column) => {
      if (column?.id) queryClient.setQueryData<Column[]>(key, (old) => (old ? [...old, column] : [column]));
      else void queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

export function useRenameColumn(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ columnId, name }: { columnId: string; name: string }) =>
      api.patch<Column>(`/columns/${columnId}`, { name }),
    onSuccess: (column) => {
      if (!column?.id) return;
      queryClient.setQueryData<Column[]>(boardKeys.columns(boardId), (old) =>
        old?.map((item) => (item.id === column.id ? column : item)),
      );
    },
  });
}

export function useDeleteColumn(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (columnId: string) => api.delete(`/columns/${columnId}`),
    onSuccess: (_data, columnId) => {
      queryClient.setQueryData<Column[]>(boardKeys.columns(boardId), (old) =>
        old?.filter((column) => column.id !== columnId),
      );
      // As tarefas da coluna saem junto, pelo cascade da API
      queryClient.setQueryData<Task[]>(boardKeys.tasks(boardId), (old) =>
        old?.filter((task) => task.columnId !== columnId),
      );
    },
  });
}

type MoveColumn = { columnId: string; prevId: string | null; nextId: string | null };

// Devolve uma função: a posição otimista é gravada no cache na hora, antes da requisição
export function useMoveColumn(boardId: string) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const key = boardKeys.columns(boardId);

  const mutation = useMutation({
    mutationFn: (vars: MoveColumn) =>
      api.patch<Column>(`/columns/${vars.columnId}`, { prevId: vars.prevId, nextId: vars.nextId }),
  });

  return function moveColumn(vars: MoveColumn) {
    void queryClient.cancelQueries({ queryKey: key });
    const snapshot = queryClient.getQueryData<Column[]>(key);
    const prev = snapshot?.find((column) => column.id === vars.prevId);
    const next = snapshot?.find((column) => column.id === vars.nextId);
    const position = positionBetween(prev?.position ?? null, next?.position ?? null);

    if (position) {
      queryClient.setQueryData<Column[]>(key, (old) =>
        old?.map((column) => (column.id === vars.columnId ? { ...column, position } : column)),
      );
    }

    mutation.mutate(vars, {
      onSuccess: (column) => {
        if (!column?.id) return;
        queryClient.setQueryData<Column[]>(key, (old) =>
          old?.map((item) => (item.id === column.id ? column : item)),
        );
      },
      onError: (error) => {
        queryClient.setQueryData(key, snapshot);
        toast.error(moveErrorMessage(error));
        void queryClient.invalidateQueries({ queryKey: key });
      },
    });
  };
}