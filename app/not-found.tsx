import Link from 'next/link';
import { Empty } from '@/shared/ui/feedback';

export default function NotFound() {
  return <Empty title="Страница не найдена" description="Проверьте адрес страницы.">
    <Link className="button secondary" href="/">В каталог</Link>
  </Empty>;
}
