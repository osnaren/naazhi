import type { Locale } from '@naazhi/i18n';
import { ImageResponse } from 'next/og';
import { loadGoogleFont } from './fonts';

export const OG_SIZE = { width: 1200, height: 630 } as const;

export interface OgCardProps {
  locale: Locale;
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** A large number drawn on the right, e.g. "9". Digits and letters only. */
  mark?: string;
  /** A glowing planet orb drawn on the right, in the graha's colours. */
  orb?: { base: string; glow: string };
  accent?: string;
}

/** The shared Open Graph card: night sky, gold rings, big title in the page's language. */
export async function ogCard({
  locale,
  eyebrow,
  title,
  subtitle,
  mark,
  orb,
  accent = '#e8c27a',
}: OgCardProps) {
  const text = `${eyebrow}${title}${subtitle ?? ''}${mark ?? ''}Naazhi நாழி`;
  const [display, sans, tamilDisplay, tamilSans] = await Promise.all([
    loadGoogleFont('Fraunces', 400, text),
    loadGoogleFont('Inter', 500, text),
    locale === 'ta' ? loadGoogleFont('Noto Serif Tamil', 500, text) : null,
    loadGoogleFont('Noto Sans Tamil', 500, text),
  ]);
  const fonts = [
    display && { name: 'Display', data: display, weight: 400 as const },
    tamilDisplay && { name: 'Display', data: tamilDisplay, weight: 400 as const },
    sans && { name: 'Sans', data: sans, weight: 500 as const },
    tamilSans && { name: 'Sans', data: tamilSans, weight: 500 as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; weight: 400 | 500 }[];

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        background: 'radial-gradient(ellipse at 75% 40%, #2a2160 0%, #0b0a24 45%, #03040b 100%)',
        color: '#f4ede0',
        fontFamily: 'Sans',
        padding: '72px 80px',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: -140,
          top: -60,
          width: 760,
          height: 760,
          borderRadius: 9999,
          border: `1px solid ${accent}55`,
          display: 'flex',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -40,
          top: 40,
          width: 560,
          height: 560,
          borderRadius: 9999,
          border: `1px solid ${accent}33`,
          display: 'flex',
        }}
      />
      {orb && (
        <div
          style={{
            position: 'absolute',
            right: 150,
            top: 165,
            width: 300,
            height: 300,
            borderRadius: 9999,
            display: 'flex',
            background: `radial-gradient(circle at 35% 32%, ${orb.glow} 0%, ${orb.base} 38%, #07060f 100%)`,
            boxShadow: `0 0 120px 10px ${orb.glow}66`,
          }}
        />
      )}
      {mark && (
        <div
          style={{
            position: 'absolute',
            right: 110,
            top: 150,
            fontSize: 300,
            fontFamily: 'Display',
            color: accent,
            display: 'flex',
            textShadow: `0 0 60px ${accent}99`,
          }}
        >
          {mark}
        </div>
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: mark || orb ? 760 : 1040,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            fontSize: 28,
            color: accent,
            letterSpacing: 6,
          }}
        >
          <div style={{ width: 48, height: 1, background: accent, display: 'flex' }} />
          {eyebrow.toUpperCase()}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div
            style={{
              fontFamily: 'Display',
              fontSize: title.length > 40 ? 64 : 84,
              lineHeight: 1.05,
              display: 'flex',
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ fontSize: 30, color: '#c9c2d6', lineHeight: 1.4, display: 'flex' }}>
              {subtitle}
            </div>
          )}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 30,
            fontFamily: 'Display',
            color: '#f4ede0',
            gap: 14,
          }}
        >
          <span>Naazhi</span>
          <span style={{ color: accent }}>·</span>
          <span>நாழி</span>
        </div>
      </div>
    </div>,
    { ...OG_SIZE, fonts },
  );
}
