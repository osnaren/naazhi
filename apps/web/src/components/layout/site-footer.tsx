import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { liveTools } from '@/registry/tools';
import { LogoMark } from '../shared/logo';

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const year = new Date().getFullYear();
  const label =
    'font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case';

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-line">
      <Container size="wide" className="grid gap-12 pt-16 md:grid-cols-12">
        <div className="space-y-5 md:col-span-6">
          <LogoMark className="size-9" />
          <p className="max-w-md text-ink-soft">{brand('tagline')}</p>
          <p className="max-w-md text-sm leading-relaxed text-muted">{t('note')}</p>
        </div>
        <nav aria-label={t('explore')} className="space-y-4 md:col-span-6">
          <h2 className={label}>{t('explore')}</h2>
          <ul className="grid grid-cols-2 gap-x-6 border-t border-line">
            {[
              ...liveTools().map((tool) => ({ href: tool.href!, label: pick(tool.title, locale) })),
              { href: '/roadmap', label: nav('roadmap') },
            ].map((l) => (
              <li key={l.href} className="border-b border-line">
                <Link
                  href={l.href}
                  className="block py-3 text-ink-soft transition-colors hover:text-ink"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <Container size="wide">
        <p
          aria-hidden
          className="mt-16 font-display text-[clamp(6rem,24vw,22rem)] leading-[0.78] tracking-[-0.04em] text-ink/[0.07] select-none lang-ta:text-[clamp(4rem,16vw,15rem)]"
        >
          {brand('name')}
        </p>
        <div className="flex flex-col gap-2 border-t border-line py-6 text-xs text-muted sm:flex-row sm:justify-between">
          <span>
            © {year} {brand('name')}. {t('rights')}
          </span>
          <span>{t('made')}</span>
        </div>
      </Container>
    </footer>
  );
}
