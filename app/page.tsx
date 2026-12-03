import { Catalog } from '@/features/catalog/catalog';
import { parsePage, searchParamsToQuery } from '@/shared/lib/pagination';

export default async function CatalogPage({ searchParams }: PageProps<'/'>) {
  const query = searchParamsToQuery(await searchParams);
  return <Catalog key={query.toString()} page={parsePage(query.get('page'))} query={query.toString()} />;
}
