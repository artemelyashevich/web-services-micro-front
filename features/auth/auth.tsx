'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthentication } from './queries';
import { useSession } from './session';
import { Field, Form } from '@/shared/ui';

export function Auth({ register, next }: { register: boolean; next: string | null }) {
  const { expired, authenticate } = useSession();
  const router = useRouter();
  const authentication = useAuthentication(register);
  const destination = next && /^\/(?![\/\\])/.test(next) && !/[\\\u0000-\u0020]/.test(next) &&
    !/^\/(login|register)([/?#]|$)/.test(next) ? next : '/';
  const suffix = next ? '?' + new URLSearchParams({ next }) : '';
  return <section className="auth panel">
    <div className="tabs">
      <Link href={'/login' + suffix} aria-current={!register ? 'page' : undefined}>Вход</Link>
      <Link href={'/register' + suffix} aria-current={register ? 'page' : undefined}>Регистрация</Link>
    </div>
    <h1>{register ? 'Создать аккаунт' : 'Войти в Ключи'}</h1>
    {expired && <p className="form-message" role="status">Сессия истекла. Войдите снова.</p>}
    <Form label={register ? 'Зарегистрироваться' : 'Войти'} onSubmit={async (body) => {
      const response = await authentication.mutateAsync({ ...body, password: body.password });
      authenticate(response.accessToken);
      router.replace(destination);
    }}>
      {register && <div className="field-pair">
        <Field label="Имя" name="firstName" required maxLength={100} autoComplete="given-name" />
        <Field label="Фамилия" name="lastName" required maxLength={100} autoComplete="family-name" />
      </div>}
      <Field label="Электронная почта" name="email" type="email" required maxLength={255} autoComplete="email" />
      <Field label="Пароль" name="password" type="password" required minLength={register ? 8 : undefined}
        maxLength={72} autoComplete={register ? 'new-password' : 'current-password'} />
      {register && <label className="field"><span>Роль</span><select name="role">
        <option value="TENANT">Арендатор</option><option value="LANDLORD">Владелец</option>
      </select></label>}
    </Form>
  </section>;
}
