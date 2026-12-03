import type { ReactNode } from 'react';
import { RequireLandlord } from '@/features/auth/require-session';

export default function ListingsLayout({ children }: { children: ReactNode }) {
  return <RequireLandlord>{children}</RequireLandlord>;
}
