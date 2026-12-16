// components/own/page-container.tsx
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const WIDTHS = {
  default: 'max-w-6xl',
  narrow: 'max-w-3xl',
  wide: 'max-w-[96rem]',
  full: 'max-w-none',
} as const;

export function PageContainer({
  size = 'default',
  className,
  children,
}: {
  size?: keyof typeof WIDTHS;
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn('mx-auto w-full px-4 py-8 sm:px-6', WIDTHS[size], className)}>{children}</div>;
}