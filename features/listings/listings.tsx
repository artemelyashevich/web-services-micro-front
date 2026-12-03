'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthenticatedSession } from '@/features/auth/require-session';
import type { Property } from '@/lib/api';
import { useProperty } from '@/features/catalog/queries';
import { errorMessage } from '@/shared/lib/errors';
import { useHideListing, useListings, useSaveListing } from './queries';
import { cents, Empty, Field, Form, Heading, LoadError, Loading, money, propertyPath, TextArea } from '@/shared/ui';

export function Listings() {
  const { profile: { id: ownerId } } = useAuthenticatedSession();
  const { data: items, error, refetch } = useListings(ownerId);
  return <>
    <Heading title="Мои объявления"><Link className="button" href="/listings/new">Добавить объект</Link></Heading>
    {!items && error ? <LoadError error={errorMessage(error)} retry={refetch} /> : !items ? <Loading /> : items.length ? <div className="rows">
      {items.map((property) => <ListingRow key={property.id} property={property} />)}
    </div> : <Empty title="У вас пока нет объявлений" description="Добавьте объект, чтобы он появился в каталоге." />}
  </>;
}

function ListingRow({ property }: { property: Property }) {
  const { profile, token } = useAuthenticatedSession();
  const hide = useHideListing(profile.id, token);
  return <article className="panel row">
    <div><h2><Link href={propertyPath(property.id)}>{property.title}</Link></h2>
      <p>{property.city}, {property.address}</p></div>
    <div className="price">{money(property.dailyPriceCents)} <span>за сутки</span></div>
    <div className="row-actions">
      <Link className="button secondary" href={'/listings/' + encodeURIComponent(property.id)}>Редактировать</Link>
      <Form label="Скрыть" secondary onSubmit={async () => {
        if (window.confirm('Скрыть объявление из каталога?')) await hide.mutateAsync(property.id);
      }} />
    </div>
  </article>;
}

export function ListingEditor({ id }: { id: string }) {
  return <>
    <Link className="back" href="/listings">Мои объявления</Link>
    <Heading title={id === 'new' ? 'Добавить объект' : 'Редактировать объект'} />
    {id === 'new' ? <ListingForm /> : <ExistingListing id={id} />}
  </>;
}

function ExistingListing({ id }: { id: string }) {
  const { profile } = useAuthenticatedSession();
  const { data, error, refetch } = useProperty(id);
  if (!data && error) return <LoadError error={errorMessage(error)} retry={refetch} />;
  if (!data) return <Loading />;
  if (data.ownerId !== profile.id) return <Empty title="Редактирование недоступно" description="Изменить объявление может его владелец." />;
  return <ListingForm property={data} />;
}

function ListingForm({ property: data }: { property?: Property }) {
  const { profile, token } = useAuthenticatedSession();
  const save = useSaveListing(profile.id, token, data?.id);
  const router = useRouter();
  return <section className="panel side-panel editor"><Form label="Сохранить" onSubmit={async ({ price, ...details }) => {
    await save.mutateAsync({ ...details, dailyPriceCents: cents(price) });
    router.push('/listings');
  }}>
        <Field label="Название" name="title" defaultValue={data?.title} required maxLength={160} />
        <TextArea label="Описание" name="description" defaultValue={data?.description} required rows={5} maxLength={4000} />
        <Field label="Город" name="city" defaultValue={data?.city} required maxLength={120} />
        <Field label="Адрес" name="address" defaultValue={data?.address} required maxLength={255} />
        <Field label="Цена за сутки, USD" name="price" type="number" defaultValue={data ? data.dailyPriceCents / 100 : ''}
          required min="0.50" max="999999.99" step="0.01" />
  </Form></section>;
}
