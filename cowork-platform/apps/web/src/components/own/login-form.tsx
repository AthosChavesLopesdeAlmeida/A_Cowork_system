// login-form.tsx
'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { loginSchema, type LoginInput, type PublicUser } from '@cowork/shared';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { api, ApiError, getErrorMessage, getFieldErrors } from '../../lib/client';
import { translateIssues, type FieldMessages } from '@/lib/form';
import { meQueryKey } from '@/lib/queries/auth';

const MESSAGES: FieldMessages = {
  email: {
    invalid_format: 'Informe um email válido.',
    too_big: 'O email é longo demais.',
  },
  password: {
    too_small: 'Informe sua senha.',
    too_big: 'A senha é longa demais.',
  },
};

type FieldName = 'email' | 'password';

export function LoginForm({ notice }: { notice?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const login = useMutation({
    mutationFn: (input: LoginInput) =>
      // Aqui um 401 significa "credenciais erradas", não "sessão expirada"
      api.post<PublicUser>('/auth/login', input, { skipAuthRedirect: true }),
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryKey, user);
      router.replace('/boards');
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        setFormError('Email ou senha incorretos.');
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

    const result = loginSchema.safeParse(values);
    if (!result.success) {
      setErrors(translateIssues(result.error.issues, MESSAGES));
      return;
    }

    setErrors({});
    login.mutate(result.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {notice && <Alert tone="success">{notice}</Alert>}
      {formError && <Alert tone="error">{formError}</Alert>}

      <Field label="Email" error={errors.email}>
        {(field) => (
          <Input
            {...field}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            placeholder="voce@empresa.com"
            autoFocus
            value={values.email}
            onChange={(event) => setField('email', event.target.value)}
          />
        )}
      </Field>

      <Field label="Senha" error={errors.password}>
        {(field) => (
          <PasswordInput
            {...field}
            name="password"
            autoComplete="current-password"
            placeholder="Sua senha"
            value={values.password}
            onChange={(event) => setField('password', event.target.value)}
          />
        )}
      </Field>

      <Button type="submit" size="lg" className="w-full" loading={login.isPending}>
        {login.isPending ? 'Entrando...' : 'Entrar'}
      </Button>
    </form>
  );
}