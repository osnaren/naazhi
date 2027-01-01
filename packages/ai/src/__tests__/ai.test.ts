// cspell:ignore chennaila innaikku tirupati
import { CALENDAR_METHODS, DAYLIGHT_RULE, OBSERVATORY_CITIES } from '@naazhi/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BrowserPromptApiProvider,
  DeterministicProvider,
  answerCalendarQuestion,
  assertNoPii,
  buildDailyFactGraph,
  buildGroundedPrompt,
  resolveBestProvider,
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

  it.each([
    ['weekly rahu kalam', null],
    ['comparison of good times', null],
    ['rahu kalam in KL', 'kuala-lumpur'],
    ['New Delhi nalla neram', 'new-delhi'],
    ['chennaila innaikku rahu kalam', 'chennai'],
    ['மதுரையில் ராகு காலம்', 'madurai'],
    ['சேலத்தில் நல்ல நேரம்', 'salem'],
    ['ஈரோட்டில் ராகு காலம்', 'erode'],
  ])('reads the city in "%s" as %s', (question, cityId) => {
    expect(routeCalendarQuery(question).cityId).toBe(cityId);
  });

  it.each([
    ['rahu kalam on 15 August 2027', '2027-08-15'],
    ['August 15th, 2027 nalla neram', '2027-08-15'],
    ['rahu kalam 15/8/2027', '2027-08-15'],
    ['15 ஆகஸ்ட் ராகு காலம்', '2027-08-15'],
    ['rahu kalam on 1 January', '2028-01-01'],
    ['Friday nalla neram', '2027-01-08'],
    ['rahu kalam 31 February 2027', null],
    ['may I ask for the nalla neram', null],
  ])('reads the date in "%s" as %s', (question, date) => {
    expect(routeCalendarQuery(question, 'en', '2027-01-02').explicitDate).toBe(date);
  });

  it('says what it does not know', () => {
    expect(routeCalendarQuery('rahu kalam in Tirupati')).toMatchObject({
      cityId: null,
      unknownPlace: 'tirupati',
    });
    expect(routeCalendarQuery('will my headache go away?').intent).toBe('unknown');
    expect(routeCalendarQuery('wedding dates in May').intent).toBe('muhurtham');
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

describe('@naazhi/ai answers', () => {
  const chennai = OBSERVATORY_CITIES.find((c) => c.id === 'chennai')!;
  const ask = (question: string, locale: 'en' | 'ta' = 'en') =>
    answerCalendarQuestion(question, {
      locale,
      city: chennai,
      now: new Date('2027-01-05T06:00:00Z'),
    });

  it('answers "next Ekadasi" with its date, in the city asked about', () => {
    const answer = ask('Next Ekadasi in Madurai');
    expect(answer).toMatchObject({ kind: 'answer', date: '2027-01-18', city: { id: 'madurai' } });
    if (answer.kind === 'answer') expect(answer.response.text).toContain('18 January 2027');
  });

  it.each([
    ['When is Deepavali?', '2027-10-28'],
    ['Diwali 2028', '2028-10-17'],
    ['good time for Vinayagar Chaturthi', '2027-09-04'],
    ['ஆயுத பூஜை எப்போது?', '2027-10-08'],
    ['தைப்பூசம்', '2027-01-22'],
    ['when is vaikunta ekadasi', '2028-01-08'],
    ['Karthigai Deepam date', '2027-12-11'],
  ])('gives the date of a festival: %s', (question, date) => {
    expect(ask(question)).toMatchObject({ kind: 'answer', date });
  });

  it('answers only what was asked', () => {
    const answer = ask('Tomorrow Coimbatore nalla neram');
    expect(answer).toMatchObject({ kind: 'answer', date: '2027-01-06' });
    if (answer.kind === 'answer') {
      expect(answer.response.text).toContain('Nalla Neram');
      expect(answer.response.text).not.toContain('Rahu');
    }
  });

  it('never answers for another city or day', () => {
    expect(ask('Rahu kalam in Houston')).toMatchObject({
      kind: 'no-answer',
      reason: 'unknown-place',
    });
    expect(ask('is my blood pressure fine')).toMatchObject({
      kind: 'no-answer',
      reason: 'not-understood',
    });
    expect(ask('rahu kalam 30 February 2027')).toMatchObject({
      kind: 'no-answer',
      reason: 'invalid-date',
    });
    expect(ask('120 ஆண்டு தசை', 'ta').kind).toBe('open-tool');
  });
});

describe('@naazhi/ai on-device model', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('stays off until a caller passes it in', async () => {
    vi.stubGlobal('LanguageModel', { availability: async () => 'available', create: vi.fn() });
    expect((await resolveBestProvider()).tier).toBe('deterministic');
  });

  it('asks the browser about the language, and falls back when the model fails', async () => {
    const availability = vi.fn(async (o: { expectedOutputs: { languages: string[] }[] }) =>
      o.expectedOutputs[0]!.languages.includes('en') ? 'available' : 'unavailable',
    );
    vi.stubGlobal('LanguageModel', {
      availability,
      create: async () => {
        throw new Error('no memory');
      },
    });
    const model = new BrowserPromptApiProvider();
    expect((await resolveBestProvider([model], 'ta')).tier).toBe('deterministic');
    expect((await resolveBestProvider([model], 'en')).id).toBe(model.id);

    const city = OBSERVATORY_CITIES[0]!;
    const facts = buildDailyFactGraph(
      CALENDAR_METHODS[DAYLIGHT_RULE.id].day('2027-01-15', city.coords, undefined, city.timeZone),
      city,
      'en',
    );
    const reply = await model.explain({ question: 'Why?', locale: 'en', facts });
    expect(reply.tier).toBe('deterministic');
  });

  it('refuses personal fields at any depth', () => {
    const nested = { kind: 'daily-panchangam', city: { birthDate: '2000-01-01' } };
    expect(() => assertNoPii(nested as never)).toThrow('birthDate');
  });
});
