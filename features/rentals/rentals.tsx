'use client';

import Link from 'next/link';
import { useAuthenticatedSession } from '@/features/auth/require-session';
import type { Balance, Property, Rental } from '@/lib/api';
import { useProperty } from '@/features/catalog/queries';
import { useBalance } from '@/features/wallet/queries';
import { rentalsPageSize, useRental, useRentalAction, useRentals } from './queries';
import { Status } from './status';
import { errorMessage } from '@/shared/lib/errors';
import {
  date, Empty, Form, Heading, LoadError, Loading, money, nights,
  Pagination, propertyPath, rentalPath, today,
} from '@/shared/ui';

export function Rentals({ page }: { page: number }) {
  const { profile, token } = useAuthenticatedSession();
  const { rentals: { data, error, refetch }, properties } = useRentals(profile.id, token, page);
  return <>
    <Heading title="Мои аренды" description={profile.role === 'LANDLORD'
      ? 'Бронирования ваших объектов и ваши поездки.' : 'Ваши бронирования и статус оплаты.'} />
    {!data && error ? <LoadError error={errorMessage(error)} retry={refetch} /> : !data ? <Loading /> : <>
      {error && <p className="form-message" role="alert">{errorMessage(error)}</p>}
      {data.length ? <div className="rows">
        {data.map((rental) => <RentalRow key={rental.id} rental={rental} property={properties.get(rental.propertyId)} />)}
      </div> : <Empty title="Здесь пока нет броней" description={page
        ? 'На этой странице больше нет записей.' : 'Ваши бронирования появятся здесь.'}>
        <Link className="button secondary" href="/">Перейти в каталог</Link>
      </Empty>}
      <Pagination page={page} hasNext={data.length === rentalsPageSize} href={(index) => '/rentals?page=' + index} />
    </>}
  </>;
}

function RentalRow({ rental, property }: { rental: Rental; property?: Property }) {
  return <article className="panel row">
    <div><h2>{property?.title || 'Объект ' + rental.propertyId.slice(0, 8)}</h2>
      <p>{date(rental.startDate)} — {date(rental.endDate)}</p></div>
    <div className="row-meta"><strong>{money(rental.totalCents)}</strong><Status rental={rental} /></div>
    <Link className="button secondary" href={rentalPath(rental.id)}>Открыть бронь</Link>
  </article>;
}

export function RentalDetail({ id }: { id: string }) {
  const { profile, token } = useAuthenticatedSession();
  const result = useRental(profile.id, token, id);
  const rental = result.data;
  if (!rental && result.error) return <LoadError error={errorMessage(result.error)} retry={result.refetch} />;
  if (!rental) return <Loading />;
  return <>
    <Link className="back" href="/rentals">Мои аренды</Link>
    <Heading title="Детали брони"><Status rental={rental} /></Heading>
    <div className="detail-grid">
      <RentalSummary rental={rental} />
      <RentalPayment rental={rental} refresh={async () => {
        await result.refetch({ throwOnError: true });
      }} refreshError={result.error ? errorMessage(result.error) : undefined} />
    </div>
  </>;
}

function RentalSummary({ rental }: { rental: Rental }) {
  const { data: property } = useProperty(rental.propertyId);
  return <section className="panel side-panel"><h2>Детали аренды</h2>
    {property ? <><Link className="text-link" href={propertyPath(property.id)}>{property.title}</Link>
      <p className="muted">{property.city}, {property.address}</p></> : <p>Объект {rental.propertyId.slice(0, 8)}</p>}
    <dl><div><dt>Заезд</dt><dd>{date(rental.startDate)}</dd></div>
      <div><dt>Выезд</dt><dd>{date(rental.endDate)}</dd></div>
      <div><dt>Количество ночей</dt><dd>{nights(rental.startDate, rental.endDate)}</dd></div>
      <div><dt>Цена за сутки</dt><dd>{money(rental.dailyPriceCents)}</dd></div></dl>
  </section>;
}

function RentalPayment({ rental, refresh, refreshError }: {
  rental: Rental; refresh: () => Promise<void>; refreshError?: string;
}) {
  const { profile, token } = useAuthenticatedSession();
  const tenant = rental.tenantId === profile.id;
  const { data } = useBalance(profile.id, token, tenant);
  const balance: Balance | undefined = tenant ? data : undefined;
  const action = useRentalAction(profile.id, token, rental.id);
  const reserved = rental.status === 'RESERVED';
  const failed = reserved && rental.paymentStatus === 'FAILED';
  const insufficient = failed && balance && balance.balanceCents < rental.totalCents;
  return <section className="panel side-panel"><h2>Оплата</h2>
    <div className="calculation total"><span>Итого</span><strong>{money(rental.totalCents)}</strong></div>
    {balance && <p className="muted">Доступный баланс · {money(balance.balanceCents)}</p>}
    {rental.status === 'PAYMENT_PENDING' && <>
      <p className="muted payment-progress" role="status">Обычно занимает 3–5 секунд.</p>
      {refreshError && <p className="form-message" role="status">{refreshError}</p>}
      <Form label="Обновить статус" secondary onSubmit={refresh} />
    </>}
    {rental.status === 'PAID' && <p className="success" role="status">Оплата подтверждена.</p>}
    {failed && <p className="form-message" role="status">{insufficient ? 'Недостаточно средств.' : 'Оплата не прошла.'}
      {tenant && <> <Link href="/wallet">Пополнить баланс</Link></>}</p>}
    {reserved && <div className="stack">
      {tenant && rental.startDate >= today() && <Form label={failed ? 'Повторить оплату' : 'Оплатить ' + money(rental.totalCents)}
        disabled={action.isPending} onSubmit={async () => { await action.mutateAsync('payment'); }} />}
      <Form label="Отменить бронь" secondary disabled={action.isPending} onSubmit={async () => {
        if (window.confirm('Отменить это бронирование?')) await action.mutateAsync('cancel');
      }} />
    </div>}
    {reserved && tenant && rental.startDate < today() && <p className="field-hint">Дата заезда уже прошла по UTC. Оплата этой брони недоступна.</p>}
  </section>;
}
