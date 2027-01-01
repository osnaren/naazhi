import { CALENDAR_METHODS, DAYLIGHT_RULE, OBSERVATORY_CITIES } from '@naazhi/core';
import { describe, expect, it } from 'vitest';
import {
  DeterministicProvider,
  assertNoPii,
  buildDailyFactGraph,
  buildGroundedPrompt,
  routeCalendarQuery,
} from '..';

describe('@naazhi/ai query router', () => {
  it('routes Tamil, Tanglish and English daily questions locally', () => {
    const ta = routeCalendarQuery('நாளை கோவை நல்ல நேரம் எப்ப?');
    expect(ta).toMatchObject({
      intent: 'nalla-neram',
      locale: 'ta',
      cityId: 'coimbatore',
      dayOffset: 1,
    });

    const tanglish = routeCalendarQuery('Next Ekadasi eppo in Trichy?', 'en');
    expect(tanglish).toMatchObject({
      intent: 'next-observance',
      cityId: 'trichy',
      observanceId: 'ekadasi',
    });

    const dasa = routeCalendarQuery('Show 120 year Vimshottari dasa bhukti', 'en');
    expect(dasa).toMatchObject({ intent: 'dasa-workbench', route: '/en/dasa' });

    const kolam = routeCalendarQuery('இன்றைய புள்ளிக் கோலம்');
    expect(kolam).toMatchObject({ intent: 'kolam-guide', locale: 'ta', route: '/ta/kolam' });
  });
});

describe('@naazhi/ai Fact Graph & Tier 0 provider', () => {
  it('builds a PII-free Fact Graph and renders grounded bilingual answers offline', async () => {
    const chennai = OBSERVATORY_CITIES.find((c) => c.id === 'chennai')!;
    const reading = CALENDAR_METHODS[DAYLIGHT_RULE.id].day(
      '2027-01-15',
      chennai.coords,
      undefined,
      chennai.timeZone,
    );
    const graph = buildDailyFactGraph(reading, chennai, 'ta');
    expect(() => assertNoPii(graph)).not.toThrow();
    expect(graph.civilDate).toBe('2027-01-15');
    expect(graph.tamilDate.day).toBe(1);

    const provider = new DeterministicProvider();
    const reply = await provider.explain({
      question: 'இன்றைய ராகு காலம் என்ன?',
      locale: 'ta',
      facts: graph,
    });
    expect(reply.tier).toBe('deterministic');
    expect(reply.text).toContain('ராகு காலம்');

    const prompt = buildGroundedPrompt({
      question: 'Why does Rahu Kalam move?',
      locale: 'en',
      facts: { ...graph, locale: 'en' },
    });
    expect(prompt).toContain('FACT_GRAPH:');
    expect(prompt).toContain('2027-01-15');
  });
});
