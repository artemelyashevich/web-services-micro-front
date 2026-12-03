import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/utils';

export function Field({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field" className={cn('field', className)} {...props} />;
}

export function FieldLabel(props: ComponentProps<'label'>) {
  return <label data-slot="field-label" {...props} />;
}

export function FieldGroup({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="field-group" className={cn('stack', className)} {...props} />;
}
