import { GRAHAS, LESSONS } from '@naazhi/content';
import { ROOT_NUMBERS } from '@naazhi/core';
import { LOCALES } from '@naazhi/i18n';
import type { MetadataRoute } from 'next';
import { localizedUrl } from '@/lib/seo/metadata';
import { liveTools } from '@/registry/tools';

/** Every page in every language, each listing its translations for hreflang. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths: { path: string; priority: number; changeFrequency: 'weekly' | 'monthly' }[] = [
    { path: '/', priority: 1, changeFrequency: 'weekly' },
    ...liveTools().map((t) => ({
      path: t.href!,
      priority: 0.9,
      changeFrequency: 'weekly' as const,
    })),
    { path: '/roadmap', priority: 0.5, changeFrequency: 'monthly' },
    ...ROOT_NUMBERS.map((n) => ({
      path: `/numbers/${n}`,
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    })),
    ...GRAHAS.map((g) => ({
      path: `/grahas/${g.id}`,
      priority: 0.8,
      changeFrequency: 'monthly' as const,
    })),
    ...LESSONS.map((l) => ({
      path: `/learn/${l.slug}`,
      priority: 0.8,
      changeFrequency: 'monthly' as const,
    })),
  ];
  const lastModified = new Date();

  return paths.flatMap(({ path, priority, changeFrequency }) =>
    LOCALES.map((locale) => ({
      url: localizedUrl(locale, path),
      lastModified,
      changeFrequency,
      priority,
      alternates: {
        languages: Object.fromEntries(
          LOCALES.map((l) => [l === 'ta' ? 'ta-IN' : 'en-IN', localizedUrl(l, path)]),
        ),
      },
    })),
  );
}
