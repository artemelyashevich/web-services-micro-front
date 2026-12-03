import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Balance } from '@/lib/api';

export const balanceKey = (userId: string) => ['private', userId, 'balance'] as const;

export function useBalance(userId: string, token: string, enabled = true) {
  return useQuery({
    queryKey: balanceKey(userId),
    queryFn: ({ signal }) => api<Balance>('/balance', { token, signal }),
    enabled,
  });
}

function createIdempotencyKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

export function useTopUp(userId: string, token: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (amountCents: number) => {
      const storageKey = 'top-up:' + userId + ':' + amountCents;
      const idempotencyKey = sessionStorage.getItem(storageKey) || createIdempotencyKey();
      sessionStorage.setItem(storageKey, idempotencyKey);
      const balance = await api<Balance>('/balance/top-ups', { token, method: 'POST', body: { amountCents }, idempotencyKey });
      sessionStorage.removeItem(storageKey);
      return balance;
    },
    onSuccess: async (balance) => {
      if (sessionStorage.getItem('accessToken') !== token) return;
      const key = balanceKey(userId);
      await client.cancelQueries({ queryKey: key });
      client.setQueryData(key, balance);
      await client.invalidateQueries({ queryKey: key });
    },
  });
}
