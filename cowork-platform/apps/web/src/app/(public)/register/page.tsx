// apps/web/src/app/(public)/register/page.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthShell } from '@/components/own/auth-shell';
import { RegisterForm } from '@/components/own/register-form';

export const metadata: Metadata = { title: 'Criar conta | Cowork' };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Crie sua conta"
      subtitle="Leva menos de um minuto para começar."
      footer={
        <>
          Já tem conta?{' '}
          <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
            Entrar
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}