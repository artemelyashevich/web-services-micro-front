import { ListingEditor } from '@/features/listings/listings';

export default async function ListingPage({ params }: PageProps<'/listings/[id]'>) {
  const { id } = await params;
  return <ListingEditor key={id} id={id} />;
}
