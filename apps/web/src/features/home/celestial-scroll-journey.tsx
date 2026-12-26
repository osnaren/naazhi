'use client';

import { useAudio } from '@naazhi/audio/react';
import { computeNaazhigai, sirupozhudhuFromNaazhigai, type NaazhigaiReading } from '@naazhi/core';
import { toTamilNumerals } from '@naazhi/i18n';
import {
  gsap,
  Magnetic,
  ScrollTrigger,
  SplitText,
  useGSAP,
  useReducedMotion,
} from '@naazhi/motion';
import {
  detectViewportProfile,
  resolvePose,
  supportsWebGL,
  useDirectorStore,
  useStage,
} from '@naazhi/three';
import {
  AdhishthanaRule,
  Button,
  buttonClasses,
  cn,
  Container,
  GRAHA_WORLDS,
  SikkuKolam,
} from '@naazhi/ui';
import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useFeedback } from '@/lib/settings/use-feedback';

const DirectorView = dynamic(() => import('@naazhi/three/director'), { ssr: false });
const noopSubscribe = () => () => {};
const TICKS_60 = Array.from({ length: 60 }, (_, i) => i);

/**
 * Continuous Scroll-Driven 3D Choreography spanning Acts I, II, and III.
 *
 * Uses one shared WebGL <StageCanvas> (<DirectorScene />) driven by GSAP ScrollTrigger:
 *  - Act I (Eclipse -> First Light): Scrolling parts Rahu's obsidian shadow off the live 3D
 *    GLSL Sun, blooms the solar corona, and traces the threshold Sikku Kolam stroke-by-stroke.
 *  - Act II (The Nine Lights — Pinned Scroll Flight): The live 3D planet physically glides across
 *    the stage (right -> left -> right arc), rotates continuously on scroll, and morphs through
 *    all 9 Grahas while shifting the entire sanctum's Per-Graha Colour World and carved Tamil
 *    backdrop. Clicking any graha pill smoothly scrolls to that planet's beat!
 *  - Act III (Madras 1869 Brass Astrolabe): Seamless hand-off into the procedural metallic PBR
 *    3D BrassAstrolabe3D (60 Naazhigai + 27 Nakshatras + Copper Naazhi Vattil water bowl) turning
 *    through the Tamil day as you scroll.
 *
 * On no-WebGL or reduced-motion devices, crisp SVG/portrait fallbacks render automatically.
 */
export function CelestialScrollJourney({ grahas }: { grahas: readonly GrahaCard[] }) {
  const t = useTranslations('home');
  const a1 = useTranslations('home.acts.act1');
  const a2 = useTranslations('home.acts.act2');
  const a3 = useTranslations('home.acts.act3');
  const nt = useTranslations('naazhigai');
  const locale = useLocale();
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const audio = useAudio();

  const webgl = useSyncExternalStore(noopSubscribe, supportsWebGL, () => false);
  const stageReady = useStage((s) => s.ready);
  const directorLive = webgl && stageReady && !reduced;

  const containerRef = useRef<HTMLDivElement>(null);
  const act1Ref = useRef<HTMLElement>(null);
  const act2Ref = useRef<HTMLElement>(null);
  const act3Ref = useRef<HTMLElement>(null);
  const act2TriggerRef = useRef<ScrollTrigger | null>(null);

  const [dawn, setDawn] = useState(0.14);
  const [grahaIdx, setGrahaIdx] = useState(0);
  const [naazhigai, setNaazhigai] = useState(14);
  const [liveReading, setLiveReading] = useState<NaazhigaiReading | null>(null);

  const lastGrahaIdxRef = useRef(0);
  const lastWaterBucketRef = useRef(2);
  const manualDawnOverride = useRef(false);

  const activeGraha = grahas[grahaIdx] ?? grahas[0]!;
  const activeWorld = GRAHA_WORLDS[activeGraha.id];
  const period = sirupozhudhuFromNaazhigai(naazhigai);

  // Live Tamil Naazhigai clock for Act I header badge
  useEffect(() => {
    const refresh = () => setLiveReading(computeNaazhigai(new Date()));
    refresh();
    const id = window.setInterval(refresh, 8000);
    return () => window.clearInterval(id);
  }, []);

  // Activate/deactivate the shared WebGL DirectorScene cleanly on mount/unmount
  useEffect(() => {
    const store = useDirectorStore.getState();
    store.setReducedMotion(reduced);
    if (!directorLive) {
      store.deactivate();
      return;
    }

    const profile = detectViewportProfile(window.innerWidth, window.innerHeight);
    const heroPose = resolvePose(
      {
        desktop: { eclipseX: 1.48, eclipseY: -0.16, eclipseScale: 1.06, cameraZ: 7.4 },
        phone: { eclipseX: 0, eclipseY: 0.92, eclipseScale: 0.78, cameraZ: 8.6 },
        shortPhone: { eclipseX: 0, eclipseY: 0.82, eclipseScale: 0.7, cameraZ: 8.8 },
      },
      profile,
    );

    store.activate({
      ...heroPose,
      dawn: 0.14,
      eclipseOpacity: 1,
      grahaOpacity: 0,
      astrolabeOpacity: 0,
      motesOpacity: 0.7,
    });
    store.setGraha(grahas[0]!.id, GRAHA_WORLDS[grahas[0]!.id].rim);

    return () => {
      useDirectorStore.getState().deactivate();
    };
  }, [directorLive, reduced, grahas]);

  // Master GSAP ScrollTrigger choreography across Acts I, II, and III
  useGSAP(
    () => {
      if (reduced || !act1Ref.current || !act2Ref.current || !act3Ref.current) return;

      const profile = detectViewportProfile(window.innerWidth, window.innerHeight);
      const isDesktop = profile === 'desktop';

      // Initial entrance for Act I typography
      gsap.from('[data-act1-fade]', {
        y: 20,
        opacity: 0,
        duration: 1.0,
        delay: 0.2,
        stagger: 0.08,
        ease: 'expo.out',
      });

      // -----------------------------------------------------------------------
      // ACT I SCROLL: Eclipse parts as you scroll down & drifts toward Act II
      // -----------------------------------------------------------------------
      ScrollTrigger.create({
        trigger: act1Ref.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          // Scrub dawn from 0.14 -> 1.0 over the first 68% of Act I
          const d = Math.min(1, 0.14 + p * 1.3);
          if (!manualDawnOverride.current) {
            setDawn(d);
          }

          if (!useDirectorStore.getState().active) return;

          // Fade eclipse smoothly into Act II near the end of Act I
          const fadeOut = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.26) : 1;
          useDirectorStore.getState().setTarget({
            dawn: manualDawnOverride.current ? dawn : d,
            eclipseOpacity: fadeOut,
            eclipseX: isDesktop ? 1.48 - p * 0.65 : 0,
            eclipseY: isDesktop ? -0.16 + p * 0.55 : 0.92 + p * 0.85,
            eclipseScale: isDesktop ? 1.06 - p * 0.22 : 0.78 - p * 0.18,
            lightX: -6 + d * 10,
            lightY: 2.8 + d * 2.4,
            lightZ: 6.5,
            motesOpacity: 0.7 * fadeOut + 0.35 * (1 - fadeOut),
          });
        },
      });

      // -----------------------------------------------------------------------
      // ACT II SCROLL: Pinned 3D Planet Flight, Rotation & 9-Graha Morph!
      // -----------------------------------------------------------------------
      act2TriggerRef.current = ScrollTrigger.create({
        trigger: act2Ref.current,
        start: 'top top',
        end: isDesktop ? '+=2600' : '+=1800',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress;
          // Cycle smoothly across all 9 Grahas (0..8) as user scrolls
          const nextIdx = Math.min(grahas.length - 1, Math.floor(p * grahas.length));
          if (nextIdx !== lastGrahaIdxRef.current) {
            lastGrahaIdxRef.current = nextIdx;
            setGrahaIdx(nextIdx);
            const g = grahas[nextIdx]!;
            useDirectorStore.getState().setGraha(g.id, GRAHA_WORLDS[g.id].rim);
            feedback.play('tick', { pitch: (nextIdx % 5) * 2 });
          }

          if (!useDirectorStore.getState().active) return;

          // Smooth sine-arc flight across the right/center stage + continuous 3D spin
          const localPhase = (p * grahas.length) % 1;
          // Slight dip in scale right at morph hand-off so switching planets feels weightless
          const morphPulse = 1 - 0.12 * Math.exp(-Math.pow((localPhase - 0.04) / 0.08, 2));
          const enterFade = Math.min(1, p / 0.06);
          const exitFade = p > 0.93 ? Math.max(0, 1 - (p - 0.93) / 0.07) : 1;
          const visibility = Math.min(enterFade, exitFade);

          // Dynamic light orbits slowly around the planet as you scroll!
          const lightAngle = -0.85 + p * Math.PI * 1.4;

          useDirectorStore.getState().setTarget({
            eclipseOpacity: 0,
            astrolabeOpacity: 0,
            grahaOpacity: visibility,
            grahaX: isDesktop ? 1.52 + Math.sin(p * Math.PI * 2) * 0.28 : 0,
            grahaY: isDesktop ? Math.cos(p * Math.PI * 3) * 0.22 : 0.95,
            grahaZ: Math.sin(p * Math.PI) * 0.45,
            grahaScale: (isDesktop ? 1.24 : 0.78) * morphPulse,
            grahaYaw: p * Math.PI * 5.2,
            lightX: Math.cos(lightAngle) * 8,
            lightY: 2.6 + Math.sin(p * Math.PI * 2) * 2.2,
            lightZ: 6.8,
            lightIntensity: 3.3,
            motesOpacity: 0.6,
          });
        },
        onLeave: () => {
          useDirectorStore.getState().setTarget({ grahaOpacity: 0 });
        },
        onLeaveBack: () => {
          useDirectorStore.getState().setTarget({ grahaOpacity: 0, eclipseOpacity: 1 });
        },
      });

      // -----------------------------------------------------------------------
      // ACT III SCROLL: Gleaming PBR 3D Brass Astrolabe turns through 60 Naazhigai
      // -----------------------------------------------------------------------
      ScrollTrigger.create({
        trigger: act3Ref.current,
        start: 'top 78%',
        end: 'bottom 22%',
        scrub: 0.5,
        onUpdate: (self) => {
          const p = self.progress;
          const nextNaazhi = Math.max(1, Math.min(60, Math.round(1 + p * 59)));
          setNaazhigai(nextNaazhi);
          const bucket = Math.floor(nextNaazhi / 10);
          if (bucket !== lastWaterBucketRef.current) {
            lastWaterBucketRef.current = bucket;
            feedback.play('waterDrop', { pitch: (bucket % 5) * 2 });
          }

          if (!useDirectorStore.getState().active) return;

          const enter = Math.min(1, p / 0.16);
          const exit = p > 0.84 ? Math.max(0, 1 - (p - 0.84) / 0.16) : 1;
          const op = Math.min(enter, exit);

          useDirectorStore.getState().setTarget({
            eclipseOpacity: 0,
            grahaOpacity: 0,
            astrolabeOpacity: op,
            astrolabeX: isDesktop ? -1.45 : 0,
            astrolabeY: isDesktop ? 0.02 : 0.92,
            astrolabeScale: isDesktop ? 0.96 : 0.62,
            astrolabeAngle: p * Math.PI * 2,
            astrolabeTilt: 0.52 - Math.sin(p * Math.PI) * 0.24,
            lightX: -5 + p * 10,
            lightY: 5,
            lightZ: 7,
            motesOpacity: 0.5 * op,
          });
        },
        onLeave: () => {
          // Cleanly sleep the DirectorScene before Act IV's Panai Olai surface arrives
          useDirectorStore.getState().setTarget({
            eclipseOpacity: 0,
            grahaOpacity: 0,
            astrolabeOpacity: 0,
            motesOpacity: 0,
          });
        },
        onLeaveBack: () => {
          useDirectorStore.getState().setTarget({ astrolabeOpacity: 0 });
        },
      });
    },
    { scope: containerRef, dependencies: [reduced, grahas.length] },
  );

  // Jump cleanly to any specific graha beat inside the pinned Act II timeline
  const jumpToGraha = (idx: number) => {
    setGrahaIdx(idx);
    lastGrahaIdxRef.current = idx;
    const g = grahas[idx]!;
    useDirectorStore.getState().setGraha(g.id, GRAHA_WORLDS[g.id].rim);
    feedback.play('tap');

    const st = act2TriggerRef.current;
    if (st && !reduced) {
      const targetProgress = (idx + 0.35) / grahas.length;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  // Manual toggle/scrub for Act I Eclipse button & slider
  const setManualDawn = (val: number) => {
    manualDawnOverride.current = true;
    setDawn(val);
    useDirectorStore.getState().setTarget({ dawn: val });
  };

  const toggleEclipse = () => {
    const target = dawn > 0.55 ? 0.14 : 0.96;
    feedback.play(target > 0.5 ? 'flameCatch' : 'waterDrop');
    if (target > 0.5) window.setTimeout(() => feedback.play('kolamDraw'), 240);
    setManualDawn(target);
  };

  const toggleSound = async () => {
    if (audio.enabled) {
      audio.disable();
    } else {
      await audio.enable();
      audio.setScene('temple');
      feedback.play('flameCatch');
    }
  };

  const pct = Math.round(dawn * 100);
  const clockDisplay = liveReading
    ? locale === 'ta'
      ? `${toTamilNumerals(liveReading.naazhigai)} ${nt('unit')} · ${nt(`sirupozhudhu.${liveReading.sirupozhudhu}`)}`
      : `${toTamilNumerals(liveReading.naazhigai)} · ${liveReading.naazhigai} / 60 ${nt('unit')} · ${nt(`sirupozhudhu.${liveReading.sirupozhudhu}`)}`
    : nt('live');

  return (
    <div ref={containerRef} className="relative">
      {directorLive && <DirectorView />}
      {/* =====================================================================
          ACT I — ECLIPSE -> FIRST LIGHT & LIVE NAAZHIGAI THRESHOLD
         ===================================================================== */}
      <section
        id="act-1"
        ref={act1Ref}
        className="relative overflow-hidden pt-24 pb-20 sm:pt-28 lg:min-h-[105svh] lg:pb-24"
        style={{
          background: `radial-gradient(ellipse 76% 64% at 68% 46%, rgb(201 150 66 / ${(0.11 + dawn * 0.14).toFixed(2)}), var(--nz-bg) 72%)`,
        }}
      >
        <div
          aria-hidden
          className="pulli-lattice pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_62%_58%_at_58%_48%,black_15%,transparent_78%)] opacity-45"
        />
        {!reduced && (
          <div
            aria-hidden
            className="pillar-shadows pointer-events-none absolute -inset-16 opacity-38"
          />
        )}

        {/* Monumental stone-carved Tamil backdrop layered behind the 3D eclipse */}
        <p
          aria-hidden
          className="stone-carved pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 font-tamil-serif text-[clamp(8rem,25vw,24rem)] leading-none whitespace-nowrap select-none"
        >
          நாழி
        </p>

        <Container
          size="wide"
          className="relative z-[2] grid items-center gap-10 lg:min-h-[calc(100svh-8.5rem)] lg:grid-cols-12"
        >
          {/* Left lane: Copy, Live Naazhigai pill, & CTAs */}
          <div className="order-2 space-y-7 lg:order-1 lg:col-span-6 lg:pr-6">
            <div data-act1-fade className="flex flex-wrap items-center gap-3">
              <Link
                href="/today"
                className="chola-bevel-sm inline-flex items-center gap-2.5 border border-line-strong bg-surface/80 px-3.5 py-1.5 font-mono text-[0.7rem] tracking-[0.14em] text-ink-soft uppercase transition-colors hover:border-gold lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case"
              >
                <span className="size-1.5 rotate-45 bg-kungumam shadow-[0_0_8px_var(--nz-kungumam)]" />
                <span className="text-gold-bright">{clockDisplay}</span>
              </Link>

              <button
                type="button"
                onClick={toggleSound}
                className="chola-bevel-sm inline-flex cursor-pointer items-center gap-2 border border-line bg-surface/65 px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-gold hover:text-gold-bright"
              >
                {audio.enabled ? (
                  <Volume2 className="size-3.5 text-gold-bright" aria-hidden />
                ) : (
                  <VolumeX className="size-3.5 text-muted" aria-hidden />
                )}
                {audio.enabled ? a1('soundActive') : a1('enterSound')}
              </button>
            </div>

            <h1 className="font-display text-[clamp(3rem,6.4vw,6.6rem)] leading-[0.94] tracking-[-0.025em] text-balance text-ink lang-ta:text-[clamp(2rem,3.6vw,3.6rem)] lang-ta:leading-[1.24]">
              <SplitText text={t('title')} by="words" immediate delay={0.12} lang={locale} />
            </h1>

            <p
              data-act1-fade
              className="max-w-xl text-[1.06rem] leading-relaxed text-pretty text-ink-soft sm:text-[1.15rem]"
            >
              {t('lead')}
            </p>

            <p
              data-act1-fade
              className="max-w-lg border-l-2 border-gold/60 pl-4 text-sm leading-relaxed text-muted"
            >
              {a1('heritageNote')}
            </p>

            <div data-act1-fade className="flex flex-wrap items-center gap-3.5 pt-1">
              <Magnetic>
                <Button
                  size="lg"
                  onClick={toggleEclipse}
                  icon={<Sparkles className="size-4" aria-hidden />}
                >
                  {a1('partEclipse')}
                </Button>
              </Magnetic>
              <Link
                href="/numerology"
                className={buttonClasses({ variant: 'kolam', size: 'lg' })}
                onClick={() => feedback.play('tap')}
              >
                {t('ctaPrimary')}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>

            {/* Threshold Kolam + Scrub Control cleanly docked under left column on desktop */}
            <div
              data-act1-fade
              className="chola-bevel-sm flex max-w-lg items-center gap-4 border border-line bg-surface/80 px-4 py-3"
            >
              <div className="w-14 shrink-0" style={{ opacity: 0.4 + dawn * 0.6 }}>
                <SikkuKolam
                  size={5}
                  kind="diamond"
                  seed={108}
                  progress={Math.max(0.25, dawn)}
                  kaaviAccent
                  strokeWidth={1.6}
                  className="h-auto w-full text-kolam"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-[0.65rem] tracking-[0.14em] text-ink-soft uppercase lang-ta:font-sans lang-ta:text-xs lang-ta:normal-case">
                  <span className="truncate">{a1('totality')}</span>
                  <span className="text-gold-bright">{pct}%</span>
                  <span className="truncate">{a1('firstLight')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={pct}
                  aria-label={a1('partEclipse')}
                  onChange={(e) => setManualDawn(Number(e.target.value) / 100)}
                  className="h-1.5 w-full cursor-ew-resize accent-gold"
                />
              </div>
            </div>
          </div>

          {/* Right lane (top on phones): 3D WebGL Eclipse Stage Window + SVG Fallback */}
          <div className="order-1 mx-auto w-full max-w-[min(76vw,21rem)] lg:order-2 lg:col-span-6 lg:max-w-[30rem]">
            <div className="relative mx-auto aspect-square w-full select-none">
              {/* Crisp 60-Naazhigai Brass Astrolabe Ring frames the live 3D WebGL Sun/Rahu */}
              <svg
                viewBox="0 0 400 400"
                fill="none"
                aria-hidden
                className="pointer-events-none absolute inset-0 size-full text-gold/70"
              >
                <g
                  className={
                    reduced ? undefined : 'origin-center animate-[spin_210s_linear_infinite]'
                  }
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="192"
                    stroke="currentColor"
                    strokeOpacity="0.4"
                    strokeWidth="0.9"
                  />
                  <circle
                    cx="200"
                    cy="200"
                    r="172"
                    stroke="currentColor"
                    strokeOpacity="0.2"
                    strokeWidth="0.6"
                    strokeDasharray="2 6"
                  />
                  {TICKS_60.map((i) => {
                    const major = i % 5 === 0;
                    return (
                      <line
                        key={i}
                        x1="200"
                        y1="8"
                        x2="200"
                        y2={major ? 22 : 14}
                        stroke="currentColor"
                        strokeOpacity={major ? 0.75 : 0.28}
                        strokeWidth={major ? 1.25 : 0.7}
                        transform={`rotate(${i * 6} 200 200)`}
                      />
                    );
                  })}
                </g>
              </svg>

              {/* Fallback 2D Eclipse (auto-hides once live 3D WebGL DirectorScene is active) */}
              <div
                className={cn(
                  'absolute inset-0 transition-opacity duration-700',
                  directorLive ? 'pointer-events-none opacity-0' : 'opacity-100',
                )}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-[14%] rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, #fff8e2 0%, #ffd28a 34%, #ff8c34 56%, transparent 74%)',
                    filter: `blur(${(14 - dawn * 6).toFixed(1)}px)`,
                    opacity: 0.78 + dawn * 0.22,
                  }}
                />
                <button
                  type="button"
                  onClick={toggleEclipse}
                  aria-label={a1('partEclipse')}
                  className="absolute inset-[22%] cursor-pointer overflow-hidden rounded-full border-0 p-0"
                  style={{
                    background:
                      'radial-gradient(circle at 38% 36%, #fffdf4 0%, #ffe097 26%, #ff8c34 68%, #9e350e 100%)',
                  }}
                >
                  <span
                    aria-hidden
                    className="absolute -inset-px rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle at 46% 46%, #050406 66%, #130f1a 92%, #2b1c30 100%)',
                      transform: `translate(${(dawn * 96).toFixed(1)}%, ${(-dawn * 28).toFixed(1)}%)`,
                    }}
                  />
                </button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          ACT II — THE NINE LIGHTS (PINNED SCROLL-DRIVEN 3D PLANET MORPH FLIGHT)
         ===================================================================== */}
      <section
        id="act-2"
        ref={act2Ref}
        className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-16 transition-[background] duration-500 sm:py-20"
        style={{
          background: `radial-gradient(ellipse 68% 68% at 72% 50%, ${activeWorld.glow}, ${activeWorld.bg} 72%)`,
        }}
      >
        <p
          aria-hidden
          key={`carved-${activeGraha.id}`}
          className="stone-carved pointer-events-none absolute top-1/2 right-4 z-0 -translate-y-1/2 font-tamil-serif text-[clamp(5.5rem,18vw,17rem)] leading-none whitespace-nowrap select-none"
        >
          {activeGraha.tamil}
        </p>

        <Container size="wide" className="relative z-[2] space-y-10">
          <AdhishthanaRule numeral={a2('numeral')} label={a2('eyebrow')} />

          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left lane: Editorial Story + Active Scroll-Morphing Graha Card */}
            <div className="order-2 space-y-6 lg:order-1 lg:col-span-6">
              <div className="space-y-3">
                <h2 className="font-display text-[clamp(2.2rem,4.6vw,4.2rem)] leading-[0.98] text-balance text-ink lang-ta:text-[clamp(1.75rem,3.4vw,3rem)] lang-ta:leading-[1.22]">
                  {a2('title')}
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-ink-soft sm:text-base">
                  {a2('body')}
                </p>
              </div>

              <div
                key={activeGraha.id}
                className="animate-[fade-up_420ms_cubic-bezier(0.23,1,0.32,1)_both] space-y-3 border-l-2 pl-5"
                style={{ borderColor: activeWorld.accent }}
              >
                <p
                  className="font-mono text-xs tracking-[0.18em] uppercase lang-ta:font-sans lang-ta:normal-case"
                  style={{ color: activeWorld.rim }}
                >
                  {toTamilNumerals(activeGraha.number)} / 09 · {activeGraha.weekday ?? t('shadow')}
                </p>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h3 className="font-display text-4xl text-ink sm:text-5xl">{activeGraha.name}</h3>
                  <span className="font-tamil-serif text-xl text-gold-bright/90">
                    {activeGraha.alt}
                  </span>
                  <span className="glyph text-2xl" style={{ color: activeWorld.accent }}>
                    {activeGraha.glyph}
                  </span>
                </div>
                <p className="max-w-md font-display text-xl text-ink/90 italic lang-ta:not-italic">
                  {activeGraha.epithet}
                </p>
                <p className="max-w-lg text-sm leading-relaxed text-ink-soft">
                  {activeGraha.summary}
                </p>
              </div>

              {/* 9 Graha Jump Pills (click to jump smoothly to any planet's scroll beat) */}
              <div role="tablist" aria-label={a2('eyebrow')} className="flex flex-wrap gap-1.5">
                {grahas.map((g, i) => {
                  const gw = GRAHA_WORLDS[g.id];
                  const isOn = i === grahaIdx;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="tab"
                      aria-selected={isOn}
                      onClick={() => jumpToGraha(i)}
                      className={cn(
                        'chola-bevel-sm inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1.5 text-xs transition-[border-color,background-color,color,transform] duration-200 active:scale-[0.96]',
                        isOn
                          ? 'bg-surface-strong text-ink'
                          : 'border-line bg-bg/45 text-ink-soft hover:border-line-strong hover:text-ink',
                      )}
                      style={isOn ? { borderColor: gw.accent } : undefined}
                    >
                      <span
                        aria-hidden
                        className="size-2 rounded-full"
                        style={{ backgroundColor: gw.accent }}
                      />
                      <span>{g.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href={`/grahas/${activeGraha.id}`}
                  className={buttonClasses({ variant: 'primary', size: 'md' })}
                  onClick={() => feedback.play('tap')}
                >
                  {a2('stepIn', { graha: activeGraha.name })}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link
                  href="/grahas"
                  className={buttonClasses({ variant: 'kolam', size: 'md' })}
                  onClick={() => feedback.play('tap')}
                >
                  {a2('allNine')}
                </Link>
              </div>
            </div>

            {/* Right lane (top on phones): Clear Stage Window for the Flying 3D Director Planet */}
            <div className="order-1 mx-auto w-full max-w-[min(70vw,19rem)] lg:order-2 lg:col-span-6 lg:max-w-[30rem]">
              <div className="relative aspect-square">
                {/* Fallback portrait shown only when WebGL DirectorScene is inactive/reduced */}
                <div
                  className={cn(
                    'absolute inset-[10%] flex items-center justify-center transition-opacity duration-700',
                    directorLive ? 'pointer-events-none opacity-0' : 'opacity-100',
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- static pre-baked portrait */}
                  <img
                    src={`/portraits/${activeGraha.id}.webp`}
                    alt={activeGraha.name}
                    className="size-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          ACT III — MEASURE THE SKY (MADRAS 1869 · 3D PBR BRASS ASTROLABE)
         ===================================================================== */}
      <section
        id="act-3"
        ref={act3Ref}
        className="relative flex min-h-[92svh] flex-col justify-center overflow-hidden bg-bg-deep py-20 sm:py-28"
      >
        <Container size="wide" className="relative z-[2] space-y-12">
          <AdhishthanaRule numeral={a3('numeral')} label={a3('eyebrow')} />

          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left lane (top on phones): Clear Stage Window for the 3D PBR Brass Astrolabe */}
            <div className="mx-auto w-full max-w-[min(78vw,22rem)] lg:col-span-6 lg:max-w-[30rem]">
              <div className="relative aspect-square">
                {/* Subtle golden crosshair framing the 3D PBR BrassAstrolabe3D */}
                <svg
                  viewBox="0 0 360 360"
                  fill="none"
                  aria-hidden
                  className="pointer-events-none absolute inset-0 size-full text-gold/25"
                >
                  <circle cx="180" cy="180" r="172" stroke="currentColor" strokeDasharray="3 7" />
                  <line
                    x1="180"
                    y1="6"
                    x2="180"
                    y2="24"
                    stroke="var(--nz-kungumam)"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Fallback SVG Astrolabe when WebGL DirectorScene is off */}
                {!directorLive && (
                  <svg
                    viewBox="0 0 360 360"
                    fill="none"
                    aria-hidden
                    className="size-full"
                    style={{
                      transform: `rotate(${-((naazhigai - 1) * 6)}deg)`,
                      transition: 'transform 180ms ease-out',
                    }}
                  >
                    <circle cx="180" cy="180" r="154" stroke="#edc46e" strokeWidth="3.5" />
                    <circle
                      cx="180"
                      cy="180"
                      r="112"
                      stroke="#c99642"
                      strokeOpacity="0.55"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx="180"
                      cy="180"
                      r="60"
                      fill="#9f4e2a"
                      fillOpacity="0.35"
                      stroke="#edc46e"
                      strokeWidth="1.5"
                    />
                  </svg>
                )}
              </div>
            </div>

            {/* Right lane: Madras 1869 Thirukanitham Story + Live Scroll-Synced Naazhigai Meter */}
            <div className="space-y-7 lg:col-span-6">
              <h2 className="font-display text-[clamp(2.3rem,4.8vw,4.4rem)] leading-[0.98] text-balance text-ink lang-ta:text-[clamp(1.85rem,3.6vw,3.1rem)] lang-ta:leading-[1.22]">
                {a3('title')}
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-pretty text-ink-soft sm:text-lg">
                {a3('body')}
              </p>

              <div className="chola-bevel-sm space-y-3 border border-line bg-surface/80 p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-mono text-xs tracking-[0.16em] text-gold-bright uppercase lang-ta:font-sans lang-ta:normal-case">
                    {a3('dialHint', {
                      n: naazhigai,
                      period: nt(`sirupozhudhu.${period}`),
                    })}
                  </span>
                  <span className="font-tamil-serif text-2xl text-gold">
                    {toTamilNumerals(naazhigai)} / ௬௦
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={60}
                  value={naazhigai}
                  aria-label={a3('scrubLabel')}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setNaazhigai(v);
                    useDirectorStore.getState().setTarget({
                      astrolabeAngle: ((v - 1) / 60) * Math.PI * 2,
                    });
                  }}
                  className="h-1.5 w-full cursor-ew-resize accent-gold"
                />
              </div>

              <div className="flex flex-wrap gap-3.5">
                <Link
                  href="/today"
                  className={buttonClasses({ variant: 'primary', size: 'md' })}
                  onClick={() => feedback.play('tap')}
                >
                  {nt('live')}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link
                  href="/learn/history-of-tamil-astrology"
                  className={buttonClasses({ variant: 'kolam', size: 'md' })}
                  onClick={() => feedback.play('tap')}
                >
                  {a3('historyCta')}
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
