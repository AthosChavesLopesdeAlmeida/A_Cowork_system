// packages/shared/src/types/comment.ts
export interface TaskComment {
  id: string;
  taskId: string;
  authorId: string | null; // nulo quando o autor excluiu a conta
  authorName: string | null;
  content: string;
  createdAt: string;
}