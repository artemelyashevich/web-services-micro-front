import { PropertyDetail } from '@/features/catalog/property-detail';

export default async function PropertyPage({ params }: PageProps<'/properties/[id]'>) {
  const { id } = await params;
  return <PropertyDetail key={id} id={id} />;
}
