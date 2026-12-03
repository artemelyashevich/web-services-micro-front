'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { PropertyCard } from './property-card';
import { useCatalog } from './queries';
import { errorMessage } from '@/shared/lib/errors';
import {
  cents, Empty, Field, LoadError, Loading, Pagination, Photo, wordForm,
} from '@/shared/ui';

const sorts = [
  ['NEWEST', 'Сначала новые'], ['PRICE_ASC', 'Сначала дешевле'], ['PRICE_DESC', 'Сначала дороже'],
];

export function Catalog({ query, page }: { query: string; page: number }) {
  const router = useRouter();
  const params = new URLSearchParams(query);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const result = useCatalog(query, page);
  const toPage = (index: number) => {
    const search = new URLSearchParams(query);
    search.set('page', String(index));
    return '/?' + search;
  };

  function navigate(query: URLSearchParams) {
    const url = query.size ? '/?' + query : '/';
    const current = params.size ? '/?' + params : '/';
    if (url === current) void result.refetch();
    else router.push(url);
  }

  function filter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const form = new FormData(event.currentTarget);
    const min = String(form.get('min'));
    const max = String(form.get('max'));
    if (min && max && cents(min) > cents(max)) {
      setError('Минимальная цена должна быть меньше максимальной или равна ей.');
      return;
    }
    const search = new URLSearchParams();
    for (const key of ['q', 'city', 'sort']) {
      const value = String(form.get(key)).trim();
      if (value && (key !== 'sort' || value !== 'NEWEST')) search.set(key, value);
    }
    if (min) search.set('minPriceCents', String(cents(min)));
    if (max) search.set('maxPriceCents', String(cents(max)));
    navigate(search);
  }

  return <>
    <section className="hero">
      <div className="hero-copy"><h1>Найти жильё</h1><p>Квартиры и дома для коротких поездок и долгих выходных.</p></div>
      <Photo width={1280} hero />
    </section>
    <Button variant="outline" className="mobile-filters" aria-controls="filters" aria-expanded={filtersOpen}
      onClick={() => setFiltersOpen(!filtersOpen)}>Фильтры поиска</Button>
    <form className={'filters panel' + (filtersOpen ? ' filters-open' : '')} id="filters" onSubmit={filter}>
      <Field name="q" label="Поиск" defaultValue={params.get('q') ?? ''} maxLength={160} placeholder="Название или адрес" />
      <Field name="city" label="Город" defaultValue={params.get('city') ?? ''} maxLength={120} placeholder="Любой город" />
      <Field name="min" label="Цена от, $" type="number" defaultValue={params.has('minPriceCents') ? Number(params.get('minPriceCents')) / 100 : ''}
        min={0} step="0.01" placeholder="0" />
      <Field name="max" label="Цена до, $" type="number" defaultValue={params.has('maxPriceCents') ? Number(params.get('maxPriceCents')) / 100 : ''}
        min={0} step="0.01" placeholder="Любая" />
      <Button type="submit">Найти</Button>
      {error && <p className="form-message" role="alert">{error}</p>}
    </form>
    <section className="results" aria-labelledby="results-title">
      <div className="section-title"><h2 id="results-title">Каталог жилья</h2>
        <label className="sort">Сортировка <select name="sort" form="filters"
          defaultValue={params.get('sort') || 'NEWEST'} onChange={(event) => {
            const search = new URLSearchParams(query);
            search.delete('page');
            if (event.target.value === 'NEWEST') search.delete('sort');
            else search.set('sort', event.target.value);
            navigate(search);
          }}>
          {sorts.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select></label></div>
      {!result.data && result.error ? <LoadError error={errorMessage(result.error)} retry={result.refetch} /> : !result.data ? <Loading /> : <>
        {result.data.items.length ? <>
          <p className="result-count">{result.data.totalElements} {wordForm(result.data.totalElements, ['объект', 'объекта', 'объектов'])}</p>
          <div className="card-grid">{result.data.items.map((property) => <PropertyCard property={property} key={property.id} />)}</div>
        </> : <Empty title="Жильё не найдено" description={query
          ? 'Измените параметры поиска или сбросьте фильтры.' : 'Объявления появятся здесь после публикации.'}>
          {query && <Link className="button secondary" href="/">Сбросить фильтры</Link>}
        </Empty>}
        <Pagination page={page} hasNext={page + 1 < result.data.totalPages} href={toPage} />
      </>}
    </section>
  </>;
}
