// packages/shared/src/types/column.ts
export interface Column {
  id: string;
  boardId: string;
  name: string;
  position: string; // fractional index
  createdAt: string;
}