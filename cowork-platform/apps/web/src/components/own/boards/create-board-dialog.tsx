// components/own/boards/create-board-dialog.tsx
'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getErrorMessage, getFieldErrors } from '@/lib/client';
import { useCreateBoard } from '@/lib/queries/boards';

export function CreateBoardDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Novo board"
      description="Você vira o owner e pode convidar o time depois."
    >
      <CreateBoardForm onClose={onClose} />
    </Dialog>
  );
}

function CreateBoardForm({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const create = useCreateBoard();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrors({ name: 'Informe o nome do board.' });
      return;
    }
    setErrors({});

    const trimmedDescription = description.trim();
    create.mutate(
      { name: trimmedName, ...(trimmedDescription && { description: trimmedDescription }) },
      {
        onSuccess: (board) => {
          onClose();
          router.push(`/boards/${board.id }`);
        },
        onError: (error) => {
          const fieldErrors = getFieldErrors(error);
          if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
          else setFormError(getErrorMessage(error));
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && <Alert tone="error">{formError}</Alert>}

      <Field label="Nome" error={errors.name}>
        {(field) => (
          <Input
            {...field}
            data-autofocus
            maxLength={120}
            placeholder="Ex.: Lançamento v1"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </Field>

      <Field label="Descrição (opcional)" error={errors.description}>
        {(field) => (
          <Textarea
            {...field}
            maxLength={500}
            placeholder="Sobre o que é este board?"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        )}
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={onClose} disabled={create.isPending}>
          Cancelar
        </Button>
        <Button type="submit" loading={create.isPending}>
          Criar board
        </Button>
      </div>
    </form>
  );
}