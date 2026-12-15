// components/own/boards/board-settings-form.tsx
'use client';

import { useState, type FormEvent } from 'react';
import type { Board } from '@cowork/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { getErrorMessage, getFieldErrors } from '@/lib/client';
import { permissions } from '@/lib/permissions';
import { useUpdateBoard, type BoardPatch } from '@/lib/queries/boards';

export function BoardSettingsForm({ board }: { board: Board }) {
  const canEdit = permissions(board.role).canEditBoard;
  const update = useUpdateBoard(board.id);
  const toast = useToast();

  const [name, setName] = useState(board.name);
  const [description, setDescription] = useState(board.description ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const dirty = name.trim() !== board.name || description.trim() !== (board.description ?? '');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextName = name.trim();
    if (!nextName) {
      setErrors({ name: 'Informe o nome do board.' });
      return;
    }
    setErrors({});

    // Só envia o que mudou. Descrição vazia vira null (limpa o campo).
    const patch: BoardPatch = {};
    if (nextName !== board.name) patch.name = nextName;
    const nextDescription = description.trim();
    if (nextDescription !== (board.description ?? '')) {
      patch.description = nextDescription === '' ? null : nextDescription;
    }

    update.mutate(patch, {
      onSuccess: () => toast.success('Alterações salvas.'),
      onError: (error) => {
        const fieldErrors = getFieldErrors(error);
        if (Object.keys(fieldErrors).length > 0) setErrors(fieldErrors);
        else setFormError(getErrorMessage(error));
      },
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && <Alert tone="error">{formError}</Alert>}
      {!canEdit && <Alert tone="info">Só o owner pode editar os dados do board.</Alert>}

      <Field label="Nome" error={errors.name}>
        {(field) => (
          <Input
            {...field}
            maxLength={120}
            disabled={!canEdit}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        )}
      </Field>

      <Field label="Descrição" error={errors.description}>
        {(field) => (
          <Textarea
            {...field}
            maxLength={500}
            disabled={!canEdit}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        )}
      </Field>

      {canEdit && (
        <div className="flex justify-end">
          <Button type="submit" loading={update.isPending} disabled={!dirty}>
            Salvar alterações
          </Button>
        </div>
      )}
    </form>
  );
}