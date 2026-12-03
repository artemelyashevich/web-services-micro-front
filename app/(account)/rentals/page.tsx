import { Rentals } from '@/features/rentals/rentals';
import { parsePage } from '@/shared/lib/pagination';

export default async function RentalsPage({ searchParams }: PageProps<'/rentals'>) {
  const { page: value } = await searchParams;
  const page = parsePage(typeof value === 'string' ? value : null);
  return <Rentals key={page} page={page} />;
}
