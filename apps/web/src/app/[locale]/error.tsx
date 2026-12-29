'use client';

import { Button, Container, DateKolam } from '@naazhi/ui';
import { useTranslations } from 'next-intl';

export default function PageError({ retry }: { retry?: () => void; reset?: () => void }) {
  const t = useTranslations('pageError');
  return (
    <Container size="wide" className="grid min-h-[86svh] content-center gap-6 pt-24 pb-20">
      <div aria-hidden className="nz-torn">
        <DateKolam date="error" />
      </div>
      <h1 className="font-display text-[clamp(2.2rem,8vw,4.4rem)] leading-[1.12] text-balance text-ink">
        {t('title')}
      </h1>
      <p className="max-w-xl text-[1.15rem] leading-relaxed text-ink">{t('body')}</p>
      <Button
        size="lg"
        className="justify-self-start"
        onClick={() => (retry ? retry() : window.location.reload())}
      >
        {t('again')}
      </Button>
    </Container>
  );
}
