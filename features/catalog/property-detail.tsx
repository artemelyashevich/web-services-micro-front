'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useSession } from '@/features/auth/session';
import { useBooking } from '@/features/rentals/queries';
import { ApiError } from '@/lib/api';
import type { Property } from '@/lib/api';
import { errorMessage } from '@/shared/lib/errors';
import {
  Field, Form, Heading, LoadError, Loading, loginPath, money, nights,
  Photo, propertyPath, rentalPath, today, wordForm,
} from '@/shared/ui';
import { useProperty } from './queries';

export function PropertyDetail({ id }: { id: string }) {
  const { data: property, error, refetch } = useProperty(id);
  if (error && (!property || (error instanceof ApiError && error.status === 404))) {
    return <LoadError error={errorMessage(error)} retry={refetch} />;
  }
  if (!property) return <Loading />;
  return <>
    <Link className="back" href="/">Каталог</Link>
    <Heading title={property.title} description={property.city + ', ' + property.address} />
    <div className="detail-grid">
      <article><figure className="photo detail-photo"><Photo id={id} width={1200} /><figcaption>Фото для примера</figcaption></figure>
        <h2>О жилье</h2><p className="description">{property.description}</p></article>
      <BookingPanel property={property} />
    </div>
  </>;
}

function BookingPanel({ property }: { property: Property }) {
  const { profile, token } = useSession();
  const { id } = property;
  const owned = profile?.id === property.ownerId;
  const router = useRouter();
  const booking = useBooking(profile?.id, token);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const stay = nights(start, end);
  return <aside className="panel side-panel"><div className="price large-price">{money(property.dailyPriceCents)} <span>за сутки</span></div>
        {owned ? <Link className="button secondary" href={'/listings/' + encodeURIComponent(id)}>Редактировать</Link> :
          !profile ? <Link className="button" href={loginPath(propertyPath(id))}>Войти для бронирования</Link> :
          <Form label="Забронировать" onSubmit={async ({ startDate, endDate }) => {
            if (startDate < today()) throw new Error('Дата заезда уже прошла. Выберите другую дату.');
            if (!(stay >= 1 && stay <= 365)) throw new Error('Выберите период от 1 до 365 ночей.');
            try {
              const rental = await booking.mutateAsync({ startDate, endDate, propertyId: id });
              router.push(rentalPath(rental.id));
            } catch (error) {
              if (error instanceof ApiError && error.status === 409) throw new Error('На эти даты объект уже забронирован.');
              throw error;
            }
          }}>
            <div className="field-pair">
              <Field label="Заезд" name="startDate" type="date" min={today()} required value={start} onChange={(event) => setStart(event.target.value)} />
              <Field label="Выезд" name="endDate" type="date" min={start || today()} required value={end} onChange={(event) => setEnd(event.target.value)} />
            </div>
            <p className="field-hint">От 1 до 365 ночей. Даты и доступность проверяются по UTC. Оплата — после бронирования.</p>
            {stay > 0 && stay <= 365 && <div className="calculation" aria-live="polite">
              <span>{money(property.dailyPriceCents)} × {stay} {wordForm(stay, ['ночь', 'ночи', 'ночей'])}</span>
              <strong>{money(property.dailyPriceCents * stay)}</strong>
            </div>}
          </Form>}
  </aside>;
}
