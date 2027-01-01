'use client';

import { useEffect } from 'react';
import { useRouter } from '@/i18n/navigation';

/** Preserves old hash links (/tools#dasa -> /dasa, /tools#lagnam -> /lagnam) without 404s. */
export function ToolsHashRedirect() {
  const router = useRouter();
  useEffect(() => {
    if (window.location.hash === '#dasa') router.replace('/dasa');
    else if (window.location.hash === '#lagnam') router.replace('/lagnam');
  }, [router]);
  return null;
}
