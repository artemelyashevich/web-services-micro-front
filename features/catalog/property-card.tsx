import Link from 'next/link';
import type { Property } from '@/lib/api';
import { money } from '@/shared/lib/format';
import { propertyPath } from '@/shared/lib/routes';
import { Photo } from '@/shared/ui/media';

export function PropertyCard({ property }: { property: Property }) {
  return <Link className="property-card" href={propertyPath(property.id)}>
    <div className="photo"><Photo id={property.id} width={640} /><span className="photo-label">Фото для примера</span></div>
    <div className="property-body"><h3>{property.title}</h3><p>{property.city}, {property.address}</p>
      <div className="price">{money(property.dailyPriceCents)} <span>за сутки</span></div>
    </div>
  </Link>;
}
