'use client';

import { localDay } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import {
  KOLAM_FAMILY_INFO,
  ORAM_VARIANTS,
  drawingAt,
  hashText,
  kolamForContext,
  makeKolamByFamily,
  strandPath,
  type KolamFamily,
  type RichKolam,
} from '@naazhi/kolam';
import { useReducedMotion } from '@naazhi/motion';
import { AdhishthanaRule, Button, DateKolam, OramKolam, Switch } from '@naazhi/ui';
import { Download, Pause, Play, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { showToast } from '@/components/ui/olai-toast';
import { useFeedback } from '@/lib/settings/use-feedback';
import './kolam.css';

const f = (v: number) => String(Math.round(v * 100) / 100);

function partialStrandPath(
  points: readonly { readonly x: number; readonly y: number }[],
  share: number,
  scale: number,
) {
  if (share <= 0) return '';
  if (share >= 0.999) {
    return `M${points.map((p) => `${f(p.x * scale)} ${f(p.y * scale)}`).join('L')}Z`;
  }
  const count = Math.max(2, Math.ceil(points.length * share));
  return `M${points
    .slice(0, count)
    .map((p) => `${f(p.x * scale)} ${f(p.y * scale)}`)
    .join('L')}`;
}

/** Interactive 8-family Tamil Kolam Studio & Daily Pulli Drawing Guide. */
export function KolamStudio({ locale, initialDate }: { locale: Locale; initialDate?: string }) {
  const t = useTranslations('kolamPage');
  const toastT = useTranslations('toast');
  const reduced = useReducedMotion();
  const feedback = useFeedback();

  const [seedText, setSeedText] = useState(() => {
    if (initialDate) return initialDate;
    if (typeof window !== 'undefined') {
      const fromUrl = new URLSearchParams(window.location.search).get('date');
      if (fromUrl && /^\d{4}-\d{2}-\d{2}$/.test(fromUrl)) return fromUrl;
    }
    return localDay(new Date(), 'Asia/Kolkata');
  });
  const [selectedFamily, setSelectedFamily] = useState<KolamFamily | 'auto'>('auto');
  const [showDots, setShowDots] = useState(true);
  const [kaavi, setKaavi] = useState(true);
  const [progress, setProgress] = useState(reduced ? 1 : 0);
  const [playing, setPlaying] = useState(!reduced);
  const svgRef = useRef<SVGSVGElement>(null);

  const kolam: RichKolam = useMemo(() => {
    const key = seedText.trim() || 'naazhi';
    if (selectedFamily === 'auto') return kolamForContext('daily', key);
    return makeKolamByFamily(selectedFamily, hashText(`${selectedFamily}:${key}`));
  }, [seedText, selectedFamily]);

  const familyMeta =
    KOLAM_FAMILY_INFO.find((item) => item.id === kolam.family) ?? KOLAM_FAMILY_INFO[0]!;

  useEffect(() => {
    if (!playing || reduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      setProgress((prev) => {
        const next = prev + dt / 7500;
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reduced]);

  const drawn = useMemo(() => drawingAt(kolam, progress), [kolam, progress]);
  const scale = 22;
  const half = (kolam.reach + 0.35) * scale;

  const replay = () => {
    feedback.play('kolamDraw');
    setProgress(0);
    setPlaying(true);
  };

  const downloadSvg = () => {
    const el = svgRef.current;
    if (!el) return;
    const blob = new Blob([el.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `naazhi-kolam-${kolam.family}-${seedText.replace(/[^a-z0-9-]/gi, '') || 'guide'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    feedback.play('tap');
    showToast(toastT('downloaded'));
  };

  const downloadPng = () => {
    const el = svgRef.current;
    if (!el) return;
    const xml = new XMLSerializer().serializeToString(el);
    const img = new Image();
    img.onload = () => {
      const size = 1080;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const g = c.getContext('2d')!;
      g.fillStyle = '#6e2014';
      g.fillRect(0, 0, size, size);
      g.drawImage(img, 90, 90, size - 180, size - 180);
      g.fillStyle = '#fff3dc';
      g.font = '600 28px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(
        `${pick(familyMeta.name, locale)} · ${kolam.formula} · naazhi.now`,
        size / 2,
        size - 36,
      );
      c.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `naazhi-kolam-${seedText.replace(/[^a-z0-9-]/gi, '') || 'guide'}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    feedback.play('tap');
    showToast(toastT('downloaded'));
  };

  return (
    <div className="space-y-16">
      {/* Main interactive stage */}
      <section className="ks-stage">
        <div className="ks-canvas-card">
          <svg
            ref={svgRef}
            viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`}
            fill="none"
            className="ks-svg"
            role="img"
            aria-label={pick(familyMeta.name, locale)}
          >
            {kaavi && kolam.kaavi && drawn.done && (
              <g
                stroke="#d25233"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.86"
              >
                {kolam.kaavi.map((s, i) => (
                  <path key={`k-${i}`} d={strandPath(s, scale)} />
                ))}
              </g>
            )}
            {showDots && (
              <g fill="#fff3dc">
                {kolam.dots.slice(0, drawn.dots).map((d, i) => (
                  <circle key={i} cx={f(d.x * scale)} cy={f(d.y * scale)} r="2.2" />
                ))}
              </g>
            )}
            <g stroke="#fff8ea" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              {kolam.strands.map((s, i) => {
                const d = partialStrandPath(s.points, drawn.strands[i] ?? 0, scale);
                return d ? <path key={i} d={d} /> : null;
              })}
            </g>
            {kolam.accents && drawn.done && (
              <g fill="#ffcf6b">
                {kolam.accents.map((p, i) => (
                  <circle key={`a-${i}`} cx={f(p.x * scale)} cy={f(p.y * scale)} r="3.2" />
                ))}
              </g>
            )}
            {!drawn.done && progress > 0 && (
              <g transform={`translate(${f(drawn.hand.x * scale)} ${f(drawn.hand.y * scale)})`}>
                <circle r="6" fill="#ffcf6b" opacity="0.34" />
                <circle r="2.8" fill="#fff8ea" />
              </g>
            )}
          </svg>
        </div>

        <div className="ks-controls">
          <div className="space-y-2">
            <h2 className="font-display text-3xl text-ink">{pick(familyMeta.name, locale)}</h2>
            <p className="text-ink-soft">{pick(familyMeta.note, locale)}</p>
            <p className="ks-meta">
              <span>{kolam.formula}</span> · <span>{t('dots', { n: kolam.dots.length })}</span> ·{' '}
              <span>{t('strands', { n: kolam.strands.length })}</span>
            </p>
          </div>

          <div className="ks-player">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  if (progress >= 1) replay();
                  else setPlaying((p) => !p);
                }}
              >
                {playing ? (
                  <>
                    <Pause className="size-4" aria-hidden /> {t('pause')}
                  </>
                ) : (
                  <>
                    <Play className="size-4" aria-hidden /> {t('resume')}
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" onClick={replay}>
                <RotateCcw className="size-4" aria-hidden /> {t('replay')}
              </Button>
            </div>

            <label className="block space-y-1">
              <span className="text-sm text-ink-soft">{t('scrubLabel')}</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => {
                  setPlaying(false);
                  setProgress(Number(e.target.value) / 100);
                }}
                className="w-full accent-[var(--nz-gold)]"
              />
            </label>
          </div>

          <div className="space-y-3 border-t border-line pt-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold text-ink">{t('seedLabel')}</span>
              <input
                type="text"
                value={seedText}
                onChange={(e) => {
                  setSeedText(e.target.value);
                  setProgress(1);
                  setPlaying(false);
                }}
                placeholder="2027-01-15"
                className="ks-input"
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <Switch label={t('showDots')} checked={showDots} onCheckedChange={setShowDots} />
              <Switch label={t('kaavi')} checked={kaavi} onCheckedChange={setKaavi} />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-line pt-4">
            <Button type="button" variant="outline" onClick={downloadPng}>
              <Download className="size-4" aria-hidden /> {t('downloadPng')}
            </Button>
            <Button type="button" variant="outline" onClick={downloadSvg}>
              <Download className="size-4" aria-hidden /> {t('downloadSvg')}
            </Button>
          </div>
        </div>
      </section>

      {/* Gallery of all 8 Tamil kolam families */}
      <section className="space-y-6">
        <AdhishthanaRule label={t('allFamilies')} />
        <div className="ks-gallery">
          {KOLAM_FAMILY_INFO.filter((x) => x.id !== 'oram-frieze').map((item) => {
            const active =
              selectedFamily === item.id || (selectedFamily === 'auto' && kolam.family === item.id);
            return (
              <button
                key={item.id}
                type="button"
                className="ks-card nz-panel"
                data-active={active || undefined}
                onClick={() => {
                  feedback.play('kolamDraw');
                  setSelectedFamily(item.id);
                  setProgress(reduced ? 1 : 0);
                  setPlaying(!reduced);
                }}
              >
                <DateKolam
                  family={item.id}
                  date={seedText || '2027-01-01'}
                  kaavi={kaavi}
                  accents
                  className="size-36 text-kolam"
                />
                <b>{pick(item.name, locale)}</b>
                <small>{pick(item.note, locale)}</small>
              </button>
            );
          })}
        </div>
      </section>

      {/* Six threshold Oram & Thoranam border friezes */}
      <section className="space-y-6">
        <AdhishthanaRule label={t('bordersTitle')} />
        <p className="max-w-2xl text-ink-soft">{t('bordersLead')}</p>
        <div className="space-y-4">
          {ORAM_VARIANTS.map((variant) => (
            <div key={variant} className="ks-border-row nz-panel">
              <span className="text-sm font-semibold text-gold-bright">{variant}</span>
              <OramKolam variant={variant} repeats={12} className="h-10 w-full text-kolam" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
