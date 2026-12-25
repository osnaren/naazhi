import type { Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Card, Container, Eyebrow, Heading } from '@naazhi/ui';
import { BookOpen, Calculator, Compass, Sunrise } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

const PILLARS = [
  { key: 'explore', Icon: Compass },
  { key: 'learn', Icon: BookOpen },
  { key: 'calculate', Icon: Calculator },
  { key: 'today', Icon: Sunrise },
] as const;

export async function Pillars({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home.pillars' });
  return (
    <section data-shot="wide" className="relative py-32">
      <Container size="wide" className="space-y-14">
        <div className="max-w-3xl space-y-5">
          <Eyebrow>{t('eyebrow')}</Eyebrow>
          <Heading size="xl">{t('title')}</Heading>
        </div>
        <Reveal stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ key, Icon }, i) => (
            <Card key={key} interactive className="flex min-h-64 flex-col justify-between">
              <span className="flex items-center justify-between">
                <Icon className="size-7 text-gold" strokeWidth={1.3} aria-hidden />
                <span className="font-display text-sm text-muted tabular-nums">0{i + 1}</span>
              </span>
              <span className="space-y-2">
                <span className="block font-display text-3xl text-ink">{t(`${key}.title`)}</span>
                <span className="block text-sm leading-relaxed text-ink-soft">
                  {t(`${key}.body`)}
                </span>
              </span>
            </Card>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
