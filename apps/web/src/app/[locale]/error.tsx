'use client';

import { Button, Container, DateKolam } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { reloadForNewRelease } from '@/lib/new-release';
import { reportFault } from '@/lib/report-fault';

export default function PageError({ error, retry }: { error: Error; retry?: () => void }) {
  const t = useTranslations('pageError');
  useEffect(() => {
    if (!reloadForNewRelease(error)) reportFault(error);
  }, [error]);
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
