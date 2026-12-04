import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SessionProvider } from '@/features/auth/session';
import { Header } from './_components/header';
import { DataProvider } from '@/shared/query/provider';
import './style.css';

export const metadata: Metadata = {
  title: 'Ключи — посуточная аренда',
  description: 'Каталог жилья для посуточной аренды.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="ru"><body>
    <a className="skip-link" href="#main">Перейти к содержимому</a>
    <DataProvider><SessionProvider><Header /><main className="container" id="main" tabIndex={-1}>{children}</main></SessionProvider></DataProvider>
    <footer className="footer">
    <div className="container"><strong>Ключи</strong><span>Посуточная аренда жилья</span></div>
  </footer></body></html>;
}
