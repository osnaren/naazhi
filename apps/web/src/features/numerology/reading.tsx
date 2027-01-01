'use client';

import type { DateReading, NameReading } from '@naazhi/numerology';
import { buttonClasses } from '@naazhi/ui';
import { Check, Download, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import type { NumberCard } from '@/lib/content/number-cards';
import { drawNameCard, saveBlob, shareBlob } from '@/lib/export/card';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useFormatNumber } from './use-format-number';

/** What the number of a name is held to mean, and a picture of it to keep or send. */
export function Reading({
  reading,
  displayName,
  birth,
  destiny,
  shareUrl,
  numbers,
  grahas,
}: {
  reading: NameReading;
  displayName: string;
  birth: DateReading | null;
  destiny: DateReading | null;
  shareUrl: string;
  numbers: NumberCard[];
  grahas: GrahaCard[];
}) {
  const t = useTranslations('numerology');
  const n = useTranslations('numbers');
  const fmt = useFormatNumber();
  const feedback = useFeedback();
  const [last, setLast] = useState<'saved' | 'copied' | null>(null);

  if (reading.root === null || reading.graha === null) return null;
  const { root } = reading;
  const meaning = numbers[root - 1]!;
  const graha = grahas.find((g) => g.id === reading.graha)!;
  const grahaOf = (id: string | null) => grahas.find((g) => g.id === id);
  const file = `naazhi-${displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'name'}.png`;

  const picture = () =>
    drawNameCard({
      name: displayName,
      root,
      title: meaning.title,
      ruledBy: graha.name,
      graha: graha.id,
      working: reading.steps.join(' → '),
      foot: t('cardFoot'),
    });
  const show = (what: 'saved' | 'copied') => {
    setLast(what);
    setTimeout(() => setLast(null), 2400);
  };
  const save = async () => {
    feedback.play('kolamDraw');
    saveBlob(await picture(), file);
    show('saved');
  };
  const share = async () => {
    // The link holds the name. Say so, and show it, before anything leaves this phone.
    const plain = decodeURIComponent(shareUrl.replaceAll('+', ' '));
    if (!window.confirm(`${t('shareDisclosure')}\n${plain}`)) return;
    feedback.play('tap');
    const text = `${t('shareText', { name: displayName, n: root, graha: graha.name })} ${shareUrl}`;
    if (navigator.share) {
      if (!(await shareBlob(await picture(), file, text)))
        await navigator.share({ title: displayName, text }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      show('copied');
    } catch {
      window.prompt(t('shareDisclosure'), shareUrl);
    }
  };

  const more = [
    reading.compound !== null && {
      name: t('compound'),
      value: reading.compound,
      hint: t('compoundHint'),
    },
    reading.master !== null && { name: t('master'), value: reading.master },
    birth?.root && {
      name: t('birthNumber'),
      value: birth.root,
      hint: t('birthHint'),
      graha: grahaOf(birth.graha),
    },
    destiny?.root && {
      name: t('destinyNumber'),
      value: destiny.root,
      hint: t('destinyHint'),
      graha: grahaOf(destiny.graha),
    },
  ].filter(Boolean) as { name: string; value: number; hint?: string; graha?: GrahaCard }[];

  return (
    <article className="nz-name-reading">
      <header>
        <b aria-hidden>{fmt(root)}</b>
        <div>
          <h2 className="font-display">{meaning.title}</h2>
          <p>
            {t('ruledBy')} <Link href={`/grahas/${graha.id}`}>{graha.name}</Link>. {meaning.summary}
          </p>
        </div>
      </header>
      <div className="nz-name-acts">
        <button type="button" onClick={save} className={buttonClasses()}>
          {last === 'saved' ? (
            <Check className="size-5" aria-hidden />
          ) : (
            <Download className="size-5" aria-hidden />
          )}
          <span aria-live="polite">{last === 'saved' ? t('cardSaved') : t('downloadCard')}</span>
        </button>
        <button type="button" onClick={share} className={buttonClasses({ variant: 'outline' })}>
          {last === 'copied' ? (
            <Check className="size-5" aria-hidden />
          ) : (
            <Share2 className="size-5" aria-hidden />
          )}
          <span aria-live="polite">{last === 'copied' ? t('copied') : t('share')}</span>
        </button>
      </div>
      <div className="nz-name-text">
        {meaning.reading.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <dl className="nz-name-lists">
        {(['keywords', 'strengths', 'challenges'] as const).map((k) => (
          <div key={k}>
            <dt>{n(k)}</dt>
            {meaning[k].map((x) => (
              <dd key={x}>{x}</dd>
            ))}
          </div>
        ))}
      </dl>
      {more.length > 0 && (
        <dl className="nz-name-more">
          {more.map((m) => (
            <div key={m.name}>
              <dt>{m.name}</dt>
              <dd>
                <b>{fmt(m.value)}</b> {m.graha?.name}
                {m.hint && <small>{m.hint}</small>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <p className="nz-name-next">
        <Link href={`/numbers/${root}`}>{t('readMore', { n: root })}</Link>
        <Link href={`/grahas/${graha.id}`}>{t('meetGraha', { graha: graha.name })}</Link>
      </p>
    </article>
  );
}
