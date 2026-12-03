import { useEffect, useRef } from 'react';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Rental } from '@/lib/api';
import { propertyOptions } from '@/features/catalog/queries';
import { balanceKey } from '@/features/wallet/queries';
import { rentalPath } from '@/shared/lib/routes';

export const rentalsPageSize = 10;
const rentalLists = (userId: string) => ['private', userId, 'rentals', 'list'] as const;
const rentalDetail = (userId: string, id: string) => ['private', userId, 'rentals', 'detail', id] as const;

export function useRentals(userId: string, token: string, page: number) {
  const rentals = useQuery({
    queryKey: [...rentalLists(userId), page],
    queryFn: ({ signal }) => api<Rental[]>(`/rentals?page=${page}&size=${rentalsPageSize}`, { token, signal }),
  });
  const ids = [...new Set(rentals.data?.map(({ propertyId }) => propertyId))];
  const properties = useQueries({ queries: ids.map(propertyOptions) });
  return { rentals, properties: new Map(ids.map((id, index) => [id, properties[index].data])) };
}

export function useRental(userId: string, token: string, id: string) {
  const client = useQueryClient();
  const previous = useRef<Rental['status']>(undefined);
  const query = useQuery({
    queryKey: rentalDetail(userId, id),
    queryFn: ({ signal }) => api<Rental>(rentalPath(id), { token, signal }),
    refetchInterval: ({ state }) => state.data?.status === 'PAYMENT_PENDING' ? (state.error ? 5000 : 2500) : false,
  });
  const status = query.data?.status;
  useEffect(() => {
    if (previous.current === 'PAYMENT_PENDING' && status && status !== 'PAYMENT_PENDING') {
      void client.invalidateQueries({ queryKey: balanceKey(userId) });
      void client.invalidateQueries({ queryKey: rentalLists(userId) });
    }
    previous.current = status;
  }, [client, status, userId]);
  return query;
}

export function useRentalAction(userId: string, token: string, id: string) {
  const client = useQueryClient();
  const key = rentalDetail(userId, id);
  return useMutation({
    mutationFn: (action: 'cancel' | 'payment') =>
      api<Rental>(rentalPath(id) + '/' + action, { method: 'POST', token }),
    onSuccess: async (rental) => {
      if (sessionStorage.getItem('accessToken') !== token) return;
      await client.cancelQueries({ queryKey: key });
      client.setQueryData(key, rental);
      void client.invalidateQueries({ queryKey: rentalLists(userId) });
    },
  });
}

export function useBooking(userId: string | undefined, token: string | null | undefined) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { propertyId: string; startDate: string; endDate: string }) =>
      api<Rental>('/rentals', { method: 'POST', token, body }),
    onSuccess: (rental) => {
      if (!userId || sessionStorage.getItem('accessToken') !== token) return;
      client.setQueryData(rentalDetail(userId, rental.id), rental);
      void client.invalidateQueries({ queryKey: rentalLists(userId) });
    },
  });
}
