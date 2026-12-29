import createMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';
import { routing } from './i18n/routing';

const localize = createMiddleware(routing);

/** Tamil opens first, whatever language the browser asks for. A choice made here is remembered. */
export default function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete('accept-language');
  return localize(new NextRequest(request.nextUrl, { headers }));
}

export const config = {
  // Everything except API routes, Next internals, generated icons and files with an extension.
  matcher: '/((?!api|_next|_vercel|icons|.*\\..*).*)',
};
