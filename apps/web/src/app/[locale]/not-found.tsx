import { buttonClasses, Container, DateKolam } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export default async function NotFound() {
  const t = await getTranslations('notFound');
  return (
    <Container size="wide" className="grid min-h-[86svh] content-center gap-6 pt-24 pb-20">
      {/* What is left on a pad once a sheet is gone: a torn edge under the binding. */}
      <div aria-hidden className="nz-torn">
        <DateKolam date="404" />
      </div>
      <h1 className="max-w-[16ch] font-display text-[clamp(2.4rem,9vw,5rem)] leading-[1.06] text-balance text-ink lang-ta:max-w-[22ch] lang-ta:text-[clamp(2rem,7vw,3.8rem)] lang-ta:leading-[1.2]">
        {t('title')}
      </h1>
      <p className="max-w-xl text-[1.15rem] leading-relaxed text-ink">{t('body')}</p>
      <Link href="/" className={buttonClasses({ size: 'lg', className: 'justify-self-start' })}>
        {t('home')}
      </Link>
    </Container>
  );
}
