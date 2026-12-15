// packages/shared/src/types/task.ts
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  boardId: string;
  columnId: string;
  createdBy: string | null;
  title: string;
  description: string | null;
  priority: TaskPriority;
  dueDate: string | null; // ISO; o campo de data da API aceita só AAAA-MM-DD
  position: string; // fractional index dentro da coluna
  completedAt: string | null; // nulo = não concluída
  createdAt: string;
  updatedAt: string;
}