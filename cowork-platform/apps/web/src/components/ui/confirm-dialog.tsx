// components/ui/confirm-dialog.tsx
'use client';

import { useState, type ReactNode } from 'react';
import { Alert } from './alert';
import { Button } from './button';
import { Dialog } from './dialog';
import { Field } from './field';
import { Input } from './input';

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  confirmText?: string; // se informado, o usuário precisa digitar esse texto para confirmar
  loading?: boolean;
  error?: string | null;
};

export function ConfirmDialog({ open, onClose, title, ...body }: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title} size="sm">
      <ConfirmBody onClose={onClose} {...body} />
    </Dialog>
  );
}

function ConfirmBody({
  onClose,
  onConfirm,
  description,
  confirmLabel = 'Confirmar',
  tone = 'danger',
  confirmText,
  loading = false,
  error,
}: Omit<ConfirmDialogProps, 'open' | 'title'>) {
  const [typed, setTyped] = useState('');
  const blocked = confirmText !== undefined && typed.trim() !== confirmText;

  return (
    <div className="space-y-4">
      <div className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{description}</div>

      {confirmText !== undefined && (
        <Field label={`Digite "${confirmText}" para confirmar`}>
          {(field) => (
            <Input
              {...field}
              data-autofocus
              autoComplete="off"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
            />
          )}
        </Field>
      )}

      {error && <Alert tone="error">{error}</Alert>}

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading} disabled={blocked}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  );
}