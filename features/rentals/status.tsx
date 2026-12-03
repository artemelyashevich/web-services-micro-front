import { Badge } from '@/components/ui/badge';
import type { Rental } from '@/lib/api';

const statuses: Record<Rental['status'], string> = {
  RESERVED: 'Ожидает оплаты', PAYMENT_PENDING: 'Оплата обрабатывается', PAID: 'Оплачено', CANCELLED: 'Отменено',
};

export function Status({ rental }: { rental: Rental }) {
  return <Badge className={'status-' + rental.status}>{statuses[rental.status]}</Badge>;
}
