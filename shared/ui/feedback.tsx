import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Empty as EmptyRoot, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent } from '@/components/ui/empty';

export function Empty({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <EmptyRoot><EmptyHeader><EmptyTitle>{title}</EmptyTitle><EmptyDescription>{description}</EmptyDescription></EmptyHeader>
    {children && <EmptyContent>{children}</EmptyContent>}</EmptyRoot>;
}

export function Loading() {
  return <div className="loading" role="status"><span>Загрузка…</span><Skeleton aria-hidden="true" /></div>;
}

export function LoadError({ error, retry }: { error: string; retry: () => void }) {
  return <Empty title="Не удалось загрузить данные" description={error}>
    <Button variant="outline" onClick={retry}>Повторить</Button>
  </Empty>;
}
