'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { PropertyCard } from './property-card';
import { useCatalog } from './queries';
import { errorMessage } from '@/shared/lib/errors';
import { parsePage } from '@/shared/lib/pagination';
import {
  cents, Empty, Field, LoadError, Loading, Pagination, wordForm,
} from '@/shared/ui';

const sorts = [
  ['NEWEST', 'Сначала новые'], ['PRICE_ASC', 'Сначала дешевле'], ['PRICE_DESC', 'Сначала дороже'],
];

function fieldsFromQuery(query: string) {
  const params = new URLSearchParams(query);
  return {
    q: params.get('q') ?? '', city: params.get('city') ?? '',
    min: params.has('minPriceCents') ? String(Number(params.get('minPriceCents')) / 100) : '',
    max: params.has('maxPriceCents') ? String(Number(params.get('maxPriceCents')) / 100) : '',
  };
}

export function Catalog() {
  const params = useSearchParams();
  const query = params.toString();
  const page = parsePage(params.get('page'));
  const applied = new URLSearchParams();
  for (const key of ['q', 'city', 'minPriceCents', 'maxPriceCents']) {
    const value = params.get(key);
    if (value !== null) applied.set(key, value);
  }
  const appliedFilters = applied.toString();
  const [fields, setFields] = useState(() => fieldsFromQuery(appliedFilters));
  useEffect(() => {
    setFields(fieldsFromQuery(appliedFilters));
  }, [appliedFilters]);
  const activeFilters = ['q', 'city', 'minPriceCents', 'maxPriceCents'].filter((key) => params.has(key));
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const result = useCatalog(query, page);
  const toPage = (index: number) => {
    const search = new URLSearchParams(query);
    search.set('page', String(index));
    return '/?' + search;
  };

  function navigate(query: URLSearchParams) {
    setError('');
    const url = query.size ? '/?' + query : '/';
    const current = params.size ? '/?' + params : '/';
    if (url === current) void result.refetch();
    else window.history.pushState(null, '', url);
  }

  function changeField(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.currentTarget;
    setFields((previous) => ({ ...previous, [name]: value }));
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
      <div className="hero-copy"><span className="eyebrow">Немного ближе к новой поездке</span><h1>Где вам хочется проснуться?</h1><p>Найдите своё место — на одну ночь или на целые выходные.</p></div>
    </section>
    <Button variant="outline" className="mobile-filters" aria-controls="filters" aria-expanded={filtersOpen}
      onClick={() => setFiltersOpen(!filtersOpen)}>Фильтры поиска{activeFilters.length ? ` · ${activeFilters.length}` : ''}</Button>
    <form className={'filters panel' + (filtersOpen ? ' filters-open' : '')} id="filters" onSubmit={filter}>
      <Field name="q" label="Что ищем?" value={fields.q} onChange={changeField} maxLength={160} placeholder="Название или адрес" />
      <Field name="city" label="Куда" value={fields.city} onChange={changeField} maxLength={120} placeholder="Выберите город" />
      <Field name="min" label="Цена от, $" type="number" value={fields.min} onChange={changeField}
        min={0} step="0.01" placeholder="0" />
      <Field name="max" label="Цена до, $" type="number" value={fields.max} onChange={changeField}
        min={0} step="0.01" placeholder="Любая" />
      <Button type="submit"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></svg>Найти</Button>
      {error && <p className="form-message" role="alert">{error}</p>}
    </form>
    <nav className="destinations" aria-label="Направления">
      {['', 'Минск', 'Брест', 'Гродно', 'Витебск'].map((city) => {
        const search = new URLSearchParams(query);
        search.delete('page');
        if (city) search.set('city', city);
        else search.delete('city');
        return <Link key={city} href={search.size ? '/?' + search : '/'}
          prefetch={false} onNavigate={(event) => { event.preventDefault(); navigate(search); }}
          aria-current={(params.get('city') || '') === city ? 'page' : undefined}>{city || 'Все направления'}</Link>;
      })}
    </nav>
    <section className="results" aria-labelledby="results-title" aria-busy={result.isFetching}>
      <div className="section-title"><h2 id="results-title">{params.get('city') ? 'Жильё · ' + params.get('city') : 'Место для вашей следующей поездки'}</h2>
        <label className="sort">Сортировка <select name="sort" form="filters"
          value={params.get('sort') || 'NEWEST'} onChange={(event) => {
            const search = new URLSearchParams(query);
            search.delete('page');
            if (event.target.value === 'NEWEST') search.delete('sort');
            else search.set('sort', event.target.value);
            navigate(search);
          }}>
          {sorts.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select></label></div>
      <div className="results-toolbar">
        <p className="muted" role="status">{result.isFetching ? 'Обновляем предложения…' : result.data
          ? `${result.data.totalElements} ${wordForm(result.data.totalElements, ['объект', 'объекта', 'объектов'])}` : 'Подбираем предложения'}</p>
        {activeFilters.length > 0 && <Link className="text-link" href="/" prefetch={false}
          onNavigate={(event) => { event.preventDefault(); navigate(new URLSearchParams()); }}>Сбросить фильтры · {activeFilters.length}</Link>}
      </div>
      {result.data && result.error && <div className="refresh-error" role="alert">
        <p>{errorMessage(result.error)} Показаны ранее загруженные предложения.</p>
        <Button variant="outline" disabled={result.isFetching} onClick={() => { void result.refetch(); }}>Повторить</Button>
      </div>}
      {!result.data && result.error ? <LoadError error={errorMessage(result.error)} retry={result.refetch} /> : !result.data ? <Loading /> : <>
        {result.data.items.length ? <>
          <div className="card-grid">{result.data.items.map((property) => <PropertyCard property={property} key={property.id} />)}</div>
        </> : <Empty title="Жильё не найдено" description={query
          ? 'Измените параметры поиска или сбросьте фильтры.' : 'Объявления появятся здесь после публикации.'}>
          {query && <Link className="button secondary" href="/" prefetch={false}
            onNavigate={(event) => { event.preventDefault(); navigate(new URLSearchParams()); }}>Сбросить фильтры</Link>}
        </Empty>}
        <Pagination page={page} hasNext={page + 1 < result.data.totalPages} href={toPage}
          onNavigate={(href) => navigate(new URLSearchParams(href.split('?')[1]))} />
      </>}
    </section>
  </>;
}
