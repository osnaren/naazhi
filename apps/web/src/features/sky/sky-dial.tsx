'use client';

import { RASI_IDS, type GrahaId, type natalChart, type RasiId } from '@naazhi/core';
import { useTranslations } from 'next-intl';
import { useRef, type CSSProperties, type PointerEvent } from 'react';

type Standing = ReturnType<typeof natalChart>['planets'][number];
export type DialView = 'round' | 'square';
export type Chosen = { readonly graha: GrahaId } | { readonly rasi: RasiId };

/** Where the twelve rasis sit in a Tamil chart, from Mesham: the middle of each cell, in percent. */
const CELLS: readonly (readonly [number, number])[] = [
  [37.5, 12.5],
  [62.5, 12.5],
  [87.5, 12.5],
  [87.5, 37.5],
  [87.5, 62.5],
  [87.5, 87.5],
  [62.5, 87.5],
  [37.5, 87.5],
  [12.5, 87.5],
  [12.5, 62.5],
  [12.5, 37.5],
  [12.5, 12.5],
];
/** Mesham stands just left of the top, as it does in the chart, so the two views unfold neatly. */
const angleOf = (longitude: number) => ((longitude - 120) * Math.PI) / 180;
const round = (longitude: number, r: number): [number, number] => [
  50 + Math.cos(angleOf(longitude)) * r,
  50 + Math.sin(angleOf(longitude)) * r,
];
/** The Moon goes round in 27.32 days. */
const DEGREES_A_DAY = 360 / 27.32;
const RINGS = [31.5, 21.5, 12.5];

/** Grahas that stand close together step inward, so none hides another. */
function roundPlaces(planets: readonly Standing[]) {
  const placed: { x: number; y: number }[] = [];
  return planets.map((p) => {
    const spots = RINGS.map((r) => round(p.longitude, r));
    const free =
      spots.find(([x, y]) => placed.every((o) => Math.hypot(o.x - x, o.y - y) > 11)) ?? spots[2]!;
    placed.push({ x: free[0], y: free[1] });
    return free;
  });
}
function squarePlaces(planets: readonly Standing[]): [number, number][] {
  return planets.map((p) => {
    const same = planets.filter((o) => o.rasi === p.rasi);
    const i = same.indexOf(p);
    const [cx, cy] = CELLS[RASI_IDS.indexOf(p.rasi)]!;
    const columns = same.length > 2 ? Math.min(3, Math.ceil(same.length / 2)) : same.length;
    const rows = Math.ceil(same.length / columns);
    const row = Math.floor(i / columns);
    const inRow = row === rows - 1 ? same.length - row * columns : columns;
    return [
      cx + ((i % columns) - (inRow - 1) / 2) * (columns > 2 ? 7.6 : 10.5),
      cy + 3.5 + (row - (rows - 1) / 2) * 9.5,
    ];
  });
}

/**
 * The belt of the sky with us in the middle of it. Every name and every graha is one thing that
 * moves, so the round sky can fold into the square chart and the eye can follow.
 */
export function SkyDial({
  view,
  planets,
  ascendant,
  rasiNames,
  names,
  chosen,
  onChoose,
  onTurn,
}: {
  view: DialView;
  planets: readonly Standing[];
  ascendant: number;
  rasiNames: Readonly<Record<RasiId, string>>;
  names: ReadonlyMap<GrahaId, string>;
  chosen: Chosen;
  onChoose: (chosen: Chosen) => void;
  /** The Moon was pulled this many days along its path. */
  onTurn: (days: number) => void;
}) {
  const t = useTranslations('skyPage');
  const short = useTranslations('grahaShort');
  const stage = useRef<HTMLDivElement>(null);
  const pull = useRef<{ angle: number; moved: boolean } | null>(null);
  const spots = view === 'round' ? roundPlaces(planets) : squarePlaces(planets);
  const rising = RASI_IDS[Math.floor(ascendant / 30) % 12]!;
  const isOn = (c: Chosen) =>
    'graha' in c
      ? 'graha' in chosen && chosen.graha === c.graha
      : 'rasi' in chosen && chosen.rasi === c.rasi;

  const angleAt = (e: PointerEvent) => {
    const box = stage.current!.getBoundingClientRect();
    return Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2);
  };
  const end = () => {
    pull.current = null;
    stage.current?.removeAttribute('data-pulling');
  };

  const a = angleOf(ascendant);
  const line = [Math.cos(a) * 45, Math.sin(a) * 45] as const;

  return (
    <div ref={stage} className="dl" data-view={view}>
      <svg viewBox="-50 -50 100 100" className="dl-round" aria-hidden>
        <defs>
          <radialGradient id="dl-deep">
            <stop offset="0" stopColor="#2b3c86" stopOpacity="0.55" />
            <stop offset="0.62" stopColor="#151f52" stopOpacity="0.5" />
            <stop offset="1" stopColor="#0a1030" stopOpacity="0.2" />
          </radialGradient>
        </defs>
        <circle r="46" fill="url(#dl-deep)" />
        {/* The half of the belt that is under the horizon at this moment. */}
        <path
          className="dl-under"
          d={`M${line[0]} ${line[1]}A45 45 0 0 1 ${-line[0]} ${-line[1]}Z`}
        />
        <circle r="45.4" className="dl-rim" />
        <circle r="38" className="dl-ring" />
        {RASI_IDS.map((id, i) => {
          const at = angleOf(i * 30);
          return (
            <path
              key={id}
              className="dl-ring"
              d={`M${Math.cos(at) * 38} ${Math.sin(at) * 38}L${Math.cos(at) * 45.4} ${Math.sin(at) * 45.4}`}
            />
          );
        })}
        {/* The twenty-seven stars, as the marks the Moon passes. */}
        {Array.from({ length: 27 }, (_, i) => {
          const at = angleOf((i * 40) / 3);
          return (
            <circle
              key={i}
              cx={Math.cos(at) * 38}
              cy={Math.sin(at) * 38}
              r="0.5"
              className="dl-star"
            />
          );
        })}
        <path className="dl-horizon" d={`M${-line[0]} ${-line[1]}L${line[0]} ${line[1]}`} />
        <circle r="3.4" className="dl-us" />
      </svg>
      <svg viewBox="0 0 100 100" className="dl-square" aria-hidden>
        <path d="M0.6 0.6H99.4V99.4H0.6ZM25 0.6V99.4M75 0.6V99.4M0.6 25H99.4M0.6 75H99.4M50 0.6V25M50 75V99.4M0.6 50H25M75 50H99.4" />
      </svg>

      {RASI_IDS.map((id, i) => {
        const [x, y] =
          view === 'round' ? round(i * 30 + 15, 41.7) : [CELLS[i]![0], CELLS[i]![1] - 8.4];
        return (
          <button
            key={id}
            type="button"
            className="dl-rasi"
            aria-pressed={isOn({ rasi: id })}
            data-rising={id === rising || undefined}
            style={
              {
                '--x': `${x}cqw`,
                '--y': `${y}cqw`,
                '--turn': view === 'round' ? `${tilt(i * 30 + 15)}deg` : '0deg',
              } as CSSProperties
            }
            onClick={() => onChoose({ rasi: id })}
          >
            {rasiNames[id]}
          </button>
        );
      })}

      {planets.map((p, i) => {
        const [x, y] = spots[i]!;
        const moon = p.graha === 'chandran' && view === 'round';
        return (
          <button
            key={p.graha}
            type="button"
            className="dl-graha"
            data-graha={p.graha}
            data-pull={moon || undefined}
            data-above={(view === 'round' && y > 54) || undefined}
            aria-pressed={isOn({ graha: p.graha })}
            aria-label={names.get(p.graha)}
            style={{ '--x': `${x}cqw`, '--y': `${y}cqw` } as CSSProperties}
            onClick={() => onChoose({ graha: p.graha })}
            onKeyDown={(e) => {
              if (!moon || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
              e.preventDefault();
              onTurn(e.key === 'ArrowRight' ? 1 : -1);
            }}
            onPointerDown={(e) => {
              if (!moon) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              pull.current = { angle: angleAt(e), moved: false };
              stage.current?.setAttribute('data-pulling', '');
              onChoose({ graha: 'chandran' });
            }}
            onPointerMove={(e) => {
              const held = pull.current;
              if (!held) return;
              const next = angleAt(e);
              const by = Math.atan2(Math.sin(next - held.angle), Math.cos(next - held.angle));
              if (Math.abs(by) < 0.004) return;
              pull.current = { angle: next, moved: true };
              onTurn((by * 180) / Math.PI / DEGREES_A_DAY);
            }}
            onPointerUp={end}
            onPointerCancel={end}
          >
            {/* The name is written under it; the file is already small. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/portraits/${p.graha}.webp`} alt="" draggable={false} />
            <span aria-hidden>{short(p.graha)}</span>
          </button>
        );
      })}

      <span className="dl-centre" aria-hidden>
        {t('us')}
      </span>
    </div>
  );
}

/** Names follow the rim and are never upside down. */
function tilt(longitude: number) {
  const along = (((longitude - 120 + 90) % 360) + 360) % 360;
  return along > 90 && along < 270 ? along - 180 : along;
}
