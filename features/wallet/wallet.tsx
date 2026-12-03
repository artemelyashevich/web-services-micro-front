'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthenticatedSession } from '@/features/auth/require-session';
import { useBalance, useTopUp } from './queries';
import { errorMessage } from '@/shared/lib/errors';
import { cents, Field, Form, Heading, LoadError, Loading, money } from '@/shared/ui';

export function Wallet() {
  const { profile, token } = useAuthenticatedSession();
  const { data, error, refetch } = useBalance(profile.id, token);
  const topUp = useTopUp(profile.id, token);
  const [amount, setAmount] = useState('');
  if (!data && error) return <LoadError error={errorMessage(error)} retry={refetch} />;
  if (!data) return <Loading />;
  return <><Heading title="Кошелёк" /><div className="detail-grid wallet-grid">
    <section className="balance-card"><h2>Доступный баланс</h2>
      <strong>{money(data.balanceCents)}</strong><span>USD</span></section>
    <Card className="side-panel">
      <CardHeader><CardTitle>Пополнить баланс</CardTitle><CardDescription>Тестовое пополнение</CardDescription></CardHeader>
      <CardContent>
      <Form label="Пополнить баланс" onSubmit={async ({ amount }) => {
        const amountCents = cents(amount);
        await topUp.mutateAsync(amountCents);
        setAmount('');
        return 'Баланс пополнен на ' + money(amountCents) + '.';
      }}>
        <Field label="Сумма, USD" name="amount" type="number" placeholder="50.00" required min="0.01"
          max="1000000" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} />
      </Form>
      </CardContent>
    </Card>
  </div></>;
}
