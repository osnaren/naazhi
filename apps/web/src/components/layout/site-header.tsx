import type { Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Logo } from '../shared/logo';
import { LocaleSwitch } from './locale-switch';
import { SettingsPanel } from './settings-panel';
import { SoundToggle } from './sound-toggle';

/** The name, the language, the sound and the settings. The four places are in the bar below. */
export async function SiteHeader({ locale }: { locale: Locale }) {
  const brand = await getTranslations({ locale, namespace: 'brand' });
  return (
    <header className="nz-head absolute inset-x-0 top-0 z-40">
      <Container size="wide" className="flex min-h-16 items-center justify-between gap-3">
        <Link href="/" className="shrink-0" aria-label={brand('name')}>
          <Logo name={brand('name')} />
        </Link>
        <div className="-mr-2 flex shrink-0 items-center">
          <SoundToggle />
          <SettingsPanel />
          <LocaleSwitch />
        </div>
      </Container>
    </header>
  );
}
