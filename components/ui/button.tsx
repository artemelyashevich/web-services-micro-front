import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/utils';

export const buttonVariants = cva('button', {
  variants: { variant: { default: '', outline: 'secondary' } },
  defaultVariants: { variant: 'default' },
});

export function Button({ className, variant, type = 'button', ...props }:
  ComponentProps<'button'> & VariantProps<typeof buttonVariants>) {
  return <button data-slot="button" type={type} className={cn(buttonVariants({ variant }), className)} {...props} />;
}
