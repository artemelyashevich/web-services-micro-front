'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Empty } from '@/shared/ui';

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <Empty title="Не удалось открыть страницу" description="Попробуйте ещё раз или вернитесь к поиску жилья.">
    <Button onClick={retry}>Повторить</Button>
    <Link className="text-link" href="/">Перейти в каталог</Link>
  </Empty>;
}
