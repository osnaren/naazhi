'use client';

import { gsap, Magnetic, SplitText, useGSAP, useReducedMotion } from '@naazhi/motion';
import { buttonClasses, Container, Eyebrow } from '@naazhi/ui';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRef } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

/**
 * The opening frame: the sky fills the screen, the title rises letter by letter, and the
 * section lets pointer events through so people can touch the planets behind it.
 */
export function Hero() {
  const t = useTranslations('home');
  const locale = useLocale();
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const feedback = useFeedback();

  useGSAP(
    () => {
      if (reduced) return;
      gsap.from('[data-hero-fade]', {
        y: 24,
        opacity: 0,
        duration: 1.4,
        delay: 0.9,
        stagger: 0.12,
      });
      gsap.to('[data-hero-content]', {
        yPercent: -18,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    { scope: ref, dependencies: [reduced] },
  );

  return (
    <section
      ref={ref}
      data-shot="hero"
      className="pointer-events-none relative flex min-h-[100svh] items-end pb-20 sm:items-center sm:pb-0"
    >
      <Container size="wide" data-hero-content className="space-y-8 pt-32">
        <Eyebrow data-hero-fade>{t('eyebrow')}</Eyebrow>
        <h1 className="max-w-5xl font-display text-[clamp(3rem,8.5vw,8rem)] leading-[0.95] font-light tracking-[-0.035em] text-ink lang-ta:text-[clamp(2.3rem,6vw,5.5rem)] lang-ta:leading-[1.2] lang-ta:tracking-normal">
          <SplitText
            text={t('title')}
            by={locale === 'ta' ? 'words' : 'letters'}
            immediate
            delay={0.2}
            lang={locale}
          />
        </h1>
        <p
          data-hero-fade
          className="max-w-xl text-lg leading-relaxed text-pretty text-ink-soft [text-shadow:0_1px_24px_var(--nz-bg)] sm:text-xl"
        >
          {t('lead')}
        </p>
        <div data-hero-fade className="pointer-events-auto flex flex-wrap items-center gap-4">
          <Magnetic>
            <Link
              href="/numerology"
              className={buttonClasses({ size: 'lg' })}
              onClick={() => feedback.play('tap')}
            >
              {t('ctaPrimary')}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Magnetic>
          <Link
            href="/learn"
            className={buttonClasses({ size: 'lg', variant: 'outline' })}
            onClick={() => feedback.play('tap')}
          >
            {t('ctaSecondary')}
          </Link>
        </div>
      </Container>
      <div data-hero-fade className="absolute inset-x-0 bottom-6 hidden justify-center sm:flex">
        <span className="flex flex-col items-center gap-2 text-xs tracking-[0.3em] text-muted uppercase">
          {t('scroll')}
          <ArrowDown className="size-4 animate-float text-gold" aria-hidden />
        </span>
      </div>
    </section>
  );
}
