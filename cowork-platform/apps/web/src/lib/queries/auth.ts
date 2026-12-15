// apps/web/src/lib/queries/auth.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import type { PublicUser } from '@cowork/shared';
import { api } from '../client';

export const meQueryKey = ['me'] as const;

type UseMeOptions = {
  // true: um 401 não redireciona para /login. Serve às páginas públicas,
  // que só querem saber se já existe uma sessão.
  silent?: boolean;
};

export function useMe({ silent = false }: UseMeOptions = {}) {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: ({ signal }) => api.get<PublicUser>('/me', { skipAuthRedirect: silent, signal }),
    // Páginas públicas: sem sessão (401) ou API fora do ar, mostra o formulário sem esperar retentativas
    ...(silent && { retry: false }),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => api.post<void>('/auth/logout', undefined, { skipAuthRedirect: true }),
    // Com sucesso ou erro (por exemplo, sessão já expirada), o usuário sai da área protegida
    onSettled: () => {
      queryClient.clear(); // não deixa dados de um usuário no cache do próximo
      router.replace('/login');
    },
  });
}