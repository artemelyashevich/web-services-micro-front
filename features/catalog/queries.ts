import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Property, PropertyPage } from '@/lib/api';
import { propertyPath } from '@/shared/lib/routes';

const PAGE_SIZE = 9;

export const propertyKeys = {
  lists: ['properties', 'list'] as const,
  detail: (id: string) => ['properties', 'detail', id] as const,
};

export function propertyOptions(id: string) {
  return queryOptions({
    queryKey: propertyKeys.detail(id),
    queryFn: ({ signal }) => api<Property>(propertyPath(id), { signal }),
  });
}

export function useProperty(id: string) {
  return useQuery(propertyOptions(id));
}

export function useCatalog(query: string, page: number) {
  const search = new URLSearchParams(query);
  search.set('page', String(page));
  search.set('size', String(PAGE_SIZE));
  search.sort();
  const filters = search.toString();
  return useQuery({
    queryKey: [...propertyKeys.lists, filters],
    queryFn: ({ signal }) => api<PropertyPage>('/properties?' + filters, { signal }),
    placeholderData: keepPreviousData,
  });
}
