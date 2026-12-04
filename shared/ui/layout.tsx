import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';

export function Heading({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <div className="page-title"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children}</div>;
}

export function Pagination({ page, hasNext, href, onNavigate }: {
  page: number; hasNext: boolean; href: (page: number) => string; onNavigate?: (href: string) => void;
}) {
  if (!page && !hasNext) return null;
  return <nav className="pagination" aria-label="Страницы">
    {page > 0 && <Link className={buttonVariants({ variant: 'outline' })} href={href(page - 1)} prefetch={onNavigate ? false : undefined} onNavigate={onNavigate ? (event) => {
      event.preventDefault(); onNavigate(href(page - 1));
    } : undefined}>Назад</Link>}
    <span>Страница {page + 1}</span>
    {hasNext && <Link className={buttonVariants({ variant: 'outline' })} href={href(page + 1)} prefetch={onNavigate ? false : undefined} onNavigate={onNavigate ? (event) => {
      event.preventDefault(); onNavigate(href(page + 1));
    } : undefined}>Далее</Link>}
  </nav>;
}
