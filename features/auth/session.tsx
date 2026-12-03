'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Profile } from '@/lib/api';
import { useCurrentProfile } from './queries';
import { errorMessage } from '@/shared/lib/errors';

type Session = {
  token: string | null | undefined;
  profile?: Profile;
  error?: string;
  expired: boolean;
  retry: () => void;
  authenticate: (token: string) => void;
  logout: () => void;
};

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>();
  const client = useQueryClient();
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    setToken(sessionStorage.getItem('accessToken'));
    function expire() {
      setToken(null);
      client.removeQueries({ queryKey: ['private'] });
      setExpired(true);
    }
    window.addEventListener('session-expired', expire);
    return () => window.removeEventListener('session-expired', expire);
  }, [client]);

  const session = useCurrentProfile(token);

  function authenticate(value: string) {
    sessionStorage.setItem('accessToken', value);
    client.removeQueries({ queryKey: ['private'] });
    setExpired(false);
    setToken(value);
  }

  function logout() {
    sessionStorage.removeItem('accessToken');
    setToken(null);
    client.removeQueries({ queryKey: ['private'] });
    setExpired(false);
  }

  return <SessionContext value={{
    token, profile: token ? session.data : undefined, expired, authenticate, logout,
    error: session.error ? errorMessage(session.error) : undefined, retry: () => { void session.refetch(); },
  }}>{children}</SessionContext>;
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('SessionProvider is required.');
  return session;
}
