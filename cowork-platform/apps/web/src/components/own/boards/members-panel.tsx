// components/own/boards/members-panel.tsx
'use client';

import { useMemo, useState, type FormEvent } from 'react';
import type { Board, BoardRole, Member } from '@cowork/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { TrashIcon } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { ApiError, getErrorMessage, getFieldErrors } from '@/lib/client';
import { permissions } from '@/lib/permissions';
import {
  useAddMember,
  useChangeMemberRole,
  useMembers,
  useRemoveMember,
  useTransferOwnership,
} from '@/lib/queries/members';
import { Avatar } from '../avatar';
import { ErrorState } from '../query-state';
import { RoleBadge } from '../role-badge';

const ORDER: Record<BoardRole, number> = { owner: 0, manager: 1, member: 2 };

function memberErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 404) return 'Nenhum usuário cadastrado com este email.';
    if (error.status === 409) return 'Este usuário já participa do board.';
    if (error.status === 403) return 'Você não tem permissão para esta ação.';
    if (error.status === 400) return Object.values(getFieldErrors(error))[0] ?? 'Dados inválidos.';
  }
  return getErrorMessage(error);
}

function AddMemberForm({ board }: { board: Board }) {
  const isOwner = permissions(board.role).isOwner;
  const add = useAddMember(board.id);
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'manager' | 'member'>('member');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setError('Informe um email válido.');
      return;
    }
    setError(null);

    // Só o owner promove a manager; o manager adiciona apenas members
    add.mutate(
      { email: value, role: isOwner ? role : 'member' },
      {
        onSuccess: () => {
          setEmail('');
          toast.success('Membro adicionado.');
        },
        onError: (err) => setError(memberErrorMessage(err)),
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="email"
          aria-label="Email do usuário"
          placeholder="Email de quem já tem conta"
          invalid={Boolean(error)}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(null);
          }}
          className="sm:flex-1"
        />
        {isOwner && (
          <div className="sm:w-40">
            <Select
              aria-label="Papel"
              value={role}
              onChange={(event) => setRole(event.target.value as 'manager' | 'member')}
              className="h-11"
            >
              <option value="member">Member</option>
              <option value="manager">Manager</option>
            </Select>
          </div>
        )}
        <Button type="submit" size="lg" loading={add.isPending}>
          Adicionar
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  );
}

type PendingAction = { kind: 'remove' | 'transfer'; member: Member };

export function MembersPanel({ board, currentUserId }: { board: Board; currentUserId: string }) {
  const can = permissions(board.role);
  const members = useMembers(board.id);
  const changeRole = useChangeMemberRole(board.id);
  const removeMember = useRemoveMember(board.id);
  const transfer = useTransferOwnership(board.id);
  const toast = useToast();

  const [action, setAction] = useState<PendingAction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const sorted = useMemo(
    () =>
      [...(members.data ?? [])].sort(
        (a, b) => ORDER[a.role] - ORDER[b.role] || a.name.localeCompare(b.name, 'pt-BR'),
      ),
    [members.data],
  );

  // Owner remove qualquer um (menos ele mesmo); manager remove só members
  function canRemove(member: Member) {
    if (member.userId === currentUserId || member.role === 'owner') return false;
    return can.isOwner || (board.role === 'manager' && member.role === 'member');
  }

  function handleRoleChange(member: Member, role: 'manager' | 'member') {
    changeRole.mutate(
      { userId: member.userId, role },
      {
        onSuccess: () => toast.success(`${member.name} agora é ${role}.`),
        onError: (error) => toast.error(memberErrorMessage(error)),
      },
    );
  }

  function handleConfirm() {
    if (!action) return;
    setActionError(null);
    const { kind, member } = action;
    const options = {
      onSuccess: () => {
        setAction(null);
        toast.success(kind === 'remove' ? `${member.name} foi removido.` : `${member.name} agora é o owner.`);
      },
      onError: (error: unknown) => setActionError(memberErrorMessage(error)),
    };
    if (kind === 'remove') removeMember.mutate(member.userId, options);
    else transfer.mutate(member.userId, options);
  }

  const busy = removeMember.isPending || transfer.isPending;

  return (
    <div className="space-y-6">
      <AddMemberForm board={board} />

      {members.isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      ) : members.isError ? (
        <ErrorState error={members.error} onRetry={() => members.refetch()} />
      ) : (
        <ul className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
          {sorted.map((member) => {
            const isMe = member.userId === currentUserId;
            const rolePending = changeRole.isPending && changeRole.variables?.userId === member.userId;
            return (
              <li key={member.userId} className="flex flex-wrap items-center gap-3 p-3.5 sm:flex-nowrap">
                <Avatar name={member.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {member.name}
                    {isMe && <span className="ml-1.5 font-normal text-neutral-500">(você)</span>}
                  </p>
                  <p className="truncate text-sm text-neutral-500 dark:text-neutral-400">{member.email}</p>
                </div>

                <div className="flex items-center gap-2">
                  {can.isOwner && member.role !== 'owner' ? (
                    <div className="w-32">
                      <Select
                        compact
                        aria-label={`Papel de ${member.name}`}
                        value={member.role}
                        disabled={rolePending}
                        onChange={(event) => handleRoleChange(member, event.target.value as 'manager' | 'member')}
                      >
                        <option value="member">Member</option>
                        <option value="manager">Manager</option>
                      </Select>
                    </div>
                  ) : (
                    <RoleBadge role={member.role} />
                  )}

                  {can.isOwner && member.role !== 'owner' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setActionError(null);
                        setAction({ kind: 'transfer', member });
                      }}
                    >
                      Tornar owner
                    </Button>
                  )}

                  {canRemove(member) && (
                    <button
                      type="button"
                      aria-label={`Remover ${member.name}`}
                      onClick={() => {
                        setActionError(null);
                        setAction({ kind: 'remove', member });
                      }}
                      className="grid h-9 w-9 place-items-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/20 dark:hover:bg-red-950/40"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={action !== null}
        onClose={() => setAction(null)}
        onConfirm={handleConfirm}
        loading={busy}
        error={actionError}
        tone={action?.kind === 'remove' ? 'danger' : 'primary'}
        title={action?.kind === 'remove' ? 'Remover membro' : 'Transferir propriedade'}
        confirmLabel={action?.kind === 'remove' ? 'Remover' : 'Transferir'}
        description={
          action?.kind === 'remove' ? (
            <>
              <strong>{action.member.name}</strong> perde o acesso a este board. Os comentários dele continuam nas tarefas.
            </>
          ) : action ? (
            <>
              <strong>{action.member.name}</strong> passa a ser o owner e você vira manager. Só o novo owner poderá
              desfazer isso.
            </>
          ) : null
        }
      />
    </div>
  );
}