// components/own/landing/landing-sections.tsx
import Link from 'next/link';
import type { ComponentType, ReactNode, SVGProps } from 'react';
import { buttonStyles } from '@/components/ui/button';
import {
  ArrowRightIcon,
  BoltIcon,
  ChatIcon,
  CheckIcon,
  GripIcon,
  LayoutIcon,
  ShieldIcon,
  UsersIcon,
} from '@/components/ui/icons';
import { Logo } from '@/components/own/logo';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl dark:text-white">
        {title}
      </h2>
      <p className="mt-4 text-lg text-neutral-600 dark:text-neutral-400">{description}</p>
    </div>
  );
}

/* ----------------------------------------------------------------- Recursos */

const FEATURES: { icon: Icon; title: string; text: string }[] = [
  {
    icon: LayoutIcon,
    title: 'Boards com colunas',
    text: 'Organize o trabalho em colunas, do jeito que o seu time pensa: a fazer, em andamento, concluído ou o que fizer sentido.',
  },
  {
    icon: GripIcon,
    title: 'Arrastar e soltar',
    text: 'Mova os cards entre colunas e reordene com um gesto. A ordem fica salva para todo mundo.',
  },
  {
    icon: BoltIcon,
    title: 'Tempo real',
    text: 'Veja o board mudar ao vivo enquanto o time trabalha, e saiba quem está online.',
  },
  {
    icon: ChatIcon,
    title: 'Comentários nas tarefas',
    text: 'Discuta cada tarefa onde ela está, sem trocar de ferramenta nem perder o contexto.',
  },
  {
    icon: UsersIcon,
    title: 'Papéis por board',
    text: 'Owner, manager e member: cada pessoa faz só o que o papel dela permite, board a board.',
  },
  {
    icon: ShieldIcon,
    title: 'Sessões seguras',
    text: 'Autenticação por cookie httpOnly com sessões revogáveis. Sair de uma sessão a encerra de verdade.',
  },
];

export function Features() {
  return (
    <section id="recursos" className="scroll-mt-20 py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Recursos"
          title="Tudo o que o time precisa para andar junto"
          description="Um quadro simples, rápido e feito para colaboração de verdade."
        />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: IconComponent, title, text }) => (
            <li
              key={title}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/5 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
                <IconComponent className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-neutral-900 dark:text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------- Papéis */

const ROLES: { name: string; tagline: string; abilities: string[]; highlight?: boolean }[] = [
  {
    name: 'Owner',
    tagline: 'Quem criou o board',
    highlight: true,
    abilities: [
      'Tudo o que o manager faz',
      'Edita e exclui o board',
      'Altera papéis e remove managers',
      'Transfere a propriedade do board',
    ],
  },
  {
    name: 'Manager',
    tagline: 'Quem conduz o trabalho',
    abilities: [
      'Cria, edita e exclui colunas e tarefas',
      'Move e reordena os cards',
      'Adiciona e remove members',
      'Modera os comentários',
    ],
  },
  {
    name: 'Member',
    tagline: 'Quem faz acontecer',
    abilities: [
      'Vê o board, as tarefas e os comentários',
      'Marca tarefas como concluídas',
      'Comenta e apaga os próprios comentários',
    ],
  },
];

export function Roles() {
  return (
    <section id="papeis" className="scroll-mt-20 bg-neutral-50 py-20 sm:py-28 dark:bg-neutral-900/40">
      <Container>
        <SectionHeading
          eyebrow="Papéis"
          title="Cada pessoa com a permissão certa"
          description="Os papéis valem por board: você pode ser owner de um e member de outro."
        />
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {ROLES.map((role) => (
            <article
              key={role.name}
              className={`relative rounded-2xl border bg-white p-6 shadow-xs dark:bg-neutral-900 ${
                role.highlight
                  ? 'border-indigo-300 ring-4 ring-indigo-500/10 dark:border-indigo-700'
                  : 'border-neutral-200 dark:border-neutral-800'
              }`}
            >
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-white">{role.name}</h3>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{role.tagline}</p>
              <ul className="mt-6 space-y-3">
                {role.abilities.map((ability) => (
                  <li key={ability} className="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                    {ability}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ----------------------------------------------------------- Como funciona */

const STEPS = [
  { title: 'Crie sua conta', text: 'Leva menos de um minuto, só com nome, email e senha.' },
  { title: 'Monte o board', text: 'Crie as colunas e adicione as tarefas, com prioridade e data de entrega.' },
  { title: 'Convide o time', text: 'Adicione pessoas pelo email, defina o papel de cada uma e comece a colaborar.' },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-20 py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Como funciona"
          title="Do zero ao primeiro card em três passos"
          description="Sem configuração demorada e sem curva de aprendizado."
        />
        <ol className="mt-14 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative text-center md:text-left">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-lg font-semibold text-white shadow-md shadow-indigo-500/25 md:mx-0">
                {index + 1}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-neutral-900 dark:text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------ Chamada final */

export function FinalCta() {
  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-28">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-700 px-6 py-16 text-center text-white shadow-xl shadow-indigo-500/20 sm:px-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-violet-400/25 blur-3xl" />
        </div>
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Pronto para tirar o trabalho do papel?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
            Crie sua conta, monte o primeiro board e traga o time para dentro.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className={buttonStyles({
                size: 'lg',
                className: 'bg-white text-indigo-700 hover:bg-indigo-50 active:bg-indigo-100 focus-visible:ring-white/40',
              })}
            >
              Criar conta grátis
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className={buttonStyles({
                variant: 'ghost',
                size: 'lg',
                className: 'text-white hover:bg-white/10 dark:text-white dark:hover:bg-white/10',
              })}
            >
              Já tenho conta
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800">
      <Container className="flex flex-col items-center justify-between gap-4 py-8 text-sm text-neutral-500 sm:flex-row dark:text-neutral-400">
        <Link href="/" className="text-neutral-900 dark:text-white" aria-label="Cowork, página inicial">
          <Logo />
        </Link>
        <p>Projeto de portfólio · NestJS, Next.js e PostgreSQL</p>
        <nav aria-label="Conta" className="flex items-center gap-4">
          <Link href="/login" className="hover:text-neutral-900 dark:hover:text-white">
            Entrar
          </Link>
          <Link href="/register" className="hover:text-neutral-900 dark:hover:text-white">
            Criar conta
          </Link>
        </nav>
      </Container>
    </footer>
  );
}