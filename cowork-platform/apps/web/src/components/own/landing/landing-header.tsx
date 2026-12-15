// components/own/landing/landing-header.tsx
import Link from 'next/link';
import { Logo } from '@/components/own/logo';
import { HeaderActions } from './header-actions';

const NAV = [
  { href: '#recursos', label: 'Recursos' },
  { href: '#papeis', label: 'Papéis' },
  { href: '#como-funciona', label: 'Como funciona' },
];

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-white/80 backdrop-blur-md dark:border-neutral-800/70 dark:bg-neutral-950/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="Cowork, página inicial">
          <Logo />
        </Link>

        <nav aria-label="Seções" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-neutral-600 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <HeaderActions />
        </div>
      </div>
    </header>
  );
}