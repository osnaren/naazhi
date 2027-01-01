import { RASIS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from '../shared/logo';
import { DesktopNav } from './desktop-nav';
import { LocaleSwitch } from './locale-switch';
import { QuickAsk } from './quick-ask';
import { SettingsPanel } from './settings-panel';
import { SoundToggle } from './sound-toggle';

/** Unified top bar: wordmark, 5-pillar navigation on desktop (>=900px), Ask (⌘K), sound, settings and language. */
export async function SiteHeader({ locale }: { locale: Locale }) {
  const brand = await getTranslations({ locale, namespace: 'brand' });
  return (
    <header className="nz-head absolute inset-x-0 top-0 z-40">
      <Container
        size="wide"
        className="flex min-h-16 items-center justify-between gap-1 min-[22.5rem]:gap-4"
      >
        <Link href="/" className="shrink-0" aria-label={brand('name')}>
          <Logo name={brand('name')} />
        </Link>
        <DesktopNav />
        <div className="-mr-2 flex shrink-0 items-center">
          <QuickAsk />
          <SoundToggle />
          <SettingsPanel rasis={RASIS.map((r) => ({ id: r.id, name: pick(r.name, locale) }))} />
          <LocaleSwitch />
        </div>
      </Container>
    </header>
  );
}
