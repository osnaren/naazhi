import { pick, type Locale } from '@naazhi/i18n';
import { Container, OrnamentRule } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { liveTools } from '@/registry/tools';
import { Logo } from '../shared/logo';

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-32 border-t border-line bg-bg/60 backdrop-blur-xl">
      <Container size="wide" className="grid gap-12 py-16 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Logo name={brand('name')} />
          <p className="max-w-md text-sm leading-relaxed text-ink-soft">{brand('meaning')}</p>
          <p className="max-w-md text-xs leading-relaxed text-muted">{t('note')}</p>
        </div>
        <nav aria-label={t('explore')}>
          <h2 className="mb-4 text-xs tracking-[0.24em] text-gold uppercase">{t('explore')}</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {liveTools().map((tool) => (
              <li key={tool.id}>
                <Link href={tool.href!} className="text-ink-soft transition-colors hover:text-gold">
                  {pick(tool.title, locale)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/roadmap" className="text-ink-soft transition-colors hover:text-gold">
                {nav('roadmap')}
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
      <Container size="wide">
        <OrnamentRule />
        <div className="flex flex-col gap-2 py-8 text-xs text-muted sm:flex-row sm:justify-between">
          <span>
            © {year} {brand('name')}. {t('rights')}
          </span>
          <span>{t('made')}</span>
        </div>
      </Container>
    </footer>
  );
}
