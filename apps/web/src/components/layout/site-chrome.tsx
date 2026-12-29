'use client';

import type { ReactNode } from 'react';
import { usePathname } from '@/i18n/navigation';

/** Screens made of paper. They bring their own controls, so the granite header stays away. */
export const isPaper = (pathname: string) => pathname === '/';

/** Shows its children on every page except the paper ones. */
export function OffPaper({ children }: { children: ReactNode }) {
  return isPaper(usePathname()) ? null : children;
}
