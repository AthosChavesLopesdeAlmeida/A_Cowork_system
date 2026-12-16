// lib/queries/tasks.ts
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { Task, TaskPriority } from '@cowork/shared';
import { useToast } from '@/components/ui/toast';
import { api, getErrorMessage } from '../client';
import { moveErrorMessage, positionBetween } from '@/lib/board-utils';
import { boardKeys } from './boards';

export type NewTask = {
  columnId: string;
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string; // AAAA-MM-DD
};

export type TaskPatch = {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  dueDate?: string | null;
};

function replaceTask(queryClient: QueryClient, boardId: string, task: Task | null) {
  if (!task?.id) return;
  queryClient.setQueryData<Task[]>(boardKeys.tasks(boardId), (old) =>
    old?.map((item) => (item.id === task.id ? task : item)),
  );
}

export function useTasks(boardId: string) {
  return useQuery({
    queryKey: boardKeys.tasks(boardId),
    queryFn: ({ signal }) => api.get<Task[]>(`/boards/${boardId}/tasks`, { signal }),
  });
}

export function useCreateTask(boardId: string) {
  const queryClient = useQueryClient();
  const key = boardKeys.tasks(boardId);
  return useMutation({
    mutationFn: (input: NewTask) => api.post<Task>(`/boards/${boardId}/tasks`, input),
    onSuccess: (task) => {
      if (task?.id) queryClient.setQueryData<Task[]>(key, (old) => (old ? [...old, task] : [task]));
      else void queryClient.invalidateQueries({ queryKey: key });
    },
  });
}

export function useUpdateTask(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, patch }: { taskId: string; patch: TaskPatch }) =>
      api.patch<Task>(`/tasks/${taskId}`, patch),
    onSuccess: (task) => replaceTask(queryClient, boardId, task),
  });
}

export function useDeleteTask(boardId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => api.delete(`/tasks/${taskId}`),
    onSuccess: (_data, taskId) => {
      queryClient.setQueryData<Task[]>(boardKeys.tasks(boardId), (old) =>
        old?.filter((task) => task.id !== taskId),
      );
    },
  });
}

// Concluir ou reabrir: otimista, com rollback em caso de erro
export function useToggleCompletion(boardId: string) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const key = boardKeys.tasks(boardId);

  return useMutation({
    mutationFn: ({ taskId, completed }: { taskId: string; completed: boolean }) =>
      api.patch<Task>(`/tasks/${taskId}/completion`, { completed }),
    onMutate: async ({ taskId, completed }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData<Task[]>(key);
      queryClient.setQueryData<Task[]>(key, (old) =>
        old?.map((task) =>
          task.id === taskId
            ? { ...task, completedAt: completed ? (task.completedAt ?? new Date().toISOString()) : null }
            : task,
        ),
      );
      return { snapshot };
    },
    onError: (error, _vars, context) => {
      queryClient.setQueryData(key, context?.snapshot);
      toast.error(getErrorMessage(error));
    },
    onSuccess: (task) => replaceTask(queryClient, boardId, task),
  });
}

export type MoveTask = {
  taskId: string;
  columnId: string;
  prevTaskId: string | null;
  nextTaskId: string | null;
};

// Devolve uma função: a posição otimista é gravada no cache de forma síncrona, para o card
// não piscar na posição antiga quando o arraste termina
export function useMoveTask(boardId: string) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const key = boardKeys.tasks(boardId);

  const mutation = useMutation({
    mutationFn: (vars: MoveTask) =>
      api.patch<Task>(`/tasks/${vars.taskId}/position`, {
        columnId: vars.columnId,
        prevTaskId: vars.prevTaskId,
        nextTaskId: vars.nextTaskId,
      }),
  });

  return function moveTask(vars: MoveTask) {
    void queryClient.cancelQueries({ queryKey: key });
    const snapshot = queryClient.getQueryData<Task[]>(key);
    const prev = snapshot?.find((task) => task.id === vars.prevTaskId);
    const next = snapshot?.find((task) => task.id === vars.nextTaskId);
    const position = positionBetween(prev?.position ?? null, next?.position ?? null);

    if (position) {
      queryClient.setQueryData<Task[]>(key, (old) =>
        old?.map((task) => (task.id === vars.taskId ? { ...task, columnId: vars.columnId, position } : task)),
      );
    }

    mutation.mutate(vars, {
      onSuccess: (task) => replaceTask(queryClient, boardId, task),
      onError: (error) => {
        queryClient.setQueryData(key, snapshot);
        toast.error(moveErrorMessage(error));
        void queryClient.invalidateQueries({ queryKey: key });
      },
    });
  };
}