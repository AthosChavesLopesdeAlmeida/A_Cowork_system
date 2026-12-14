// apps/web/src/app/(protected)/boards/page.tsx
'use client';

import { useMe } from '@/lib/queries/auth';

export default function BoardsPage() {
  const { data: user } = useMe(); // dados já em cache, sem nova requisição

  return (
    <section>
      <h1 className="text-2xl font-semibold">Seus boards</h1>
      <p className="mt-2 text-neutral-600 dark:text-neutral-400">
        Olá, {user?.name}. A listagem entra no passo 3.
      </p>
    </section>
  );
}