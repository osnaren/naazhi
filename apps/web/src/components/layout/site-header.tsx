import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { navTools } from '@/registry/tools';
import { Logo } from '../shared/logo';
import { HeaderShell } from './header-shell';
import { LocaleSwitch } from './locale-switch';
import { MobileMenu } from './mobile-menu';
import { NavLink } from './nav-link';
import { SettingsPanel } from './settings-panel';
import { SoundToggle } from './sound-toggle';

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'nav' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  const links = [
    ...navTools().map((tool) => ({ href: tool.href!, label: pick(tool.title, locale) })),
    { href: '/roadmap', label: t('roadmap') },
  ];

  return (
    <HeaderShell>
      <Container size="wide" className="flex h-16 items-center justify-between gap-6 sm:h-18">
        <Link href="/" className="shrink-0 rounded-full" aria-label={brand('name')}>
          <Logo name={brand('name')} />
        </Link>
        <nav aria-label={t('primary')} className="hidden lg:block">
          <ul className="flex items-center">
            {links.map((l) => (
              <li key={l.href}>
                <NavLink href={l.href}>{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1.5">
          <LocaleSwitch className="hidden sm:inline-flex" />
          <SoundToggle />
          <SettingsPanel />
          <MobileMenu links={links} />
        </div>
      </Container>
    </HeaderShell>
  );
}
