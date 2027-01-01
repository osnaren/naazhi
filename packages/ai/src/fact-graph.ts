import type { DailyPanchangam, GrahaId, Locale, ObservatoryCity } from '@naazhi/core';

export interface FactInterval {
  readonly label: string;
  readonly startIso: string;
  readonly endIso: string;
  readonly source: string;
}

/**
 * PII-free structured astronomical & calendar Fact Graph.
 * Every AI provider receives ONLY verified facts produced by @naazhi/core.
 */
export interface DailyFactGraph {
  readonly kind: 'daily-panchangam';
  readonly schemaVersion: 1;
  readonly locale: Locale;
  readonly civilDate: string;
  readonly city: {
    readonly id: string;
    readonly name: string;
    readonly timeZone: string;
  };
  readonly tamilDate: {
    readonly month: string;
    readonly day: number;
    readonly year: string;
  };
  readonly daylight: {
    readonly sunriseIso: string;
    readonly sunsetIso: string;
    readonly rahuKalam: FactInterval;
    readonly yamagandam: FactInterval;
    readonly gulikai: FactInterval;
  };
  readonly householdGoodTimes: readonly {
    readonly kind: 'nallaNeram' | 'gowriNallaNeram';
    readonly start: string;
    readonly end: string;
  }[];
  readonly limbs: {
    readonly thithi: string;
    readonly nakshatram: string;
    readonly yogam: string;
    readonly karanam: string;
  };
  readonly observances: readonly string[];
  readonly methodNote: string;
}

/**
 * Anonymized Dasa Fact Graph — strictly excludes names, birth timestamps, and personal identifiers.
 */
export interface DasaFactGraph {
  readonly kind: 'vimshottari-dasa';
  readonly schemaVersion: 1;
  readonly locale: Locale;
  readonly yearConvention: string;
  readonly running: {
    readonly mahadasa: GrahaId;
    readonly bhukti: GrahaId;
    readonly antharam: GrahaId;
    readonly antharamEndIso: string;
  };
}

export type NaazhiFactGraph = DailyFactGraph | DasaFactGraph;

/** Serialize a verified @naazhi/core daily reading into a clean, hallucination-proof Fact Graph. */
export function buildDailyFactGraph(
  reading: DailyPanchangam,
  city: ObservatoryCity,
  locale: Locale,
): DailyFactGraph {
  const pick = (v: { readonly en: string; readonly ta: string }) => v[locale];
  const { kalams } = reading;
  return {
    kind: 'daily-panchangam',
    schemaVersion: 1,
    locale,
    civilDate: reading.civilDate,
    city: { id: city.id, name: pick(city.name), timeZone: city.timeZone },
    tamilDate: {
      month: pick(reading.tamilMonth.name),
      day: reading.tamilDay,
      year: pick(reading.tamilYear),
    },
    daylight: {
      sunriseIso: kalams.sunrise.toISOString(),
      sunsetIso: kalams.sunset.toISOString(),
      rahuKalam: {
        label: locale === 'ta' ? 'ராகு காலம்' : 'Rahu Kalam',
        startIso: kalams.rahuKalam.start.toISOString(),
        endIso: kalams.rahuKalam.end.toISOString(),
        source: 'Thirukanitham local daylight eighth',
      },
      yamagandam: {
        label: locale === 'ta' ? 'எமகண்டம்' : 'Yamagandam',
        startIso: kalams.yamagandam.start.toISOString(),
        endIso: kalams.yamagandam.end.toISOString(),
        source: 'Thirukanitham local daylight eighth',
      },
      gulikai: {
        label: locale === 'ta' ? 'குளிகை' : 'Kuligai',
        startIso: kalams.gulikai.start.toISOString(),
        endIso: kalams.gulikai.end.toISOString(),
        source: 'Thirukanitham local daylight eighth',
      },
    },
    householdGoodTimes: reading.household
      ? [
          ...reading.household.nallaNeram.map((w) => ({
            kind: 'nallaNeram' as const,
            start: w.start,
            end: w.end,
          })),
          ...reading.household.gowriNallaNeram.map((w) => ({
            kind: 'gowriNallaNeram' as const,
            start: w.start,
            end: w.end,
          })),
        ]
      : [],
    limbs: {
      thithi: pick(reading.thithi.name),
      nakshatram: pick(reading.nakshatram.name),
      yogam: pick(reading.yogam.name),
      karanam: pick(reading.karanam.name),
    },
    observances: reading.observances.map((o) => pick(o.name)),
    methodNote: 'Computed locally with Astronomy Engine + Lahiri ayanamsa (Thirukanitham).',
  };
}

const PERSONAL_KEYS = new Set(
  [
    'birthDate',
    'birthTime',
    'birthPlace',
    'personName',
    'email',
    'phone',
    'latitude',
    'longitude',
  ].map((key) => key.toLowerCase()),
);

/**
 * Verify no personal field entered a Fact Graph, at any depth, before any Tier 1/2 prompt.
 * It reads field names only. It cannot tell whether the reader typed a name into the question.
 */
export function assertNoPii(graph: NaazhiFactGraph): void {
  const visit = (value: unknown): void => {
    if (value === null || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (!Array.isArray(value) && PERSONAL_KEYS.has(key.toLowerCase())) {
        throw new Error(`PII key "${key}" is forbidden in NaazhiFactGraph`);
      }
      visit(child);
    }
  };
  visit(graph);
}
