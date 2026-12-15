// register-form.tsx
'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { registerSchema, type PublicUser, type RegisterInput } from '@cowork/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { api, ApiError, getErrorMessage, getFieldErrors } from '../../lib/client';
import { translateIssues, type FieldMessages } from '@/lib/form';
import { meQueryKey } from '@/lib/queries/auth';
import { cn } from '@/lib/utils';

const MESSAGES: FieldMessages = {
  name: {
    too_small: 'Informe seu nome.',
    too_big: 'O nome pode ter até 120 caracteres.',
  },
  email: {
    invalid_format: 'Informe um email válido.',
    too_big: 'O email é longo demais.',
  },
  password: {
    too_small: 'A senha precisa ter pelo menos 8 caracteres.',
    too_big: 'A senha pode ter até 128 caracteres.',
  },
};

// Indicador só visual: a API exige apenas 8 caracteres
function getStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-zA-Z]/.test(password) && /\d/.test(password)) score++;
  if (password.length >= 12 || /[^a-zA-Z0-9]/.test(password)) score++;
  return score; // 0 a 3
}

const STRENGTH = [
  { label: 'Muito curta', bar: 'bg-red-500' },
  { label: 'Fraca', bar: 'bg-red-500' },
  { label: 'Razoável', bar: 'bg-amber-500' },
  { label: 'Forte', bar: 'bg-emerald-500' },
];

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const score = getStrength(password);
  const { label, bar } = STRENGTH[score];
  const filled = Math.max(score, 1);

  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-1.5 flex-1 rounded-full bg-neutral-200 transition-colors dark:bg-neutral-800',
              segment <= filled && bar,
            )}
          />
        ))}
      </div>
      <span aria-live="polite" className="w-20 text-right text-xs text-neutral-500 dark:text-neutral-400">
        {label}
      </span>
    </div>
  );
}

type FieldName = 'name' | 'email' | 'password';

export function RegisterForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const accountCreated = useRef(false);

  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const signUp = useMutation({
    mutationFn: async (input: RegisterInput) => {
      await api.post<unknown>('/auth/register', input, { skipAuthRedirect: true });
      accountCreated.current = true;
      // A API cria a conta mas não abre a sessão, então entramos em seguida
      return api.post<PublicUser>(
        '/auth/login',
        { email: input.email, password: input.password },
        { skipAuthRedirect: true },
      );
    },
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryKey, user);
      router.replace('/boards');
    },
    onError: (error) => {
      // A conta existe, só o login automático falhou (por exemplo, limite de tentativas)
      if (accountCreated.current) {
        router.replace('/login?registered=1');
        return;
      }
      if (error instanceof ApiError && error.status === 409) {
        setErrors({ email: 'Este email já está cadastrado.' });
        return;
      }
      const fieldErrors = getFieldErrors(error);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
        return;
      }
      setFormError(getErrorMessage(error));
    },
  });

  function setField(name: FieldName, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    accountCreated.current = false;

    const result = registerSchema.safeParse(values);
    if (!result.success) {
      setErrors(translateIssues(result.error.issues, MESSAGES));
      return;
    }

    setErrors({});
    signUp.mutate(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && <Alert tone="error">{formError}</Alert>}

      <Field label="Nome" error={errors.name}>
        {(field) => (
          <Input
            {...field}
            name="name"
            autoComplete="name"
            placeholder="Seu nome"
            autoFocus
            value={values.name}
            onChange={(event) => setField('name', event.target.value)}
          />
        )}
      </Field>

      <Field label="Email" error={errors.email}>
        {(field) => (
          <Input
            {...field}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            placeholder="voce@empresa.com"
            value={values.email}
            onChange={(event) => setField('email', event.target.value)}
          />
        )}
      </Field>

      <div className="space-y-2.5">
        <Field label="Senha" error={errors.password} hint="Use pelo menos 8 caracteres.">
          {(field) => (
            <PasswordInput
              {...field}
              name="password"
              autoComplete="new-password"
              placeholder="Crie uma senha"
              value={values.password}
              onChange={(event) => setField('password', event.target.value)}
            />
          )}
        </Field>
        <PasswordStrength password={values.password} />
      </div>

      <Button type="submit" size="lg" className="w-full" loading={signUp.isPending}>
        {signUp.isPending ? 'Criando conta...' : 'Criar conta'}
      </Button>
    </form>
  );
}