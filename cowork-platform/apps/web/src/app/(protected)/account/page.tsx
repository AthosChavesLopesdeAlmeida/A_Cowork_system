import { AccountPageClient } from "@/components/own/account/account-page-client";
// A página depende da sessão do usuário e é toda renderizada no cliente
export const instant = false;

export default function BoardPage() {
  return <AccountPageClient />;
}