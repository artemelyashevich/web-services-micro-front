import { Suspense } from 'react';
import { Catalog } from '@/features/catalog/catalog';
import { Loading } from '@/shared/ui';

export default function CatalogPage() {
  return <Suspense fallback={<Loading />}><Catalog /></Suspense>;
}
