'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '@/features/auth/session';
import { Avatar } from '@/shared/ui';

export function Header() {
  const { profile, token } = useSession();
  const screen = usePathname().split('/')[1];
  return <header className="header"><div className="container header-inner">
    <Link className="brand" href="/" aria-label="Ключи — каталог">
      <span className="brand-mark" aria-hidden="true"><span /></span>Ключи
    </Link>
    <nav aria-label="Основная навигация">
      <Link href="/" aria-current={!screen || screen === 'properties' ? 'page' : undefined}>Каталог</Link>
      {profile && <Link href="/rentals" aria-current={screen === 'rentals' ? 'page' : undefined}>Мои аренды</Link>}
      {profile?.role === 'LANDLORD' && <Link href="/listings" aria-current={screen === 'listings' ? 'page' : undefined}>Мои объявления</Link>}
      {profile && <Link href="/wallet" aria-current={screen === 'wallet' ? 'page' : undefined}>Кошелёк</Link>}
    </nav>
    <div className="header-account">{token === undefined || (token && !profile) ? <span className="account-placeholder" role="status">Загрузка профиля…</span> : profile ? <Link className="profile-link" href="/profile" aria-current={screen === 'profile' ? 'page' : undefined}>
      <Avatar profile={profile} /><span>Профиль</span></Link> : <Link className="button secondary" href="/login">Войти</Link>}</div>
  </div></header>;
}

