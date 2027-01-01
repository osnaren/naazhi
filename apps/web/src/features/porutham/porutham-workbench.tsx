'use client';

import {
  classicalPorutham,
  NAKSHATRA_IDS,
  poruthamTraits,
  RASI_IDS,
  rasiOfPada,
  type GrahaId,
  type NakshatraId,
  type Pada,
  type RasiId,
} from '@naazhi/core';
import type { Locale } from '@naazhi/i18n';
import { Segmented } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { natalOf, useLeaves, type Birth } from '@/features/birth/birth';
import { BirthForm } from '@/features/birth/birth-form';
import { reportFault } from '@/lib/report-fault';
import { useFeedback } from '@/lib/settings/use-feedback';
import { PairSky } from './pair-sky';
import { Reason, whoAgrees } from './reason';
import '@/features/birth/birth.css';
import '@/features/tools/workbenches.css';
import './porutham.css';

interface Side {
  readonly star: NakshatraId;
  readonly pada: Pada;
  /** Whose leaf the star came from, once it was read from a birth. */
  readonly name?: string;
}
type Factor = ReturnType<typeof classicalPorutham>['factors'][number];

const moonOf = (birth: Birth): Side | null => {
  const moon = natalOf(birth)?.chart.planets.find((p) => p.graha === 'chandran');
  return moon ? { star: moon.star, pada: moon.pada as Pada, name: birth.name } : null;
};

/** One of the two people: a star and a padam, or a birth to read them from. */
function Person({
  role,
  side,
  stars,
  rasiNames,
  locale,
  onChange,
}: {
  role: 'bride' | 'groom';
  side: Side;
  stars: readonly { readonly id: NakshatraId; readonly name: string }[];
  rasiNames: Readonly<Record<RasiId, string>>;
  locale: Locale;
  onChange: (side: Side) => void;
}) {
  const t = useTranslations('poruthamPage');
  const unnamed = useTranslations('birth')('unnamed');
  const feedback = useFeedback();
  const [asking, setAsking] = useState(false);
  const { kept, open } = useLeaves();

  if (asking)
    return (
      <div className="bl pt-side" data-open>
        <div className="bl-leaf nz-leaf olai-grain">
          <i className="bl-hole" aria-hidden />
          <BirthForm
            from={null}
            locale={locale}
            title={t(role)}
            done={t('find')}
            onCancel={() => setAsking(false)}
            onDone={(birth) => {
              const found = moonOf(birth);
              if (found) onChange(found);
              setAsking(false);
            }}
          />
        </div>
      </div>
    );

  return (
    <div className="pt-side" data-role={role}>
      <div className="pt-leaf nz-leaf olai-grain">
        <h2>
          {t(role)}
          {side.name && <small>{side.name}</small>}
        </h2>
        <label>
          <span>{t('star')}</span>
          <select
            value={side.star}
            onChange={async (e) => {
              feedback.play('tick');
              const leaf = kept.find((k) => k.id === e.target.value);
              if (!leaf) return onChange({ star: e.target.value as NakshatraId, pada: side.pada });
              const birth = await open(leaf).catch((error: unknown) => {
                reportFault(error);
                return null;
              });
              const found = birth && moonOf(birth);
              if (found) onChange(found);
            }}
          >
            {kept.length > 0 && (
              <optgroup label={t('keptLeaves')}>
                {kept.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label || unnamed}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label={t('allStars')}>
              {stars.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        <label>
          <span>{t('padam')}</span>
          <select
            value={side.pada}
            onChange={(e) => {
              feedback.play('tick');
              onChange({ ...side, pada: Number(e.target.value) as Pada });
            }}
          >
            {[1, 2, 3, 4].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <p>{t('rasiIs', { rasi: rasiNames[rasiOfPada(side.star, side.pada)] })}</p>
      </div>
      <button type="button" className="pt-find" onClick={() => setAsking(true)}>
        {t('fromBirth')}
      </button>
    </div>
  );
}

const LORDS: readonly GrahaId[] = [
  'sevvai',
  'sukran',
  'budhan',
  'chandran',
  'suriyan',
  'budhan',
  'sukran',
  'sevvai',
  'guru',
  'sani',
  'sani',
  'guru',
];
const lordOf = (rasi: RasiId) => LORDS[RASI_IDS.indexOf(rasi)]!;

/** The three ways a porutham can come out, in the order a family would want to hear them. */
const GROUPS = [
  { id: 'agree', outcomes: ['meets'] },
  { id: 'between', outcomes: ['mixed', 'review'] },
  { id: 'talk', outcomes: ['does-not-meet'] },
] as const;

/** Two birth stars in one sky, and the ten things Tamil families compare between them. */
export function PoruthamWorkbench({
  locale,
  stars,
  rasiNames,
  grahaNames,
}: {
  locale: Locale;
  stars: readonly { readonly id: NakshatraId; readonly name: string }[];
  rasiNames: Readonly<Record<RasiId, string>>;
  grahaNames: Readonly<Record<GrahaId, string>>;
}) {
  const t = useTranslations('poruthamPage');
  const feedback = useFeedback();
  const start = useLeaves((s) => s.start);
  useEffect(() => start(), [start]);

  const [bride, setBride] = useState<Side>({ star: 'rohini', pada: 2 });
  const [groom, setGroom] = useState<Side>({ star: 'uthirattathi', pada: 1 });
  const [stree, setStree] = useState<'beyond-thirteenth' | 'beyond-seventh'>('beyond-thirteenth');

  const reading = useMemo(
    () =>
      classicalPorutham(
        { star: bride.star, pada: bride.pada },
        { star: groom.star, pada: groom.pada },
        { streeDeergha: stree },
      ),
    [bride, groom, stree],
  );
  const agree = reading.factors.filter((f) => f.outcome === 'meets').length;
  const rajju = reading.factors.find((f) => f.id === 'rajju')!;

  const a = poruthamTraits(bride.star);
  const b = poruthamTraits(groom.star);
  const rasiA = rasiOfPada(bride.star, bride.pada);
  const rasiB = rasiOfPada(groom.star, groom.pada);
  const lordA = grahaNames[lordOf(rasiA)];
  const lordB = grahaNames[lordOf(rasiB)];
  const starName = (id: NakshatraId) => stars.find((s) => s.id === id)?.name ?? '';
  const agreeing = useMemo(() => whoAgrees(bride, { streeDeergha: stree }), [bride, stree]);
  const two = { a: rasiNames[rasiA], b: rasiNames[rasiB] };

  /** Why one came out as it did, in the words a grandmother would use. */
  const why = ({ id, outcome, reason }: Factor): string => {
    switch (id) {
      case 'dina':
        if (bride.star === groom.star) return t('why.sameStar');
        if (reason === 'named-pair-exception') return t('why.pairException');
        if (reason === 'ninth-step-unspecified') return t('why.ninth');
        return t('why.count', { n: reading.count });
      case 'gana':
        return a.gana === b.gana
          ? t('why.ganaSame', { a: t(`gana.${a.gana}`) })
          : t('why.gana', { a: t(`gana.${a.gana}`), b: t(`gana.${b.gana}`) });
      case 'mahendra':
        return t('why.count', { n: reading.count });
      case 'streeDeergha':
        return t('why.countFrom', { n: reading.count, min: stree === 'beyond-seventh' ? 7 : 13 });
      case 'yoni':
        return t(
          outcome === 'meets'
            ? 'why.yoniSame'
            : outcome === 'mixed'
              ? 'why.yoniOther'
              : 'why.yoniFoe',
          { a: t(`yoni.${a.yoni}`), b: t(`yoni.${b.yoni}`) },
        );
      case 'rasi': {
        const n = ((RASI_IDS.indexOf(rasiB) - RASI_IDS.indexOf(rasiA) + 12) % 12) + 1;
        return n === 1 ? t('why.rasiSame', two) : t('why.rasi', { n });
      }
      case 'rasiLord':
        return lordA === lordB
          ? t('why.lordSame', { a: lordA })
          : t('why.lords', { a: lordA, b: lordB });
      case 'vasya':
        return t(outcome === 'meets' ? 'why.vasyaYes' : 'why.vasyaNo', two);
      case 'rajju':
        return a.rajju === b.rajju
          ? t('why.rajjuSame', { a: t(`rajju.${a.rajju}`) })
          : t('why.rajjuOther', { a: t(`rajju.${a.rajju}`), b: t(`rajju.${b.rajju}`) });
      default:
        if (bride.star === groom.star) return t('why.sameStar');
        return t(outcome === 'does-not-meet' ? 'why.vedhaNo' : 'why.vedhaYes');
    }
  };

  const side = { stars, rasiNames, locale };
  return (
    <div className="tb">
      <div className="pt">
        <div className="pt-two">
          <Person role="bride" side={bride} onChange={setBride} {...side} />
          <Person role="groom" side={groom} onChange={setGroom} {...side} />
        </div>

        <PairSky
          bride={NAKSHATRA_IDS.indexOf(bride.star)}
          groom={NAKSHATRA_IDS.indexOf(groom.star)}
          count={reading.count}
          words={{
            bride: starName(bride.star),
            groom: starName(groom.star),
            count: bride.star === groom.star ? t('oneStar') : t('starsOn', { n: reading.count }),
          }}
        />

        <div className="pt-sum" aria-live="polite">
          <p className="pt-count">{t('summary', { n: agree })}</p>
          <p>{t(rajju.outcome === 'meets' ? 'rajjuYes' : 'rajjuNo')}</p>
        </div>

        <div
          className="pt-ten"
          key={`${bride.star}${bride.pada}${groom.star}${groom.pada}${stree}`}
        >
          <p className="tb-note pt-key">
            <svg viewBox="0 0 12 12" aria-hidden>
              <circle cx="6" cy="6" r="4.4" className="rs-bride" />
            </svg>
            {t('bride')}
            <svg viewBox="0 0 12 12" aria-hidden>
              <circle cx="6" cy="6" r="4.4" className="rs-groom" />
            </svg>
            {t('groom')}
            <span>{t('key')}</span>
          </p>
          {GROUPS.map((group) => {
            const factors = reading.factors.filter((f) =>
              (group.outcomes as readonly string[]).includes(f.outcome),
            );
            if (!factors.length) return null;
            return (
              <section key={group.id} data-group={group.id}>
                <h2 className="tb-h">{t(`groups.${group.id}`)}</h2>
                <ul>
                  {factors.map((f) => (
                    <li key={f.id}>
                      <Reason
                        id={f.id}
                        bride={bride}
                        groom={groom}
                        traits={[a, b]}
                        outcome={f.outcome}
                        lords={[lordOf(rasiA), lordOf(rasiB)]}
                        agree={agreeing}
                      />
                      <div>
                        <h3>
                          {t(`names.${f.id}`)} <small>{t(`about.${f.id}`)}</small>
                        </h3>
                        <p>{why(f)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      <div>
        {reading.waiverReview && <p className="tb-note mb-3">{t('waiver')}</p>}
        <p className="tb-note">{t('note')}</p>
        <details className="tb-fold mt-2">
          <summary>{t('rules')}</summary>
          <div>
            <p className="tb-note !mt-0">{t('streeRule')}</p>
            <Segmented
              label={t('streeRule')}
              value={stree}
              onChange={(v) => {
                feedback.play('toggle');
                setStree(v);
              }}
              options={[
                { value: 'beyond-thirteenth', label: t('beyond13') },
                { value: 'beyond-seventh', label: t('beyond7') },
              ]}
            />
            <p className="tb-note !mt-0">{t('source')}</p>
          </div>
        </details>
      </div>
    </div>
  );
}
