import { RentalDetail } from '@/features/rentals/rentals';

export default async function RentalPage({ params }: PageProps<'/rentals/[id]'>) {
  const { id } = await params;
  return <RentalDetail key={id} id={id} />;
}
