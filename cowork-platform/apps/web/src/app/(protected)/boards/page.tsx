import { MainBoardsPagClient } from "@/components/own/boards/main-board-page-client";
// A página depende da sessão do usuário e é toda renderizada no cliente
export const instant = false;

export default function BoardPage() {
  return <MainBoardsPagClient />;
}