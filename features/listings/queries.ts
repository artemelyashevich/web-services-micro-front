import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Property, PropertyPage } from '@/lib/api';
import { propertyKeys } from '@/features/catalog/queries';
import { propertyPath } from '@/shared/lib/routes';

const ownedKey = (ownerId: string) => ['private', ownerId, 'listings'] as const;

export function useListings(ownerId: string) {
  return useQuery({
    queryKey: ownedKey(ownerId),
    queryFn: async ({ signal }) => {
      const owned = new Map<string, Property>();
      let page = 0;
      let totalPages: number;
      do {
        const result = await api<PropertyPage>(`/properties?page=${page++}&size=100`, { signal });
        for (const property of result.items) {
          if (property.ownerId === ownerId) owned.set(property.id, property);
        }
        totalPages = result.totalPages;
      } while (page < totalPages);
      return [...owned.values()];
    },
  });
}

export function useSaveListing(ownerId: string, token: string, id?: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { dailyPriceCents: number } & Record<string, string | number>) =>
      api<Property>(id ? propertyPath(id) : '/properties', { method: id ? 'PUT' : 'POST', token, body }),
    onSuccess: async (property) => {
      await client.cancelQueries({ queryKey: propertyKeys.detail(property.id) });
      client.setQueryData(propertyKeys.detail(property.id), property);
      void client.invalidateQueries({ queryKey: ownedKey(ownerId) });
      void client.invalidateQueries({ queryKey: propertyKeys.lists });
    },
  });
}

export function useHideListing(ownerId: string, token: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api<void>(propertyPath(id), { method: 'DELETE', token }),
    onSuccess: async (_, id) => {
      const key = ownedKey(ownerId);
      await client.cancelQueries({ queryKey: key });
      client.setQueryData<Property[]>(key, (items) => items?.filter((item) => item.id !== id));
      await Promise.all([
        client.invalidateQueries({ queryKey: propertyKeys.detail(id) }),
        client.invalidateQueries({ queryKey: propertyKeys.lists }),
        client.invalidateQueries({ queryKey: key }),
      ]);
    },
  });
}
