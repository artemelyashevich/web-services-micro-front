import Link from 'next/link';
import type { ReactNode } from 'react';
import { buttonVariants } from '@/components/ui/button';

export function Heading({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <div className="page-title"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children}</div>;
}

export function Pagination({ page, hasNext, href }: { page: number; hasNext: boolean; href: (page: number) => string }) {
  if (!page && !hasNext) return null;
  return <nav className="pagination" aria-label="Страницы">
    {page > 0 && <Link className={buttonVariants({ variant: 'outline' })} href={href(page - 1)}>Назад</Link>}
    <span>Страница {page + 1}</span>
    {hasNext && <Link className={buttonVariants({ variant: 'outline' })} href={href(page + 1)}>Далее</Link>}
  </nav>;
}
