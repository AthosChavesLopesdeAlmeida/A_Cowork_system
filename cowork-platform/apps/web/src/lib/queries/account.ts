// lib/queries/account.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api } from '../client';

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: (password: string) => api.delete('/me', { password }),
    onSuccess: () => {
      queryClient.clear();
      router.replace('/');
    },
  });
}