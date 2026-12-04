import { Listings } from '@/features/listings/listings';
import { parsePage } from '@/shared/lib/pagination';

export default async function ListingsPage({ searchParams }: PageProps<'/listings'>) {
  const { page: value } = await searchParams;
  const page = parsePage(typeof value === 'string' ? value : null);
  return <Listings key={page} page={page} />;
}
