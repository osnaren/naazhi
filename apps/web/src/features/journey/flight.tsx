'use client';

import { useReducedMotion } from '@naazhi/motion';
import { supportsWebGL, useDirectorStore, useStage } from '@naazhi/three';
import { GRAHA_WORLDS } from '@naazhi/ui';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { Planet } from '@/components/stage/planet';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';
import './flight.css';

const DirectorView = dynamic(
  () => import('@naazhi/three/director').catch(() => ({ default: () => null })),
  { ssr: false },
);
const never = () => () => {};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

/**
 * Where a planet stands while its stretch of the page goes by, `f` running 0..1: a far light, then
 * a body filling half the screen, then it slides past the traveller's shoulder.
 */
function passing(f: number, index: number, wide: boolean) {
  const side = index % 2 ? -1 : 1;
  const near = smooth(clamp(f / 0.42));
  const past = Math.pow(clamp((f - 0.68) / 0.32), 2);
  const rest = wide ? 1.75 * side : 0.32 * side;
  return {
    grahaOpacity: Math.min(clamp(f / 0.08), 1 - clamp((f - 0.93) / 0.07)),
    grahaX: rest * near + past * side * (wide ? 6.4 : 3.6),
    grahaY: (wide ? 0.05 : 1.12) * near - past * 0.6,
    grahaZ: past * 1.6,
    grahaScale: 0.05 + near * (wide ? 1.42 : 0.8) + past * 2.4,
    grahaYaw: f * 3.4,
    grahaPitch: 0.06 * side,
    lightX: -6 * side + f * 5 * side,
    lightY: 3.2,
    lightZ: 6.4,
    lightIntensity: 3.3,
    motesOpacity: 0,
  };
}

/** A flight past all nine, one after another, driven by nothing but the scroll. */
export function Flight({ grahas }: { grahas: readonly GrahaCard[] }) {
  const t = useTranslations('journey');
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const webgl = useSyncExternalStore(never, supportsWebGL, () => false);
  const ready = useStage((s) => s.ready);
  const live = webgl && ready && !reduced;
  const root = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const stops = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => (webgl && !reduced ? useStage.getState().want() : undefined), [webgl, reduced]);
  useEffect(() => {
    if (!live) return;
    const store = useDirectorStore.getState();
    const wide = window.matchMedia('(min-width: 900px)').matches;
    store.setReducedMotion(false);
    store.activate({ ...passing(0, 0, wide), grahaOpacity: 0, cameraZ: wide ? 7.6 : 8.6 });
    let at = -1;
    let frame = 0;

    const place = () => {
      frame = 0;
      const h = window.innerHeight;
      const boxes = stops.current.map((el) => el?.getBoundingClientRect());
      const i = boxes.findIndex((b) => b && b.top <= h * 0.5 && b.bottom > h * 0.5);
      const { setTarget, setGraha, snapRig } = useDirectorStore.getState();
      const box = boxes[i];
      if (!box) {
        const first = boxes[0];
        if (first && first.top > h * 0.5) {
          // Before setting off the Sun is a bright point far ahead.
          const start = { ...passing(0.1, 0, wide), grahaX: wide ? 1.5 : 0.5, grahaY: 1.15 };
          if (at !== 0) setGraha(grahas[0]!.id, GRAHA_WORLDS[grahas[0]!.id].rim);
          at = 0;
          setTarget({ ...start, grahaScale: 0.16 });
          return;
        }
        setTarget({ grahaOpacity: 0 });
        if (glow.current) glow.current.style.opacity = '0';
        at = -1;
        return;
      }
      const f = clamp((h * 0.5 - box.top) / box.height);
      const pose = passing(f, i, wide);
      if (i !== at) {
        const graha = grahas[i]!;
        const world = GRAHA_WORLDS[graha.id];
        setGraha(graha.id, world.rim);
        // The next one is already far ahead; it must not glide back from where the last one left.
        snapRig(pose);
        if (glow.current) glow.current.style.setProperty('--glow', world.glow);
        if (at >= 0) feedback.play('tick', { pitch: (i % 5) * 2 });
        at = i;
      }
      setTarget(pose);
      if (glow.current) glow.current.style.opacity = String(pose.grahaOpacity * clamp(f / 0.4));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(place);
    };
    place();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
      useDirectorStore.getState().deactivate();
    };
  }, [feedback, grahas, live]);

  return (
    <div ref={root} className="nz-flight" data-live={live || undefined}>
      <div ref={glow} className="nz-flight-glow" aria-hidden />
      {live && <DirectorView />}
      <header className="nz-flight-start">
        <h1 className="font-display">{t('title')}</h1>
        <p>{t('lead')}</p>
        <a href="#suriyan" className="nz-flight-go">
          {t('go')}
        </a>
      </header>
      {grahas.map((g, i) => (
        <section
          key={g.id}
          id={g.id}
          ref={(el) => {
            stops.current[i] = el;
          }}
          className="nz-flight-stop"
          data-side={i % 2 ? 'right' : 'left'}
          style={
            {
              '--accent': GRAHA_WORLDS[g.id].accent,
              '--glow': GRAHA_WORLDS[g.id].glow,
            } as CSSProperties
          }
        >
          {!live && (
            <div className="nz-flight-still">
              <Planet graha={g.id} fill={0.9} className="absolute inset-0" />
            </div>
          )}
          <div className="nz-flight-words">
            <h2 className="font-display">{g.name}</h2>
            <p className="nz-flight-epithet">{g.epithet}</p>
            <p>{g.summary}</p>
            <p className="nz-flight-facts">
              {g.weekday ? t('day', { day: g.weekday }) : t('shadow')}
              {', '}
              {t('number', { n: g.number })}
            </p>
            <Link href={`/grahas/${g.id}`}>{t('visit', { name: g.name })}</Link>
          </div>
        </section>
      ))}
      <footer className="nz-flight-end">
        <h2 className="font-display">{t('endTitle')}</h2>
        <p>{t('end')}</p>
        <Link href="/grahas" className="nz-flight-go">
          {t('together')}
        </Link>
      </footer>
    </div>
  );
}
