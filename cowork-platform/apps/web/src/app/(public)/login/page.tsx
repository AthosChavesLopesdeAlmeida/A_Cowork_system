import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { AuthShell } from '@/components/own/auth-shell';
import { LoginForm } from '@/components/own/login-form';
import { RegisteredNotice } from '@/components/own/registered-notice';

export const metadata: Metadata = { title: 'Entrar' };

export default function LoginPage() {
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
      <Suspense fallback={null}>
        <RegisteredNotice />
      </Suspense>
      <LoginForm />
    </AuthShell>
  );
}