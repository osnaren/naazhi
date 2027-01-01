import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Content-Security-Policy',
    value: "frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",
  },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const config: NextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  // Previews can be opened at another moment of the day with ?at=, production never.
  env: {
    NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV ?? '',
    NEXT_PUBLIC_RELEASE: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) ?? 'dev',
  },
  // Workspace packages ship TypeScript source; Next compiles them with the app.
  transpilePackages: [
    '@naazhi/ai',
    '@naazhi/audio',
    '@naazhi/content',
    '@naazhi/core',
    '@naazhi/design',
    '@naazhi/i18n',
    '@naazhi/kolam',
    '@naazhi/motion',
    '@naazhi/numerology',
    '@naazhi/reporting',
    '@naazhi/three',
    '@naazhi/ui',
  ],
  // Next writes AGENTS.md files in dev unless told not to; the repo keeps its own docs.
  agentRules: false,
  experimental: {
    optimizePackageImports: ['@react-three/drei', 'gsap'],
    agentUpgrade: false,
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // A picture keeps its name when it is painted again, so it is kept for a month and then asked for.
      {
        source: '/:kind(art|cards|portraits|textures)/:file*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, stale-while-revalidate=31536000',
          },
        ],
      },
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ];
  },
};

export default withNextIntl(config);
