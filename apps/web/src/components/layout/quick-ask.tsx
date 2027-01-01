'use client';

import {
  buildDailyFactGraph,
  resolveBestProvider,
  routeCalendarQuery,
  type ExplainResponse,
  type RoutedQuery,
} from '@naazhi/ai';
import { getNakshatra } from '@naazhi/content';
import {
  CALENDAR_METHODS,
  DAYLIGHT_RULE,
  OBSERVATORY_CITIES,
  addDays,
  localDay,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { IconButton } from '@naazhi/ui';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { savedCity } from '@/features/today/selection';
import { Link, useRouter } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

const QUICK_ROOMS = [
  { href: '/dasa', key: 'dasa' },
  { href: '/jathagam', key: 'jathagam' },
  { href: '/porutham', key: 'porutham' },
  { href: '/muhurtham', key: 'muhurtham' },
  { href: '/naming', key: 'naming' },
  { href: '/kolam', key: 'kolam' },
  { href: '/sky', key: 'sky' },
  { href: '/calendar/star-dates', key: 'starDates' },
] as const;

/**
 * ⌘K / Search Bilingual Quick-Ask Palette powered locally by @naazhi/ai + @naazhi/core.
 * Understands Tamil, Tanglish and English queries completely offline and grounds every answer
 * in deterministic astronomy before optionally calling an on-device browser model.
 */
export function QuickAsk({ hotkey = true }: { hotkey?: boolean }) {
  const t = useTranslations('quickAsk');
  const controls = useTranslations('controls');
  const nav = useTranslations('nav');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const feedback = useFeedback();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState<{ q: string; res: ExplainResponse } | null>(null);

  const routed: RoutedQuery | null = useMemo(() => {
    const trimmed = query.trim();
    return trimmed ? routeCalendarQuery(trimmed, locale) : null;
  }, [locale, query]);

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotkey]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || !routed) return;
    let cancelled = false;

    const run = async () => {
      const city = OBSERVATORY_CITIES.find((c) => c.id === routed.cityId) ?? savedCity();
      const baseDay = localDay(new Date(), city.timeZone);
      const targetDate = routed.explicitDate ?? addDays(baseDay, routed.dayOffset);
      try {
        const reading = CALENDAR_METHODS[DAYLIGHT_RULE.id].day(
          targetDate,
          city.coords,
          undefined,
          city.timeZone,
        );
        const rawFacts = buildDailyFactGraph(reading, city, routed.locale);
        const starObj = getNakshatra(reading.nakshatram.id);
        const facts = starObj
          ? {
              ...rawFacts,
              limbs: { ...rawFacts.limbs, nakshatram: pick(starObj.name, routed.locale) },
            }
          : rawFacts;
        const provider = await resolveBestProvider();
        const res = await provider.explain({
          question: trimmed,
          locale: routed.locale,
          facts,
        });
        if (!cancelled) setAnswer({ q: trimmed, res });
      } catch {
        if (!cancelled) setAnswer(null);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [query, routed]);

  const currentAnswer = answer && answer.q === query.trim() ? answer.res : null;

  const targetHref = () => {
    if (!routed) return '/';
    const clean = routed.route.replace(/^\/(en|ta)/, '') || '/';
    if (clean === '/' && (routed.cityId || routed.dayOffset !== 0 || routed.explicitDate)) {
      const city = OBSERVATORY_CITIES.find((c) => c.id === routed.cityId) ?? savedCity();
      const date =
        routed.explicitDate ?? addDays(localDay(new Date(), city.timeZone), routed.dayOffset);
      return `/?city=${city.id}&date=${date}`;
    }
    return clean;
  };

  const targetLabel = () => {
    if (!routed) return nav('today');
    const clean = routed.route.replace(/^\/(en|ta)/, '') || '/';
    if (clean === '/') {
      const city = OBSERVATORY_CITIES.find((c) => c.id === routed.cityId) ?? savedCity();
      const date =
        routed.explicitDate ?? addDays(localDay(new Date(), city.timeZone), routed.dayOffset);
      return `${pick(city.name, locale).replace(/ \(.*\)/, '')} · ${date}`;
    }
    const room = QUICK_ROOMS.find((r) => r.href === clean);
    return room ? nav(room.key) : clean === '/calendar' ? nav('calendar') : nav('today');
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        feedback.play('tap');
        setOpen(next);
      }}
    >
      <Dialog.Trigger asChild>
        <IconButton label={controls('askButton')} active={open}>
          <Search className="size-4.5" aria-hidden />
        </IconButton>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="nz-ask-shade" />
        <Dialog.Content className="nz-ask olai-grain">
          <i className="nz-ask-hole" aria-hidden />
          <div className="nz-ask-head">
            <Dialog.Title className="nz-ask-title">{t('title')}</Dialog.Title>
            <Dialog.Close className="nz-ask-close" aria-label={nav('close')}>
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{t('empty')}</Dialog.Description>

          <div className="nz-ask-input-wrap">
            <Search className="size-5 shrink-0 opacity-65" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('placeholder')}
              autoFocus
              className="nz-ask-input"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && routed) {
                  feedback.play('tap');
                  setOpen(false);
                  router.push(targetHref());
                }
              }}
            />
          </div>

          {currentAnswer && routed ? (
            <div className="nz-ask-answer" role="status">
              <div className="nz-ask-badges">
                <span>
                  <Sparkles className="size-3.5" aria-hidden /> {t('groundedBy')}
                </span>
                {currentAnswer.tier === 'local-device' && <em>{t('localAiBadge')}</em>}
              </div>
              <p className="nz-ask-text">{currentAnswer.text}</p>
              <button
                type="button"
                className="nz-ask-go"
                onClick={() => {
                  feedback.play('tap');
                  setOpen(false);
                  router.push(targetHref());
                }}
              >
                {t('openTarget', { dest: targetLabel() })}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          ) : (
            <div className="nz-ask-samples">
              <p className="nz-ask-label">{t('examples')}</p>
              <div>
                {[t('sample1'), t('sample2'), t('sample3'), t('sample4')].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      feedback.play('tick');
                      setQuery(s);
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="nz-ask-rooms">
            <p className="nz-ask-label">{t('quickRooms')}</p>
            <ul>
              {QUICK_ROOMS.map((room) => (
                <li key={room.href}>
                  <Link
                    href={room.href}
                    onClick={() => {
                      feedback.play('tap');
                      setOpen(false);
                    }}
                  >
                    {nav(room.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
