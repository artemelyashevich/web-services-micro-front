import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';
import type { Profile } from '@/lib/api';

const profileKey = ['private', 'profile'] as const;

export function useCurrentProfile(token: string | null | undefined) {
  return useQuery({
    queryKey: profileKey,
    queryFn: ({ signal }) => api<Profile>('/users/me', { token, signal }),
    enabled: Boolean(token),
  });
}

export function useAuthentication(register: boolean) {
  return useMutation({
    mutationFn: async (body: { password: string; [field: string]: string }) => {
      if (new TextEncoder().encode(body.password).length > 72) {
        throw new Error('Пароль должен занимать не больше 72 байт. Кириллица занимает несколько байт на символ.');
      }
      try {
        return await api<{ accessToken: string }>('/auth/' + (register ? 'register' : 'login'), { method: 'POST', body });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) throw new Error('Неверная электронная почта или пароль.');
        if (register && error instanceof ApiError && error.status === 409) throw new Error('Аккаунт с такой электронной почтой уже существует.');
        throw error;
      }
    },
  });
}

export function useSaveProfile(token: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, string>) => api<Profile>('/users/me', { method: 'PUT', token, body }),
    onSuccess: async (profile) => {
      if (sessionStorage.getItem('accessToken') !== token) return;
      await client.cancelQueries({ queryKey: profileKey });
      client.setQueryData(profileKey, profile);
    },
  });
}
