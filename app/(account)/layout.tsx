import { Suspense } from 'react';
import type { ReactNode } from 'react';
import { RequireSession } from '@/features/auth/require-session';
import { Loading } from '@/shared/ui/feedback';

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<Loading />}><RequireSession>{children}</RequireSession></Suspense>;
}
