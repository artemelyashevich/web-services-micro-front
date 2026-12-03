import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/utils';

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card" className={cn('panel', className)} {...props} />;
}

export function CardHeader(props: ComponentProps<'div'>) {
  return <div data-slot="card-header" {...props} />;
}

export function CardTitle(props: ComponentProps<'h2'>) {
  return <h2 data-slot="card-title" {...props} />;
}

export function CardDescription(props: ComponentProps<'p'>) {
  return <p data-slot="card-description" className="text-muted-foreground" {...props} />;
}

export function CardContent(props: ComponentProps<'div'>) {
  return <div data-slot="card-content" {...props} />;
}
