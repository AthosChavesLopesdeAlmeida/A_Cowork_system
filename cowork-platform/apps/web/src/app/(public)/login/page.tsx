// apps/web/src/app/(public)/login/page.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthShell } from '@/components/own/auth-shell';
import { LoginForm } from '@/components/own/login-form';

export const metadata: Metadata = { title: 'Entrar | Cowork' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;

  return (
    <AuthShell
      title="Bem-vindo de volta"
      subtitle="Entre para acessar seus boards."
      footer={
        <>
          Ainda não tem conta?{' '}
          <Link href="/register" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
            Criar conta
          </Link>
        </>
      }
    >
      <LoginForm notice={registered ? 'Conta criada! Entre com seu email e senha.' : undefined} />
    </AuthShell>
  );
}