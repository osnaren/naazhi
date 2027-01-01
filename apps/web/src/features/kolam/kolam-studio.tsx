'use client';

import { localDay } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import {
  KOLAM_FAMILY_INFO,
  ORAM_VARIANTS,
  hashText,
  kolamForContext,
  makeKolamByFamily,
  strandPath,
  type KolamFamily,
  type RichKolam,
} from '@naazhi/kolam';
import { useReducedMotion } from '@naazhi/motion';
import { Button, DateKolam, OramKolam } from '@naazhi/ui';
import { ChevronLeft, ChevronRight, Hand, Share2, Wind } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNow } from '@/features/paper/use-now';
import { dateWords } from '@/features/paper/words';
import { drawKolamCard, saveBlob, shareBlob } from '@/lib/export/card';
import { useFeedback } from '@/lib/settings/use-feedback';
import { FlourFloor, pourOf } from './flour';
import '@/features/tools/workbenches.css';
import './kolam.css';

const DAY = 86_400_000;
const shift = (date: string, days: number) =>
  new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);

/** Today's kolam on the floor in front of the door, to draw with your own finger. */
export function KolamStudio({ locale }: { locale: Locale }) {
  const t = useTranslations('kolamPage');
  const now = useNow();
  const asked = useSearchParams().get('date');
  const today = now ? localDay(new Date(now), 'Asia/Kolkata') : null;
  const first = asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) && Date.parse(asked) ? asked : today;
  const [turned, setTurned] = useState<string | null>(null);
  const [family, setFamily] = useState<KolamFamily | null>(null);
  const feedback = useFeedback();
  const date = turned ?? first;

  const kolam = useMemo<RichKolam | null>(() => {
    if (!date) return null;
    return family
      ? makeKolamByFamily(family, hashText(`${family}:${date}`))
      : kolamForContext('daily', date);
  }, [date, family]);

  if (!date || !kolam) return <div className="min-h-[150svh]" aria-busy />;
  const info = KOLAM_FAMILY_INFO.find((f) => f.id === kolam.family)!;
  const turn = (by: number) => {
    feedback.play('tick');
    setFamily(null);
    setTurned(shift(date, by));
  };

  return (
    <div className="tb">
      <div className="ks">
        <Floor
          key={`${kolam.family}-${date}`}
          kolam={kolam}
          name={pick(info.name, locale)}
          day={dateWords(date, locale, { day: 'numeric', month: 'long', year: 'numeric' })}
        />
        <div className="ks-side">
          <div className="ks-day">
            <button type="button" aria-label={t('dayBefore')} onClick={() => turn(-1)}>
              <ChevronLeft className="size-7" aria-hidden />
            </button>
            <p aria-live="polite">
              <b>{dateWords(date, locale, { weekday: 'long' })}</b>
              <small>{dateWords(date, locale, { day: 'numeric', month: 'long' })}</small>
            </p>
            <button type="button" aria-label={t('dayAfter')} onClick={() => turn(1)}>
              <ChevronRight className="size-7" aria-hidden />
            </button>
          </div>
          <div>
            <h2 className="tb-h">{pick(info.name, locale)}</h2>
            <p>{pick(info.note, locale)}</p>
          </div>
          <div>
            <h3 className="ks-pick">{t('kinds')}</h3>
            <div className="ks-kinds" role="group" aria-label={t('kinds')}>
              {KOLAM_FAMILY_INFO.filter((f) => f.id !== 'oram-frieze').map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={f.id === kolam.family}
                  onClick={() => {
                    feedback.play('tap');
                    setFamily(f.id);
                  }}
                >
                  <DateKolam family={f.id} date={date} weight={0.12} className="text-kolam" />
                  <span>{pick(f.name, locale)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section>
        <h2 className="tb-h">{t('borders')}</h2>
        <p className="tb-note">{t('bordersLead')}</p>
        <ol className="ks-steps">
          {ORAM_VARIANTS.map((v, i) => (
            <li key={v} style={{ '--i': i } as React.CSSProperties}>
              <OramKolam variant={v} repeats={11} className="text-kolam" />
              <span>{t(`border.${v}`)}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

type Mode = 'laying' | 'yours' | 'watching' | 'done';

/** The floor itself. The flour follows your finger, or pours by itself if you would rather watch. */
function Floor({ kolam, name, day }: { kolam: RichKolam; name: string; day: string }) {
  const t = useTranslations('kolamPage');
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const canvas = useRef<HTMLCanvasElement>(null);
  const hand = useRef<HTMLButtonElement>(null);
  const floor = useRef<FlourFloor | null>(null);
  const pour = useMemo(() => pourOf(kolam), [kolam]);
  // The dots are laid and the first loop begun, so it is plain what to do next.
  const begun = Math.round(pour.length * 0.05);
  const at = useRef({ dots: 0, grains: 0 });
  const [mode, setMode] = useState<Mode>('laying');

  const show = useCallback(() => {
    const { dots, grains } = at.current;
    const done = grains >= pour.length;
    floor.current?.draw(dots, grains, done);
    const next = pour[Math.min(grains, pour.length - 1)]!;
    const place = (v: number) => `${50 + (v / (kolam.reach + 0.45)) * 50}%`;
    hand.current?.style.setProperty('left', place(next.x));
    hand.current?.style.setProperty('top', place(next.y));
    return done;
  }, [kolam, pour]);

  const finish = useCallback(() => {
    setMode('done');
    feedback.play('success');
  }, [feedback]);

  // The canvas is as sharp as the screen, and is poured again if its size changes.
  useEffect(() => {
    const el = canvas.current!;
    const watch = new ResizeObserver(() => {
      const size = Math.round(el.clientWidth * Math.min(2, devicePixelRatio));
      if (!size || el.width === size) return;
      el.width = el.height = size;
      floor.current = new FlourFloor(el.getContext('2d')!, size, kolam, pour, true);
      show();
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [kolam, pour, show]);

  // Laying the dots, and pouring by itself.
  useEffect(() => {
    if (mode !== 'laying' && mode !== 'watching') return;
    if (reduced) {
      at.current = { dots: kolam.dots.length, grains: mode === 'laying' ? begun : pour.length };
      const timer = setTimeout(() => {
        show();
        setMode(mode === 'laying' ? 'yours' : 'done');
      });
      return () => clearTimeout(timer);
    }
    let frame = 0;
    let last = performance.now();
    let dots = at.current.dots;
    let grains = at.current.grains;
    const speed = pour.length / 7000;
    const step = (time: number) => {
      const gone = Math.min(50, time - last);
      last = time;
      if (dots < kolam.dots.length) {
        const before = Math.floor(dots);
        dots = Math.min(kolam.dots.length, dots + (gone * kolam.dots.length) / 900);
        if (Math.floor(dots) > before && before % 3 === 0) feedback.play('tick');
      } else grains = Math.min(pour.length, grains + gone * speed);
      at.current = { dots: Math.floor(dots), grains: Math.floor(grains) };
      const done = show();
      if (done) finish();
      else if (mode === 'laying' && grains >= begun) setMode('yours');
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [begun, feedback, finish, kolam, mode, pour, reduced, show]);

  /** Flour goes on as far as the finger has followed the line, and never jumps to another loop. */
  const follow = (clientX: number, clientY: number) => {
    const box = canvas.current!.getBoundingClientRect();
    const scale = (kolam.reach + 0.45) / (box.width / 2);
    const x = (clientX - box.left - box.width / 2) * scale;
    const y = (clientY - box.top - box.height / 2) * scale;
    const from = at.current.grains;
    const strand = pour[Math.min(from, pour.length - 1)]!.strand;
    let best = from;
    let near = 0.62;
    for (let i = from; i < Math.min(pour.length, from + 42) && pour[i]!.strand === strand; i++) {
      const far = Math.hypot(pour[i]!.x - x, pour[i]!.y - y);
      if (far < near) {
        near = far;
        best = i + 1;
      }
    }
    if (best === from) return;
    // A loop that is all but closed closes itself, and the hand goes to where the next one starts.
    const end = pour.findLastIndex((g) => g.strand === strand) + 1;
    if (end - best < 10) best = end;
    at.current.grains = best;
    if (Math.floor(best / 60) > Math.floor(from / 60)) feedback.play('tick');
    if (show()) finish();
  };
  const onward = (grains: number) => {
    at.current.grains = Math.min(pour.length, at.current.grains + grains);
    if (show()) finish();
  };
  const wipe = () => {
    feedback.play('whoosh');
    at.current = { dots: 0, grains: 0 };
    show();
    setMode('laying');
  };
  const share = async () => {
    const title = t('ofDay', { day });
    const blob = await drawKolamCard(canvas.current!, title, name);
    const file = 'naazhi-kolam.png';
    if (!(await shareBlob(blob, file, title))) saveBlob(blob, file);
  };

  const loops = kolam.strands.length;
  const half = kolam.reach + 0.45;
  return (
    <div className="ks-floor" data-mode={mode}>
      <div className="ks-canvas">
        <svg
          className="ks-guide"
          viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`}
          fill="none"
          aria-hidden
        >
          {kolam.strands.map((s, i) => (
            <path key={i} d={strandPath(s, 1)} />
          ))}
        </svg>
        <canvas ref={canvas} role="img" aria-label={`${t('ofDay', { day })}. ${name}`} />
        <button
          ref={hand}
          type="button"
          className="ks-hand"
          aria-label={t('onward')}
          hidden={mode === 'done'}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setMode('yours');
          }}
          onPointerMove={(e) => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            // Every place the finger passed, not only where it is at the next frame.
            for (const p of e.nativeEvent.getCoalescedEvents?.() ?? [e])
              follow(p.clientX, p.clientY);
            follow(e.clientX, e.clientY);
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            setMode('yours');
            onward(24);
          }}
        >
          <Hand className="size-5" aria-hidden />
        </button>
      </div>
      <p className="ks-say" aria-live="polite">
        {mode === 'done'
          ? t('finished', { dots: kolam.dots.length, lines: loops })
          : t(mode === 'watching' ? 'watching' : 'yours')}
      </p>
      <div className="tb-acts justify-center">
        {mode !== 'done' && (
          <Button
            variant={mode === 'watching' ? 'ghost' : 'primary'}
            onClick={() => setMode(mode === 'watching' ? 'yours' : 'watching')}
          >
            {t(mode === 'watching' ? 'myself' : 'watch')}
          </Button>
        )}
        {mode === 'done' && (
          <Button onClick={share}>
            <Share2 className="size-5" aria-hidden />
            {t('share')}
          </Button>
        )}
        <Button variant="ghost" onClick={wipe}>
          <Wind className="size-5" aria-hidden />
          {t('wipe')}
        </Button>
      </div>
    </div>
  );
}
