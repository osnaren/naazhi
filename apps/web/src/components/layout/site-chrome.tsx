'use client';

import type { ReactNode } from 'react';
import { usePathname } from '@/i18n/navigation';

/** Screens made of paper. They bring their own controls, so the granite header stays away. */
export const isPaper = (pathname: string) => pathname === '/';

/** Shows its children on every page except the paper ones. */
export function OffPaper({ children }: { children: ReactNode }) {
  return isPaper(usePathname()) ? null : children;
}

/** Shows the unified header always on inner pages, and on desktop (>=900px) on the paper home page. */
export function HeaderSlot({ children }: { children: ReactNode }) {
  const paper = isPaper(usePathname());
  return <div className={paper ? 'nz-head-paper-desktop' : undefined}>{children}</div>;
}
