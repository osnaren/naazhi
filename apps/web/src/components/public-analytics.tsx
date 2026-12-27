'use client';

import { Analytics } from '@vercel/analytics/next';

/** Drop calculator visits, including legacy links before hydration. */
export function PublicAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url, window.location.origin);
        if (url.pathname.split('/').includes('numerology')) return null;
        url.search = '';
        url.hash = '';
        return { ...event, url: url.href };
      }}
    />
  );
}
