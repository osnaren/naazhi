import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { GrahaId } from '@naazhi/core';
import { PAPERS } from '@naazhi/design';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { loadGoogleFont } from './fonts';

/** A picture from public/ as a data URL Satori can draw, or null if it is missing. */
async function picture(path: string, width: number, height: number): Promise<string | null> {
  try {
    const file = await readFile(join(process.cwd(), 'public', path));
    const image = sharp(file).resize(width, height, { fit: 'cover', position: 'right' });
    const out = path.startsWith('art/')
      ? { type: 'jpeg', data: await image.jpeg({ quality: 88 }).toBuffer() }
      : { type: 'png', data: await image.png().toBuffer() };
    return `data:image/${out.type};base64,${out.data.toString('base64')}`;
  } catch {
    return null;
  }
}

export const OG_SIZE = { width: 1200, height: 630 } as const;

export interface OgCardProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** Draws this planet in a night sky. Without one, the card looks out on the river. */
  planet?: GrahaId;
}

const INK = '#fff0cc';

/** The shared link preview: a printed sheet on the left, a window on the right. */
export async function ogCard({ eyebrow, title, subtitle, planet }: OgCardProps) {
  const text = `${eyebrow}${title}${subtitle ?? ''}Naazhi நாழி`;
  const [view, heavy, plain, tamil] = await Promise.all([
    planet
      ? picture(`portraits/${planet}.webp`, 420, 420)
      : picture('art/river-wide-dusk.webp', 470, 630),
    loadGoogleFont('Anek Latin', 'wdth,wght@75,750', text),
    loadGoogleFont('Anek Latin', 'wdth,wght@90,500', text),
    loadGoogleFont('Noto Sans Tamil', 'wght@700', 'நாழி'),
  ]);
  const fonts = [
    heavy && { name: 'Heavy', data: heavy, weight: 700 as const },
    tamil && { name: 'Heavy', data: tamil, weight: 700 as const },
    plain && { name: 'Plain', data: plain, weight: 500 as const },
  ].filter((f) => !!f);
  const sheets = PAPERS.map((p) => p.ground);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        background: planet ? '#0d1336' : '#8f2a1c',
        color: INK,
        fontFamily: 'Plain',
        position: 'relative',
      }}
    >
      {view && (
        // eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser
        <img
          src={view}
          alt=""
          width={planet ? 420 : 470}
          height={planet ? 420 : 630}
          style={{ position: 'absolute', right: planet ? 40 : 0, top: planet ? 90 : 0 }}
        />
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: 720,
          padding: '56px 40px 68px 64px',
        }}
      >
        <div style={{ display: 'flex', fontSize: 34 }}>{eyebrow}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              display: 'flex',
              fontFamily: 'Heavy',
              fontSize: title.length > 34 ? 82 : 118,
              lineHeight: 0.98,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ display: 'flex', fontSize: 29, lineHeight: 1.32 }}>{subtitle}</div>
          )}
        </div>
        <div style={{ display: 'flex', fontFamily: 'Heavy', fontSize: 40, gap: 16 }}>
          <span>நாழி</span>
          <span>Naazhi</span>
        </div>
      </div>
      {/* The rest of the week waits under the sheet. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: 1200,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {sheets.slice(0, 4).map((colour) => (
          <div key={colour} style={{ display: 'flex', height: 6, background: colour }} />
        ))}
      </div>
    </div>,
    { ...OG_SIZE, fonts: fonts.length ? fonts : undefined },
  );
}
