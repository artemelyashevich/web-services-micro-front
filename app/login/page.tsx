import { Auth } from '@/features/auth/auth';

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const { next } = await searchParams;
  return <Auth register={false} next={typeof next === 'string' ? next : null} />;
}
