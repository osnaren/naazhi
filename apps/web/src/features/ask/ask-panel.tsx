'use client';

import { addDays, localDay, nextFestival } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, Search, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useDeferredValue, useMemo, useState } from 'react';
import { useDaySearch } from '@/features/calendar/use-day-search';
import { cityById, dayNames, getDay, type Timing } from '@/features/paper/day';
import { DaySlip } from '@/features/paper/day-slip';
import { useNow } from '@/features/paper/use-now';
import { spanWords } from '@/features/paper/words';
import { savedCity } from '@/features/today/selection';
import { Link, useRouter } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { carries, find, type Named } from './find';
import './ask.css';

const cityName = (id: string, locale: Locale) =>
  pick(cityById(id).name, locale).replace(/ \(.*\)/, '');

/** Ask for a day, a fast, a star or a tool in Tamil, English or both. Answers come as you type. */
export function AskPanel({ onClose }: { onClose: () => void }) {
  const t = useTranslations('quickAsk');
  const nav = useTranslations('nav');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const feedback = useFeedback();
  const now = useNow();
  const [query, setQuery] = useState('');
  const asked = useDeferredValue(query);

  const home = savedCity().id;
  const today = localDay(new Date(now), cityById(home).timeZone);
  const found = useMemo(() => find(asked, today), [asked, today]);
  const city = (found.day ?? found.named)?.cityId ?? home;
  const nothing = asked.trim() && !found.day && !found.named && !found.pages.length;
  const sorry = found.unknownPlace
    ? t('noPlace', { place: found.unknownPlace })
    : nothing
      ? t('nothing')
      : '';

  const go = () => {
    const href = found.day
      ? { pathname: '/', query: { city, date: found.day.date } }
      : found.pages[0]?.href;
    if (!href) return;
    feedback.play('tap');
    onClose();
    router.push(href);
  };

  return (
    <Dialog.Content className="ask">
      <div className="ask-head">
        <Dialog.Title>{t('title')}</Dialog.Title>
        <Dialog.Close aria-label={nav('close')}>
          <X className="size-6" aria-hidden />
        </Dialog.Close>
      </div>
      <Dialog.Description className="sr-only">{t('about')}</Dialog.Description>
      <label className="ask-in">
        <Search className="size-5.5" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('placeholder')}
          aria-label={t('about')}
          enterKeyHint="go"
          autoFocus
          autoComplete="off"
          maxLength={80}
          onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && go()}
        />
      </label>

      {/* Links close the panel on their way out. */}
      <div
        className="ask-out"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) onClose();
        }}
      >
        {!asked.trim() && (
          <>
            <p className="ask-h">{t('examples')}</p>
            <ul className="ask-try">
              {(['sample1', 'sample2', 'sample3', 'sample4'] as const).map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => {
                      feedback.play('tick');
                      setQuery(t(s));
                    }}
                  >
                    {t(s)}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {found.day && (
          <DayAnswer key={`${found.day.date}${city}`} date={found.day.date} city={city} />
        )}
        {found.named && (
          <NextDays
            key={`${found.named.name.en}${city}${found.named.from}`}
            named={found.named}
            city={city}
            from={found.named.from ?? today}
          />
        )}
        {found.pages.length > 0 && (
          <ul className="ask-pages">
            {found.pages.map((p) => (
              <li key={p.href}>
                <Link href={p.href} prefetch={false}>
                  <b>{pick(p.title, locale)}</b>
                  <small>{t(`kinds.${p.kind}`)}</small>
                  <ArrowRight className="size-5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p role="status" className={sorry ? 'ask-none' : 'sr-only'}>
          {sorry}
        </p>
      </div>
    </Dialog.Content>
  );
}

/** One day as its own coloured strip, with the two times everyone asks for. */
function DayAnswer({ date, city }: { date: string; city: string }) {
  const p = useTranslations('paper');
  const locale = useLocale() as Locale;
  const day = getDay(date, city);
  const zone = day.city.timeZone;
  const { reading } = day;
  const line = (x: Timing) => (
    <span data-rahu={x.id === 'rahu' || undefined}>
      <small>{p(`names.${x.id}`)}</small>
      {x.windows.map((w) => (
        <b key={+w.start}>{spanWords(w.start, w.end, zone, locale).text}</b>
      ))}
    </span>
  );
  return (
    <div className="ask-day">
      <DaySlip
        date={date}
        city={city}
        locale={locale}
        big
        note={`${pick(reading.tamilMonth.name, locale)} ${reading.tamilDay}, ${cityName(city, locale)}`}
      >
        {line(day.good)}
        {line(day.rahu)}
      </DaySlip>
      {dayNames(day).length > 0 && (
        <p>
          {dayNames(day)
            .map((n) => pick(n, locale))
            .join(', ')}
        </p>
      )}
    </div>
  );
}

/** The next dates a named day falls on, found a few days at a time. */
function NextDays({ named, city, from }: { named: Named; city: string; from: string }) {
  const t = useTranslations('quickAsk');
  const locale = useLocale() as Locale;
  const { name, festival } = named;
  const { found, looking } = useDaySearch(
    `${name.en}/${city}/${from}`,
    function* () {
      if (!festival) {
        for (let i = 0; i < 400; i++) yield addDays(from, i);
        return;
      }
      for (let at: string | null = from; at; at = addDays(at, 1)) {
        at = nextFestival(festival, at, cityById(city));
        if (!at) return;
        yield at;
      }
    },
    (date) => {
      const names = dayNames(getDay(date, city));
      return festival || carries(names, name) ? { date, names } : null;
    },
    3,
  );
  return (
    <section className="ask-next" aria-busy={looking}>
      <p className="ask-h">{t('next', { name: pick(name, locale) })}</p>
      {found.map(({ date, names }) => (
        <DaySlip
          key={date}
          date={date}
          city={city}
          locale={locale}
          note={names.map((n) => pick(n, locale)).join(', ')}
        />
      ))}
      {looking && !found.length && <p className="ask-none">{t('looking')}</p>}
      {!looking && !found.length && <p className="ask-none">{t('noDate')}</p>}
    </section>
  );
}
