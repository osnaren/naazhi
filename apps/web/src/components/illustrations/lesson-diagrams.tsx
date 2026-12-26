import { OlaiSurface } from '@naazhi/ui';

export interface LessonDiagramProps {
  slug: string;
  locale: 'en' | 'ta';
}

/**
 * Bespoke ezhuthani stylus-etched SVG diagrams rendered inside Panai Olai frames for /learn/[slug].
 * Turns text-only lessons into memorable visual teaching sheets.
 */
export function LessonDiagram({ slug, locale }: LessonDiagramProps) {
  const isTa = locale === 'ta';

  if (slug === 'rasi-and-nakshatra') {
    return (
      <OlaiSurface
        sattam
        epigraph={
          isTa
            ? '360° வான வட்டம் · 12 ராசிகள் × 30° · 27 நட்சத்திரங்கள் × 13°20′'
            : '360° Sidereal Ecliptic · 12 Rasis (30°) · 27 Nakshatras (13°20′)'
        }
      >
        <svg
          viewBox="0 0 560 210"
          fill="none"
          className="mx-auto h-auto w-full max-w-xl text-olai-ink"
        >
          {/* Left: 360° sky wheel */}
          <g transform="translate(115, 105)">
            <circle r="76" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
            <circle
              r="54"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * 54}
                  y1={Math.sin(a) * 54}
                  x2={Math.cos(a) * 76}
                  y2={Math.sin(a) * 76}
                  stroke="currentColor"
                  strokeOpacity="0.55"
                />
              );
            })}
            <circle
              r="10"
              fill="var(--nz-kungumam)"
              fillOpacity="0.2"
              stroke="var(--nz-kungumam)"
            />
            <text y="4" textAnchor="middle" fontSize="10" fill="currentColor" className="font-mono">
              360°
            </text>
          </g>

          {/* Fold arrow */}
          <g stroke="var(--nz-kungumam)" strokeWidth="1.4" strokeLinecap="round">
            <line x1="226" y1="105" x2="314" y2="105" strokeDasharray="4 4" />
            <path d="M306 99 L316 105 L306 111" fill="none" />
          </g>
          <text x="270" y="92" textAnchor="middle" fontSize="10" fill="var(--nz-olai-soft)">
            {isTa ? 'கட்டமாக மடிகிறது' : 'Folds flat'}
          </text>

          {/* Right: 12-box South Indian square */}
          <g
            transform="translate(348, 30)"
            stroke="currentColor"
            strokeOpacity="0.72"
            strokeWidth="1.1"
          >
            <rect width="150" height="150" fill="none" />
            <line x1="37.5" y1="0" x2="37.5" y2="150" />
            <line x1="112.5" y1="0" x2="112.5" y2="150" />
            <line x1="0" y1="37.5" x2="150" y2="37.5" />
            <line x1="0" y1="112.5" x2="150" y2="112.5" />
            <line x1="75" y1="0" x2="75" y2="37.5" />
            <line x1="75" y1="112.5" x2="75" y2="150" />
            <line x1="0" y1="75" x2="37.5" y2="75" />
            <line x1="112.5" y1="75" x2="150" y2="75" />
            <text x="75" y="79" textAnchor="middle" fontSize="11" stroke="none" fill="currentColor">
              {isTa ? 'ராசி கட்டம்' : '12 Houses'}
            </text>
          </g>
        </svg>
      </OlaiSurface>
    );
  }

  if (slug === 'nine-grahas') {
    return (
      <OlaiSurface
        sattam
        epigraph={
          isTa
            ? 'ஆகம நவகிரக மண்டலம் · நடுவில் சூரியன்'
            : 'Agama 3×3 Navagraha Shrine Plan · Surya at Centre'
        }
      >
        <svg
          viewBox="0 0 420 190"
          fill="none"
          className="mx-auto h-auto w-full max-w-md text-olai-ink"
        >
          <g
            transform="translate(120, 15)"
            stroke="currentColor"
            strokeOpacity="0.65"
            strokeWidth="1.1"
          >
            <rect width="180" height="160" />
            <line x1="60" y1="0" x2="60" y2="160" />
            <line x1="120" y1="0" x2="120" y2="160" />
            <line x1="0" y1="53.3" x2="180" y2="53.3" />
            <line x1="0" y1="106.6" x2="180" y2="106.6" />
            <rect
              x="64"
              y="57"
              width="52"
              height="46"
              fill="var(--nz-kungumam)"
              fillOpacity="0.14"
              stroke="var(--nz-kungumam)"
            />
          </g>
          {[
            [150, 46, isTa ? 'ராகு' : 'Rahu'],
            [210, 46, isTa ? 'சுக்கிரன்' : 'Sukra'],
            [270, 46, isTa ? 'கேது' : 'Kethu'],
            [150, 99, isTa ? 'குரு' : 'Guru'],
            [210, 99, isTa ? 'சூரியன்' : 'Surya'],
            [270, 99, isTa ? 'சந்திரன்' : 'Chandra'],
            [150, 152, isTa ? 'சனி' : 'Sani'],
            [210, 152, isTa ? 'புதன்' : 'Budha'],
            [270, 152, isTa ? 'செவ்வாய்' : 'Sevvai'],
          ].map(([x, y, label]) => (
            <text
              key={String(label)}
              x={Number(x)}
              y={Number(y)}
              textAnchor="middle"
              fontSize="11"
              fill="currentColor"
            >
              {label}
            </text>
          ))}
        </svg>
      </OlaiSurface>
    );
  }

  // Default diagram: Copper Naazhi Vattil (Water Clock) + 60-Naazhigai Day
  return (
    <OlaiSurface
      sattam
      epigraph={
        isTa
          ? 'நாழி வட்டில் · 1 நாழிகை = 24 நிமிடம் · 60 நாழிகை = 1 நாள்'
          : 'Naazhi Vattil Water Clock · 1 Naazhigai = 24 min · 60 = 1 Tamil Day'
      }
    >
      <svg
        viewBox="0 0 520 185"
        fill="none"
        className="mx-auto h-auto w-full max-w-lg text-olai-ink"
      >
        {/* Water vessel */}
        <path
          d="M55 62 L55 148 Q55 162 72 162 L232 162 Q248 162 248 148 L248 62"
          stroke="currentColor"
          strokeOpacity="0.6"
          strokeWidth="1.3"
        />
        {/* Water surface */}
        <path d="M60 94 Q105 88 152 94 T244 94" stroke="var(--nz-patina)" strokeWidth="1.4" />
        {/* Perforated copper bowl floating & filling */}
        <path
          d="M104 74 Q108 124 152 126 Q196 124 200 74 Z"
          stroke="var(--nz-kungumam)"
          strokeWidth="1.6"
          fill="var(--nz-gold)"
          fillOpacity="0.22"
        />
        <circle cx="152" cy="126" r="2.5" fill="var(--nz-kungumam)" />
        {/* Rising water drops through pinhole */}
        <circle cx="152" cy="116" r="1.8" fill="var(--nz-patina)" />
        <circle cx="152" cy="106" r="1.5" fill="var(--nz-patina)" />
        <text x="152" y="48" textAnchor="middle" fontSize="11" fill="currentColor">
          {isTa ? 'செம்பு நாழி வட்டில்' : 'Perforated Copper Bowl'}
        </text>
        {/* 60-step day ring on right */}
        <g transform="translate(390, 96)">
          <circle r="62" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.2" />
          <circle r="44" stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.9" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 52}
                y1={Math.sin(a) * 52}
                x2={Math.cos(a) * 62}
                y2={Math.sin(a) * 62}
                stroke="currentColor"
                strokeOpacity="0.7"
              />
            );
          })}
          <text
            y="-4"
            textAnchor="middle"
            fontSize="18"
            fill="var(--nz-kungumam)"
            className="font-display"
          >
            60
          </text>
          <text y="14" textAnchor="middle" fontSize="9.5" fill="currentColor">
            {isTa ? 'நாழிகை' : 'Naazhigai'}
          </text>
        </g>
      </svg>
    </OlaiSurface>
  );
}
