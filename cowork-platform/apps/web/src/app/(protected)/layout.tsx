// apps/web/src/app/(protected)/layout.tsx
import type { ReactNode } from 'react';
import { AuthGate } from '@/components/own/auth-gate';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return <AuthGate>{children}</AuthGate>;
}