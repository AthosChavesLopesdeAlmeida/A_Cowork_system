// field.tsx
'use client';

import { useId, type ReactNode } from 'react';

export type FieldControlProps = {
  id: string;
  invalid: boolean;
  'aria-describedby'?: string;
};

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
  action?: ReactNode; // ex.: link "Esqueci a senha" ao lado do rótulo
  children: (control: FieldControlProps) => ReactNode;
};

// Rótulo + controle + mensagem, com os atributos de acessibilidade ligados
// Uso: <Field label="Email" error={...}>{(f) => <Input {...f} />}</Field>
export function Field({ label, error, hint, action, children }: FieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const hasMessage = Boolean(error || hint);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
          {label}
        </label>
        {action}
      </div>
      {children({
        id,
        invalid: Boolean(error),
        'aria-describedby': hasMessage ? messageId : undefined,
      })}
      {error ? (
        <p id={messageId} role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-sm text-neutral-500 dark:text-neutral-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}