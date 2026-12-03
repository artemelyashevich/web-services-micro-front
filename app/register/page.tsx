import { Auth } from '@/features/auth/auth';

export default async function RegisterPage({ searchParams }: PageProps<'/register'>) {
  const { next } = await searchParams;
  return <Auth register next={typeof next === 'string' ? next : null} />;
}
