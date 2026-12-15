// app/(protected)/account/page.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/own/avatar';
// import { DeleteAccount } from '@cowork/shared';
import { DeleteAccountDialog } from '@/components/own/account/delete-account-dialog';
import { PageContainer } from '@/components/own/page-container';
import { SettingsCard } from '@/components/own/settings-card';
import { formatDate } from '@/lib/format';
import { useLogout, useMe } from '@/lib/queries/auth';

export default function AccountPage() {
  const { data: user } = useMe();
  const logout = useLogout();
  const [deleting, setDeleting] = useState(false);

  if (!user) return null;

  return (
    <PageContainer size="narrow" className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Minha conta</h1>

      <SettingsCard title="Perfil">
        <div className="flex items-center gap-4">
          <Avatar name={user.name} className="h-14 w-14 text-lg" />
          <div className="min-w-0">
            <p className="truncate text-lg font-medium">{user.name}</p>
            <p className="truncate text-sm text-neutral-600 dark:text-neutral-400">{user.email}</p>
            <p className="mt-1 text-xs text-neutral-500">Conta criada em {formatDate(user.createdAt)}</p>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Sessão" description="Encerra a sessão neste navegador.">
        <Button variant="secondary" onClick={() => logout.mutate()} loading={logout.isPending}>
          Sair da conta
        </Button>
      </SettingsCard>

      <SettingsCard tone="danger" title="Zona de perigo">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-md">
            <p className="font-medium">Excluir minha conta</p>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Se você for owner de algum board, precisa transferir a propriedade ou excluir o board antes.
            </p>
          </div>
          <Button variant="danger" onClick={() => setDeleting(true)}>
            Excluir conta
          </Button>
        </div>
      </SettingsCard>

      <DeleteAccountDialog open={deleting} onClose={() => setDeleting(false)} />
    </PageContainer>
  );
}