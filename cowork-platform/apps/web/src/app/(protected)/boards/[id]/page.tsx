import { BoardPageClient } from '@/components/own/boards/board-page-client';

// A página depende da sessão do usuário e é toda renderizada no cliente
export const instant = false;

export default function BoardPage() {
  return <BoardPageClient />;
}