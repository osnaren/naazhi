/**
 * Live miniature instrument previews laid out on the red-oxide Tools floor.
 * Replaces flat clipart SVGs with crisp typographic, horological and kolam craft previews until
 * optional painted cutouts from docs/prompts/tools-and-wall-artwork.md are added.
 */
import { DateKolam } from '@naazhi/ui';

/** Mini horological 8-part solar ribbon preview for Today's full panchangam. */
export function WaterClock() {
  return (
    <div className="nz-mini-inst" aria-hidden>
      <span className="nz-mini-inst-kicker">60 நாழிகை · 8 பாகம்</span>
      <div className="nz-mini-ribbon">
        <i data-k="plain" />
        <i data-k="good" />
        <i data-k="plain" />
        <i data-k="rahu" />
        <i data-k="plain" />
        <i data-k="plain" />
        <i data-k="good" />
        <i data-k="plain" />
      </div>
      <span className="nz-mini-inst-sub">06:30 — 18:00</span>
    </div>
  );
}

/** Mini typographic counting tile preview for Name Numerology. */
export function CountingSlate({ letter }: { letter: string }) {
  return (
    <div className="nz-mini-inst nz-mini-slate" aria-hidden>
      <span className="nz-mini-glyph">{letter}</span>
      <span className="nz-mini-arrow">→</span>
      <b className="nz-mini-num">5</b>
    </div>
  );
}

/** Mini 12-house South Indian Rasi Kattam line-work preview for Lagnam & 12 Bhavas. */
export function ChartBoard() {
  return (
    <div className="nz-mini-inst" aria-hidden>
      <div className="nz-mini-chart">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} data-lag={i === 1 || undefined} />
        ))}
        <span className="nz-mini-chart-mid">லக்</span>
      </div>
    </div>
  );
}

/** Mini proportional 120-year Vimshottari Mahadasa spectrum preview for /dasa. */
export function DasaRod({ parts }: { parts: readonly { years: number; colour: string }[] }) {
  return (
    <div className="nz-mini-inst" aria-hidden>
      <span className="nz-mini-inst-kicker">120</span>
      <div className="nz-mini-dasa">
        {parts.map((p, i) => (
          <i key={i} style={{ flexGrow: p.years, background: p.colour }} />
        ))}
      </div>
      <span className="nz-mini-inst-sub">தசை · புக்தி · அந்தரம்</span>
    </div>
  );
}

/** Mini live Padi Kolam preview for Kolam Studio. */
export function KolamPreview() {
  return (
    <div className="nz-mini-inst" aria-hidden>
      <DateKolam
        family="padi-kolam"
        date="2027-01-01"
        kaavi
        accents
        className="size-24 text-kolam"
      />
    </div>
  );
}

/** Mini dual D1 + D9 Jathagam preview. */
export function JathagamPreview() {
  return (
    <div className="nz-mini-inst" aria-hidden>
      <span className="nz-mini-inst-kicker">ராசி · நவாம்சம்</span>
      <div className="flex gap-2">
        <div className="nz-mini-chart !size-12">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} data-lag={i === 3 || undefined} />
          ))}
          <span className="nz-mini-chart-mid">D1</span>
        </div>
        <div className="nz-mini-chart !size-12">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} data-lag={i === 7 || undefined} />
          ))}
          <span className="nz-mini-chart-mid">D9</span>
        </div>
      </div>
    </div>
  );
}

/** Mini 10-pillar Porutham bar preview. */
export function PoruthamPreview() {
  return (
    <div className="nz-mini-inst" aria-hidden>
      <span className="nz-mini-inst-kicker">10 பொருத்தம்</span>
      <div className="grid w-full grid-cols-5 gap-1">
        {[1, 1, 1, 1, 0, 1, 1, 1, 1, 1].map((ok, i) => (
          <i
            key={i}
            className="h-3 rounded-xs"
            style={{ background: ok ? '#ffcf6b' : 'rgba(255,243,220,0.2)' }}
          />
        ))}
      </div>
      <span className="nz-mini-inst-sub">ராசி · அதிபதி · ரஜ்ஜு</span>
    </div>
  );
}

/** Mini Muhurtham golden window preview. */
export function MuhurthamPreview() {
  return (
    <div className="nz-mini-inst" aria-hidden>
      <span className="nz-mini-inst-kicker">சுப முகூர்த்தம்</span>
      <span className="font-mono text-lg font-bold text-gold-bright">7:30 – 9:00</span>
      <span className="nz-mini-inst-sub">லக்னம் · திதி · நட்சத்திரம்</span>
    </div>
  );
}

/** Mini Nakshatra Padam Tamil naming syllable preview. */
export function NamingPreview() {
  return (
    <div className="nz-mini-inst" aria-hidden>
      <span className="nz-mini-inst-kicker">108 பாதம்</span>
      <span lang="ta" className="font-display text-3xl text-gold-bright">
        ஓ · வா · வி
      </span>
      <span className="nz-mini-inst-sub">ரோகிணி</span>
    </div>
  );
}

/** Mini Star Birthday & Thithi calendar pin preview. */
export function StarDatesPreview() {
  return (
    <div className="nz-mini-inst" aria-hidden>
      <span className="nz-mini-inst-kicker">ஆவணி · ரோகிணி</span>
      <span className="font-mono text-2xl font-bold text-gold-bright">2027</span>
      <span className="nz-mini-inst-sub">ஜன்ம நட்சத்திரம் · திதி</span>
    </div>
  );
}
