// auth-shell.tsx
'use client';

import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckIcon, Spinner } from '@/components/ui/icons';
import { useMe } from '@/lib/queries/auth';
import { Logo } from './logo';

const HIGHLIGHTS = [
  'Boards com colunas e cards arrastáveis',
  'Atualizações em tempo real para toda a equipe',
  'Papéis por board: owner, manager e member',
];

const PREVIEW_COLUMNS = [
  { title: 'A fazer', cards: ['w-4/5', 'w-3/5', 'w-2/3'] },
  { title: 'Em andamento', cards: ['w-3/4', 'w-1/2'] },
  { title: 'Concluído', cards: ['w-2/3'] },
];

// Ilustração decorativa de um board
function BoardPreview() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-3 gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm"
    >
      {PREVIEW_COLUMNS.map((column) => (
        <div key={column.title} className="space-y-2.5">
          <p className="text-xs font-medium text-white/80">{column.title}</p>
          {column.cards.map((width, index) => (
            <div key={index} className="rounded-lg bg-white/90 p-2.5 shadow-sm">
              <div className={`h-2 rounded-full bg-neutral-300 ${width}`} />
              <div className="mt-2 h-2 w-1/3 rounded-full bg-indigo-300" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

type AuthShellProps = {
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
};

// Moldura das páginas de login e register. Quem já está logado vai direto para /boards.
export function AuthShell({ title, subtitle, footer, children }: AuthShellProps) {
  const router = useRouter();
  const { data: user, isPending } = useMe({ silent: true });

  useEffect(() => {
    if (user) router.replace('/boards');
  }, [user, router]);

  if (isPending || user) {
    return (
      <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Carregando">
        <Spinner className="h-6 w-6 text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl" />
        </div>

        <Link href="/" className="relative w-fit">
          <Logo />
        </Link>

        <div className="relative space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold leading-tight tracking-tight">
              Organize o trabalho do seu time, do primeiro card à entrega.
            </h2>
            <ul className="space-y-2.5 text-white/85">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/20">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <BoardPreview />
        </div>

        <p className="relative text-sm text-white/70">Feito com NestJS, Next.js e PostgreSQL</p>
      </aside>

      <main className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="mb-10 inline-block text-neutral-900 lg:hidden dark:text-white">
            <Logo />
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-white">{title}</h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{subtitle}</p>

          <div className="mt-8">{children}</div>

          <p className="mt-8 text-center text-sm text-neutral-600 dark:text-neutral-400">{footer}</p>
        </div>
      </main>
    </div>
  );
}