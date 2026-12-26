'use client';

import type { GrahaId } from '@naazhi/core';
import { getLenis, useReducedMotion } from '@naazhi/motion';
import { GRAHA_WORLDS, SikkuKolam } from '@naazhi/ui';
import { ArrowUp } from 'lucide-react';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

const TAMIL_MONTH_MARQUEE = [
  { ta: 'சித்திரை', en: 'Chithirai' },
  { ta: 'வைகாசி', en: 'Vaikasi' },
  { ta: 'ஆனி', en: 'Aani' },
  { ta: 'ஆடி', en: 'Aadi' },
  { ta: 'ஆவணி', en: 'Aavani' },
  { ta: 'புரட்டாசி', en: 'Purattasi' },
  { ta: 'ஐப்பசி', en: 'Aippasi' },
  { ta: 'கார்த்திகை', en: 'Karthigai' },
  { ta: 'மார்கழி', en: 'Margazhi' },
  { ta: 'தை', en: 'Thai' },
  { ta: 'மாசி', en: 'Maasi' },
  { ta: 'பங்குனி', en: 'Panguni' },
] as const;

const ORBITING_GRAHAS: readonly {
  readonly id: GrahaId;
  readonly en: string;
  readonly ta: string;
  readonly rx: number;
  readonly ry: number;
  readonly duration: number;
  readonly startDeg: number;
  readonly size: number;
}[] = [
  {
    id: 'suriyan',
    en: 'Surya',
    ta: 'சூரியன்',
    rx: 220,
    ry: 54,
    duration: 28,
    startDeg: 18,
    size: 11,
  },
  {
    id: 'chandran',
    en: 'Chandra',
    ta: 'சந்திரன்',
    rx: 270,
    ry: 68,
    duration: 34,
    startDeg: 95,
    size: 9,
  },
  {
    id: 'sevvai',
    en: 'Sevvai',
    ta: 'செவ்வாய்',
    rx: 320,
    ry: 82,
    duration: 40,
    startDeg: 168,
    size: 8.5,
  },
  { id: 'budhan', en: 'Budha', ta: 'புதன்', rx: 365, ry: 94, duration: 31, startDeg: 245, size: 8 },
  { id: 'guru', en: 'Guru', ta: 'குரு', rx: 415, ry: 108, duration: 48, startDeg: 312, size: 12 },
  {
    id: 'sukran',
    en: 'Sukra',
    ta: 'சுக்கிரன்',
    rx: 460,
    ry: 120,
    duration: 38,
    startDeg: 52,
    size: 9.5,
  },
  { id: 'sani', en: 'Sani', ta: 'சனி', rx: 510, ry: 132, duration: 58, startDeg: 204, size: 11 },
  { id: 'rahu', en: 'Rahu', ta: 'ராகு', rx: 550, ry: 142, duration: 46, startDeg: 132, size: 8.5 },
  {
    id: 'kethu',
    en: 'Kethu',
    ta: 'கேது',
    rx: 550,
    ry: 142,
    duration: 46,
    startDeg: 312,
    size: 8.5,
  },
];

const SPARKS = [
  { left: '12%', delay: '0s', dur: '5.2s' },
  { left: '24%', delay: '1.3s', dur: '6.4s' },
  { left: '38%', delay: '0.6s', dur: '4.8s' },
  { left: '51%', delay: '2.1s', dur: '5.8s' },
  { left: '66%', delay: '0.9s', dur: '6.2s' },
  { left: '78%', delay: '1.8s', dur: '5.1s' },
  { left: '88%', delay: '2.6s', dur: '6.0s' },
] as const;

/**
 * Showstopping animated Tamil Sanctum Footer Stage:
 *  - Counter-drifting 12 Tamil Solar Months celestial marquee
 *  - Sculpted metallic bronze-gold `நாழி · NAAZHI` monument with interactive letter glow
 *  - 9 smoothly orbiting luminous Graha planets tracing golden celestial arcs (clickable!)
 *  - Layered Chola Temple Horizon (Brihadisvara Vimana + Gopuram + Kaveri shimmer + rising sparks)
 *  - Interactive tap-to-weave closing Sikku Kolam seal + Back-to-Dawn button
 */
export function SanctumFooterStage({
  locale,
  brandName,
  backToTopLabel,
  kolamLabel,
}: {
  locale: 'en' | 'ta';
  brandName: string;
  backToTopLabel: string;
  kolamLabel: string;
}) {
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const [hoveredGraha, setHoveredGraha] = useState<GrahaId | null>(null);
  const [kolamSeed, setKolamSeed] = useState(108);

  const hoveredInfo = ORBITING_GRAHAS.find((g) => g.id === hoveredGraha) ?? null;

  const scrollTop = () => {
    feedback.play('whoosh');
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="relative overflow-hidden border-t border-line bg-bg-deep">
      {/* 1. Continuous Looping 12 Tamil Solar Months Celestial Marquee */}
      <div
        aria-hidden
        className="relative overflow-hidden border-b border-line/70 bg-surface/35 py-3 select-none"
      >
        <div
          className={
            reduced
              ? 'flex flex-wrap justify-center gap-6 px-4'
              : 'animate-marquee-left flex w-max items-center gap-8'
          }
        >
          {[...TAMIL_MONTH_MARQUEE, ...(reduced ? [] : TAMIL_MONTH_MARQUEE)].map((m, idx) => (
            <span
              key={`${m.en}-${idx}`}
              className="inline-flex items-center gap-3 text-xs whitespace-nowrap"
            >
              <span className="size-1 rotate-45 bg-kungumam" />
              <span className="font-tamil-serif text-sm text-gold-bright/90">{m.ta}</span>
              <span className="font-mono tracking-[0.18em] text-muted uppercase">{m.en}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. Monumental Dark Sanctum Stage: Orbiting 9 Grahas + Sculpted NAAZHI + Temple Horizon */}
      <div
        className="relative flex min-h-[26rem] flex-col items-center justify-between overflow-hidden px-4 pt-12 pb-6 sm:min-h-[32rem] sm:pt-16"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 44%, rgb(201 150 66 / 0.14), #060504 72%)',
        }}
      >
        {/* Subtle rising golden lamp sparks / sanctum fireflies */}
        {!reduced && (
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            {SPARKS.map((sp, i) => (
              <span
                key={i}
                className="absolute bottom-14 size-1 rounded-full bg-gold-bright/75 shadow-[0_0_8px_var(--nz-gold-bright)]"
                style={{
                  left: sp.left,
                  animation: `float ${sp.dur} ease-in-out ${sp.delay} infinite`,
                  opacity: 0.45 + (i % 3) * 0.18,
                }}
              />
            ))}
          </div>
        )}

        {/* Interactive Orbiting 9-Graha Celestial Dome */}
        <div className="relative z-[2] flex w-full max-w-6xl flex-col items-center justify-center py-6 sm:py-10">
          {/* Concentric Golden Orbital Arcs + Animated Graha Orbs */}
          <svg
            viewBox="0 0 1200 340"
            fill="none"
            className="pointer-events-none absolute inset-0 m-auto h-auto w-full max-w-[74rem] overflow-visible"
            aria-hidden
          >
            <g stroke="var(--nz-gold)" strokeOpacity="0.14" strokeWidth="0.9">
              <ellipse cx="600" cy="170" rx="220" ry="54" />
              <ellipse cx="600" cy="170" rx="320" ry="82" strokeDasharray="3 6" />
              <ellipse cx="600" cy="170" rx="415" ry="108" />
              <ellipse cx="600" cy="170" rx="510" ry="132" strokeDasharray="2 7" />
              <ellipse cx="600" cy="170" rx="550" ry="142" strokeOpacity="0.08" />
            </g>
          </svg>

          {/* Interactive Orbiting Planet Nodes */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {ORBITING_GRAHAS.map((g, idx) => {
              const world = GRAHA_WORLDS[g.id];
              const rad = (g.startDeg * Math.PI) / 180;
              // Static graceful ellipse spread across the viewport width, smoothly bobbing
              const xPct = 50 + Math.cos(rad) * (g.rx / 12.2);
              const yPct = 50 + Math.sin(rad) * (g.ry / 3.6);
              return (
                <Link
                  key={g.id}
                  href={`/grahas/${g.id}`}
                  aria-label={locale === 'ta' ? g.ta : g.en}
                  onMouseEnter={() => {
                    setHoveredGraha(g.id);
                    feedback.play('veenaPluck', { pitch: (idx % 5) * 2 });
                  }}
                  onMouseLeave={() => setHoveredGraha(null)}
                  onFocus={() => setHoveredGraha(g.id)}
                  onBlur={() => setHoveredGraha(null)}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-2 transition-transform duration-300 hover:scale-150 focus-visible:scale-150"
                  style={{
                    left: `${xPct.toFixed(1)}%`,
                    top: `${yPct.toFixed(1)}%`,
                    animation: reduced
                      ? undefined
                      : `float ${(5 + (idx % 4) * 1.4).toFixed(1)}s ease-in-out ${(idx * 0.45).toFixed(2)}s infinite`,
                  }}
                >
                  <span
                    className="block rounded-full transition-shadow duration-300"
                    style={{
                      width: g.size,
                      height: g.size,
                      background: `radial-gradient(circle at 32% 32%, #fff8eb, ${world.accent} 65%, ${world.bg} 100%)`,
                      boxShadow: `0 0 16px ${world.accent}, 0 0 28px ${world.glow}`,
                    }}
                  />
                </Link>
              );
            })}
          </div>

          {/* Sculpted Metallic Bronze-Gold Monumental Wordmark */}
          <div className="relative z-[3] flex flex-col items-center text-center select-none">
            <p className="mb-2 font-mono text-[0.68rem] tracking-[0.26em] text-gold/80 uppercase lang-ta:font-sans lang-ta:normal-case">
              {hoveredInfo
                ? `${hoveredInfo.ta} · ${hoveredInfo.en}`
                : locale === 'ta'
                  ? 'வானமும் காலமும் · நவகிரக சுற்று'
                  : 'NINE LIGHTS · ONE LIVING SKY'}
            </p>
            <div className="flex flex-wrap items-baseline justify-center gap-x-5">
              <span
                className="font-tamil-serif text-[clamp(4.4rem,14vw,12rem)] leading-[0.88] font-semibold tracking-normal text-transparent transition-[filter] duration-500 hover:brightness-115"
                style={{
                  backgroundImage:
                    'linear-gradient(172deg, #fff5dc 0%, #edc46e 28%, #c99642 56%, #593514 86%, #1f140a 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  filter: 'drop-shadow(0 12px 34px rgb(201 150 66 / 0.22))',
                }}
              >
                நாழி
              </span>
              {locale === 'en' && (
                <span
                  className="font-display text-[clamp(3.6rem,11vw,9.5rem)] leading-[0.88] tracking-[-0.03em] text-transparent"
                  style={{
                    backgroundImage:
                      'linear-gradient(172deg, #f2e8d5 0%, #c99642 45%, #3d240f 92%)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                  }}
                >
                  {brandName}
                </span>
              )}
            </div>
          </div>

          {/* Interactive Kolam Seal + Return to Dawn Brass Crest */}
          <div className="relative z-[4] mt-12 flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => {
                setKolamSeed((s) => s + 27);
                feedback.play('kolamDraw');
              }}
              className="group chola-bevel-sm inline-flex cursor-pointer items-center gap-3 border border-line-strong bg-bg/75 px-4 py-2 text-xs text-ink-soft backdrop-blur-sm transition-[border-color,color,transform] duration-200 hover:border-gold hover:text-gold-bright active:scale-[0.97]"
            >
              <SikkuKolam
                size={3}
                kind="diamond"
                seed={kolamSeed}
                kaaviAccent
                strokeWidth={1.6}
                className="size-8 text-kolam transition-transform duration-500 group-hover:rotate-45"
              />
              <span>{kolamLabel}</span>
            </button>

            <button
              type="button"
              onClick={scrollTop}
              className="chola-bevel-sm inline-flex cursor-pointer items-center gap-2 border border-gold/55 bg-gold/12 px-4 py-2.5 font-mono text-[0.7rem] tracking-[0.16em] text-gold-bright uppercase transition-[background-color,border-color,transform] duration-200 hover:border-gold-bright hover:bg-gold/22 active:scale-[0.96] lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case"
            >
              <ArrowUp className="size-3.5" aria-hidden />
              {backToTopLabel}
            </button>
          </div>
        </div>

        {/* 3. Layered Chola Temple Horizon Skyline + Shimmering Kaveri Reflection */}
        <svg
          viewBox="0 0 1440 150"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden
          className="pointer-events-none relative z-[1] -mx-4 mt-2 h-24 w-[calc(100%+2rem)] sm:h-32"
        >
          {/* Distant golden twilight glow along horizon */}
          <defs>
            <linearGradient id="templeSkyGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#edc46e" stopOpacity="0.14" />
              <stop offset="70%" stopColor="#161210" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#060504" stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect width="1440" height="150" fill="url(#templeSkyGlow)" />

          {/* Far Western Gopuram + Mandapam wall */}
          <path
            d="M0 124 L150 124 L158 110 L166 110 L172 96 L180 96 L185 84 L198 84 L203 96 L211 96 L217 110 L225 110 L233 124 L540 124 L540 150 L0 150 Z"
            fill="#120e0b"
            stroke="#c99642"
            strokeOpacity="0.28"
            strokeWidth="1"
          />

          {/* Central Brihadisvara-inspired Stepped Chola Vimana with Kalasam Finial */}
          <path
            d="M590 124 L610 124 L618 108 L632 108 L640 94 L654 94 L662 80 L674 80 L682 66 L692 66 L700 50 L708 50 L714 36 L720 18 L726 36 L732 50 L740 50 L748 66 L758 66 L766 80 L778 80 L786 94 L800 94 L808 108 L822 108 L830 124 L850 124 L850 150 L590 150 Z"
            fill="#16110d"
            stroke="#edc46e"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Kalasam tip glint */}
          <circle cx="720" cy="16" r="2.6" fill="#fff3d4" />

          {/* Eastern Gopuram + Pillared Prakaram Hall */}
          <path
            d="M850 124 L1175 124 L1182 108 L1192 108 L1198 92 L1208 92 L1214 78 L1232 78 L1238 92 L1248 92 L1254 108 L1264 108 L1271 124 L1440 124 L1440 150 L850 150 Z"
            fill="#120e0b"
            stroke="#c99642"
            strokeOpacity="0.28"
            strokeWidth="1"
          />

          {/* Shimmering Kaveri River horizontal light ripples */}
          <g stroke="#edc46e" strokeOpacity="0.24" strokeWidth="1" strokeDasharray="16 24">
            <line x1="80" y1="134" x2="1360" y2="134" />
            <line x1="220" y1="142" x2="1220" y2="142" strokeOpacity="0.16" />
          </g>
        </svg>
      </div>
    </div>
  );
}
