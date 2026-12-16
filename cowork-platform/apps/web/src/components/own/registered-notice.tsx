'use client';

import { useSearchParams } from 'next/navigation';
import { Alert } from '@/components/ui/alert';

// Aviso exibido depois de criar a conta, quando o login automático não pôde ser feito
export function RegisteredNotice() {
  const searchParams = useSearchParams();
  if (!searchParams.get('registered')) return null;

  return (
    <Alert tone="success" className="mb-5">
      Conta criada! Entre com seu email e senha.
    </Alert>
  );
}