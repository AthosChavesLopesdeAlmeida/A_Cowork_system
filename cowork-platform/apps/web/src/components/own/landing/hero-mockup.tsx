// components/own/landing/hero-mockup.tsx
'use client';

import { useState } from 'react';
import { CheckIcon, GripIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

type Priority = 'high' | 'medium' | 'low';
type DemoCard = { id: string; title: string; priority: Priority; who: string };
type DemoColumn = { id: string; title: string; cards: DemoCard[] };

const COLUMNS: DemoColumn[] = [
  {
    id: 'todo',
    title: 'A fazer',
    cards: [
      { id: 'c1', title: 'Definir o escopo do projeto', priority: 'high', who: 'A' },
      { id: 'c2', title: 'Desenhar as telas principais', priority: 'medium', who: 'B' },
      { id: 'c3', title: 'Configurar o pipeline de CI', priority: 'low', who: 'C' },
    ],
  },
  {
    id: 'doing',
    title: 'Em andamento',
    cards: [
      { id: 'c4', title: 'Implementar o login', priority: 'high', who: 'D' },
      { id: 'c5', title: 'Revisar permissões por papel', priority: 'medium', who: 'A' },
    ],
  },
  {
    id: 'done',
    title: 'Concluído',
    cards: [{ id: 'c6', title: 'Criar o repositório', priority: 'low', who: 'B' }],
  },
];

const PRIORITY = {
  high: { label: 'Alta', style: 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300' },
  medium: { label: 'Média', style: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
  low: { label: 'Baixa', style: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
} as const;

const AVATAR_COLORS = [
  'bg-indigo-500',
  'bg-violet-500',
  'bg-sky-500',
  'bg-emerald-500',
];

function avatarColor(who: string) {
  return AVATAR_COLORS[who.charCodeAt(0) % AVATAR_COLORS.length];
}

export function HeroMockup() {
  // Só a conclusão é interativa: clicar no círculo marca ou desmarca o card
  const [done, setDone] = useState<Record<string, boolean>>({ c6: true });

  function toggle(id: string) {
    setDone((current) => ({ ...current, [id]: !current[id] }));
  }

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 -top-8 -bottom-10 -z-10 rounded-[2.5rem] bg-linear-to-b from-indigo-500/20 via-violet-500/10 to-transparent blur-2xl"
      />

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl shadow-indigo-500/10 dark:border-neutral-800 dark:bg-neutral-900">
        {/* Barra da "janela" */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
            </div>
            <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Lançamento v1</span>
          </div>

          <div className="flex items-center gap-2" title="Quem está online neste board">
            <div className="flex -space-x-2" aria-hidden="true">
              {['A', 'B', 'D'].map((who) => (
                <span
                  key={who}
                  className={cn(
                    'grid h-7 w-7 place-items-center rounded-full border-2 border-white text-xs font-medium text-white dark:border-neutral-900',
                    avatarColor(who),
                  )}
                >
                  {who}
                </span>
              ))}
            </div>
            <span className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />3 online
            </span>
          </div>
        </div>

        {/* Colunas */}
        <div className="flex gap-3 overflow-x-auto bg-neutral-50 p-4 sm:grid sm:grid-cols-3 sm:gap-4 dark:bg-neutral-950/50">
          {COLUMNS.map((column) => (
            <section key={column.id} aria-label={column.title} className="min-w-56 flex-1 space-y-2.5 sm:min-w-0">
              <h3 className="flex items-center justify-between px-1 text-xs font-semibold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                {column.title}
                <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                  {column.cards.length}
                </span>
              </h3>

              {column.cards.map((card) => {
                const isDone = Boolean(done[card.id]);
                return (
                  <article
                    key={card.id}
                    className="group rounded-xl border border-neutral-200 bg-white p-3 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggle(card.id)}
                        aria-pressed={isDone}
                        aria-label={`${isDone ? 'Reabrir' : 'Concluir'} a tarefa: ${card.title}`}
                        className={cn(
                          'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30',
                          isDone
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-neutral-300 text-transparent hover:border-emerald-500 dark:border-neutral-600',
                        )}
                      >
                        <CheckIcon className="h-3 w-3" />
                      </button>
                      <p
                        className={cn(
                          'flex-1 text-sm font-medium text-neutral-800 transition dark:text-neutral-100',
                          isDone && 'text-neutral-400 line-through dark:text-neutral-500',
                        )}
                      >
                        {card.title}
                      </p>
                      <GripIcon
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-neutral-300 opacity-0 transition group-hover:opacity-100 dark:text-neutral-600"
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between pl-7">
                      <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium', PRIORITY[card.priority].style)}>
                        {PRIORITY[card.priority].label}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'grid h-6 w-6 place-items-center rounded-full text-[11px] font-medium text-white',
                          avatarColor(card.who),
                        )}
                      >
                        {card.who}
                      </span>
                    </div>
                  </article>
                );
              })}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}