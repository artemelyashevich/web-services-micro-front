'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuthenticatedSession } from '@/features/auth/require-session';
import { useSession } from '@/features/auth/session';
import { useSaveProfile } from '@/features/auth/queries';
import { Avatar, Field, Form, Heading, TextArea } from '@/shared/ui';

const roles = { TENANT: 'Арендатор', LANDLORD: 'Владелец', ADMIN: 'Администратор' };

export function ProfileScreen() {
  const { profile, token } = useAuthenticatedSession();
  const { logout } = useSession();
  const router = useRouter();
  const save = useSaveProfile(token);
  return <><Heading title="Профиль" /><div className="detail-grid profile-grid">
    <section className="panel side-panel profile-summary">
      <Avatar profile={profile} large /><h2>{profile.firstName} {profile.lastName}</h2>
      <p>{profile.email}</p><p className="muted">{roles[profile.role]}</p>
      <Button variant="outline" onClick={() => { logout(); router.replace('/'); }}>Выйти</Button>
    </section>
    <section className="panel side-panel"><h2>Личные данные</h2>
      <Form label="Сохранить" onSubmit={async (body) => {
        await save.mutateAsync(body);
        return 'Профиль обновлён.';
      }}>
        <div className="field-pair">
          <Field label="Имя" name="firstName" defaultValue={profile.firstName} required maxLength={100} autoComplete="given-name" />
          <Field label="Фамилия" name="lastName" defaultValue={profile.lastName} required maxLength={100} autoComplete="family-name" />
        </div>
        <Field label="Телефон" name="phone" type="tel" defaultValue={profile.phone ?? ''} maxLength={20} autoComplete="tel" />
        <Field label="Ссылка на аватар" name="avatarUrl" type="url" defaultValue={profile.avatarUrl ?? ''} maxLength={2048} />
        <TextArea label="О себе" name="bio" defaultValue={profile.bio} rows={4} maxLength={5000} />
      </Form>
    </section>
  </div></>;
}
