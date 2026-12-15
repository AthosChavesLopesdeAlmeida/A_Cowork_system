// apps/web/src/app/(public)/page.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonStyles } from '@/components/ui/button';
import { ArrowRightIcon } from '@/components/ui/icons';
import { HeroMockup } from '@/components/own/landing/hero-mockup';
import { LandingHeader } from '@/components/own/landing/landing-header';
import {
  Features,
  FinalCta,
  HowItWorks,
  LandingFooter,
  Roles,
} from '@/components/own/landing/landing-sections';

export const metadata: Metadata = {
  title: { absolute: 'Cowork | Boards colaborativos em tempo real' },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <LandingHeader />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-40 left-1/2 h-[32rem] w-[52rem] -translate-x-1/2 rounded-full bg-linear-to-b from-indigo-500/20 to-transparent blur-3xl" />
          </div>

          <div className="mx-auto w-full max-w-6xl px-4 pt-16 pb-20 text-center sm:px-6 sm:pt-24 sm:pb-28">
            <p className="motion-safe:animate-fade-up mx-auto inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-sm font-medium text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-300">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
              Boards colaborativos para o seu time
            </p>

            <h1 className="motion-safe:animate-fade-up mx-auto mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-neutral-900 [animation-delay:80ms] sm:text-6xl dark:text-white">
              Organize o trabalho do time,{' '}
              <span className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400">
                em tempo real
              </span>
            </h1>

            <p className="motion-safe:animate-fade-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-neutral-600 [animation-delay:160ms] sm:text-xl dark:text-neutral-400">
              Colunas, cards arrastáveis, comentários e papéis por board. Todo mundo vê o que está acontecendo, na hora.
            </p>

            <div className="motion-safe:animate-fade-up mt-9 flex flex-col items-center justify-center gap-3 [animation-delay:240ms] sm:flex-row">
              <Link href="/register" className={buttonStyles({ size: 'lg' })}>
                Começar agora
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/login" className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
                Já tenho conta
              </Link>
            </div>

            <p className="mt-4 text-sm text-neutral-500 dark:text-neutral-400">
              Sem cartão de crédito. Clique nos cards abaixo para testar.
            </p>

            <div className="motion-safe:animate-fade-up mt-14 [animation-delay:320ms] sm:mt-16">
              <HeroMockup />
            </div>
          </div>
        </section>

        <Features />
        <Roles />
        <HowItWorks />
        <FinalCta />
      </main>

      <LandingFooter />
    </div>
  );
}