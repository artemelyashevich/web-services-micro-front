'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, InputHTMLAttributes, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Field as FormField, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { errorMessage } from '@/shared/lib/errors';

export function Field({ label, ...input }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const autoId = useId();
  const id = input.id || autoId;
  return <FormField data-disabled={input.disabled || undefined} data-invalid={input['aria-invalid'] || undefined}>
    <FieldLabel htmlFor={id}>{label}</FieldLabel><Input {...input} id={id} />
  </FormField>;
}

export function TextArea({ name, label, defaultValue, rows, maxLength, required }: {
  name: string; label: string; defaultValue?: string | null; rows: number; maxLength: number; required?: boolean;
}) {
  const id = useId();
  return <FormField><FieldLabel htmlFor={id}>{label}</FieldLabel>
    <Textarea id={id} name={name} defaultValue={defaultValue ?? ''} rows={rows} maxLength={maxLength} required={required} />
  </FormField>;
}

export type Fields = Record<string, string>;
type Submit = (fields: Fields) => Promise<string | void> | string | void;

export function Form({ onSubmit, label, secondary, children, className, disabled }: {
  onSubmit: Submit; label: string; secondary?: boolean; children?: ReactNode; className?: string; disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const [feedback, setFeedback] = useState<{ text: string; success: boolean }>();
  useEffect(() => {
    if (feedback && !feedback.success) feedbackRef.current?.focus();
  }, [feedback]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || disabled) return;
    submitting.current = true;
    const entries = Array.from(new FormData(event.currentTarget).entries());
    setBusy(true);
    setFeedback(undefined);
    try {
      const result = await onSubmit(Object.fromEntries(entries.map(([name, value]) => [name, String(value)])));
      if (result) setFeedback({ text: result, success: true });
    } catch (error) {
      setFeedback({ text: errorMessage(error), success: false });
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return <form onSubmit={submit} className={className} aria-busy={busy}>
    <FieldGroup>
      <fieldset disabled={busy || disabled} className="form-fields">{children}</fieldset>
      <Button type="submit" variant={secondary ? 'outline' : 'default'} disabled={busy || disabled}>
        {busy && <span className="button-spinner" aria-hidden="true" />}{busy ? 'Выполняется…' : label}
      </Button>
      {feedback && <p ref={feedbackRef} tabIndex={-1} className={feedback.success ? 'form-message success' : 'form-message'}
        role={feedback.success ? 'status' : 'alert'}>{feedback.text}</p>}
    </FieldGroup>
  </form>;
}
