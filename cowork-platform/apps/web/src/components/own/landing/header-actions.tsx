// components/own/landing/header-actions.tsx
'use client';

import Link from 'next/link';
import { ArrowRightIcon } from '@/components/ui/icons';
import { buttonStyles } from '@/components/ui/button';
import { useMe } from '@/lib/queries/auth';

// Mostra "Meus boards" para quem já está logado. Enquanto o /me carrega
// (ou sem sessão), mostra Entrar e Criar conta, o que evita um salto no layout.
export function HeaderActions() {
  const { data: user } = useMe({ silent: true });

  if (user) {
    return (
      <Link href="/boards" className={buttonStyles({ size: 'sm' })}>
        Meus boards
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    );
  }

  return (
    <>
      <Link href="/login" className={buttonStyles({ variant: 'ghost', size: 'sm' })}>
        Entrar
      </Link>
      <Link href="/register" className={buttonStyles({ size: 'sm' })}>
        Criar conta
      </Link>
    </>
  );
}