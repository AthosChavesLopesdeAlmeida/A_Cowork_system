// app/(protected)/boards/[id]/layout.tsx
import type { ReactNode } from 'react';
import { BoardRealtimeProvider } from '@/components/own/realtime/board-realtime-provider';
// Envolve a página do board e a de configurações: a conexão fica aberta ao navegar entre as duas
export default function BoardLayout({ children }: { children: ReactNode }) {
  return <BoardRealtimeProvider>{children}</BoardRealtimeProvider>;
}