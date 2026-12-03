'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { createContext, useContext, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Profile } from '@/lib/api';
import { Empty, LoadError, Loading, loginPath } from '@/shared/ui';
import { useSession } from './session';

const AuthenticatedContext = createContext<{ token: string; profile: Profile } | null>(null);

export function RequireSession({ children }: { children: ReactNode }) {
  const { token, profile, error, retry } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const target = loginPath(pathname + (search ? '?' + search : ''));

  useEffect(() => {
    if (token === null) router.replace(target);
  }, [router, target, token]);

  if (token && error && !profile) return <LoadError error={error} retry={retry} />;
  if (!token || !profile) return <Loading />;
  return <AuthenticatedContext value={{ token, profile }}>{children}</AuthenticatedContext>;
}

export function useAuthenticatedSession() {
  const session = useContext(AuthenticatedContext);
  if (!session) throw new Error('RequireSession is required.');
  return session;
}

export function RequireLandlord({ children }: { children: ReactNode }) {
  const { profile } = useAuthenticatedSession();
  if (profile.role === 'LANDLORD') return children;
  return <Empty title="Раздел для владельцев" description="Управление объявлениями доступно владельцам жилья." />;
}
