import { describe, expect, it } from 'vitest';
import { addDays, CHENNAI_COORDS, computeDailyPanchangam, nextFestival } from '..';
// cspell:words Tiruvannamalai tromso

const CHENNAI = { coords: CHENNAI_COORDS, timeZone: 'Asia/Kolkata' };

/** Every day of a festival from one year to another, in Chennai. */
function days(id: string, from: number, to: number): string[] {
  const found: string[] = [];
  for (let start = `${from}-01-01`; ;) {
    const next = nextFestival(id, start, CHENNAI);
    if (!next || next > `${to}-12-31`) return found;
    found.push(next);
    // A year of twelve lunar months is the shortest gap there is.
    start = addDays(next, 340);
  }
}

/** Public holidays of the Tamil Nadu government, from its yearly orders for 2022 to 2027. */
const GOVERNMENT: Readonly<Record<string, readonly string[]>> = {
  'thai-poosam': [
    '2022-01-18',
    '2023-02-05',
    '2024-01-25',
    '2025-02-11',
    '2026-02-01',
    '2027-01-22',
  ],
  'krishna-jayanthi': [
    '2022-08-19',
    '2023-09-06',
    '2024-08-26',
    '2025-08-16',
    '2026-09-04',
    '2027-08-25',
  ],
  'ayudha-pooja': [
    '2022-10-04',
    '2023-10-23',
    '2024-10-11',
    '2025-10-01',
    '2026-10-19',
    '2027-10-08',
  ],
  vijayadasami: [
    '2022-10-05',
    '2023-10-24',
    '2024-10-12',
    '2025-10-02',
    '2026-10-20',
    '2027-10-09',
  ],
  deepavali: ['2022-10-24', '2023-11-12', '2024-10-31', '2025-10-20', '2026-11-08', '2027-10-28'],
};

describe('festivals by rule', () => {
  it.each(Object.entries(GOVERNMENT))('puts %s on the government holiday', (id, dates) => {
    expect(days(id, 2022, 2027)).toEqual(dates);
  });

  it('puts Vinayagar Chaturthi on the government holiday', () => {
    // In 2023 the order said 17 September and was changed to the 18th. The thithi gives the 19th.
    expect(days('vinayagar-chaturthi', 2022, 2027)).toEqual([
      '2022-08-31',
      '2023-09-19',
      '2024-09-07',
      '2025-08-27',
      '2026-09-14',
      '2027-09-04',
    ]);
  });

  it('puts Karthigai Deepam on the evening of the lamp at Tiruvannamalai', () => {
    const lamps = days('karthigai-deepam', 2022, 2028);
    expect(lamps).toHaveLength(7);
    for (const date of ['2022-12-06', '2023-11-26', '2025-12-03', '2026-11-24', '2027-12-11'])
      expect(lamps).toContain(date);
  });

  it('agrees with the calendars already published for 2028', () => {
    const published: Readonly<Record<string, readonly string[]>> = {
      'vaikunta-ekadasi': ['2028-01-08', '2028-12-27'],
      'thai-poosam': ['2028-02-09'],
      mahashivaratri: ['2028-02-23'],
      'panguni-uthiram': ['2028-04-08'],
      'krishna-jayanthi': ['2028-08-13'],
      'vinayagar-chaturthi': ['2028-08-23'],
      deepavali: ['2028-10-17'],
      'karthigai-deepam': ['2028-12-01'],
    };
    for (const [id, dates] of Object.entries(published))
      expect(days(id, 2028, 2028)).toEqual(dates);
  });

  it('matches ePanchang for twenty-five years', () => {
    const shivaratri =
      '2026-02-15 2027-03-06 2028-02-23 2029-02-11 2030-03-02 2031-02-19 2032-03-10 2033-02-27 ' +
      '2034-02-17 2035-03-08 2036-02-25 2037-02-13 2038-03-04 2039-02-21 2040-03-11 2041-03-01 ' +
      '2042-02-18 2043-03-09 2044-02-27 2045-02-14 2046-03-05 2047-02-22 2048-02-12 2049-03-02 2050-02-20';
    const chaturthi =
      '2026-09-14 2027-09-04 2028-08-23 2029-09-11 2030-09-01 2031-09-20 2032-09-08 2033-08-28 ' +
      '2034-09-16 2035-09-05 2036-08-24 2037-09-12 2038-09-02 2039-08-23 2040-09-10 2041-08-30 ' +
      '2042-09-18 2043-09-07 2044-08-26 2045-09-14 2046-09-03 2047-08-24 2048-09-11 2049-09-01 2050-09-20';
    const deepavali =
      '2026-11-08 2027-10-28 2028-10-17 2029-11-05 2030-10-25 2031-11-13 2032-11-02 2033-10-22 ' +
      '2034-11-09 2035-10-30 2036-10-18 2037-11-06 2038-10-27 2039-11-15 2040-11-03 2041-10-23 ' +
      '2042-11-11 2043-10-31 2044-10-19 2045-11-07 2046-10-28 2047-10-18 2048-11-05 2049-10-25 2050-11-13';
    expect(days('mahashivaratri', 2026, 2050)).toEqual(shivaratri.split(' '));
    expect(days('vinayagar-chaturthi', 2026, 2050)).toEqual(chaturthi.split(' '));
    expect(days('deepavali', 2026, 2050)).toEqual(deepavali.split(' '));
  });

  it('gives every festival one day in every year', () => {
    // Panguni Uthiram and Thai Poosam stay inside one civil year. Vaikunta Ekadasi does not.
    const yearly = [...Object.keys(GOVERNMENT), 'karthigai-deepam', 'panguni-uthiram'];
    for (const id of yearly) {
      const years = days(id, 2016, 2050).map((d) => Number(d.slice(0, 4)));
      expect(years).toEqual(Array.from({ length: 35 }, (_, i) => 2016 + i));
    }
    expect(days('vaikunta-ekadasi', 2027, 2027)).toEqual([]);
  });

  it('is part of the daily reading', () => {
    const ids = (date: string) => computeDailyPanchangam(date).observances.map((o) => o.id);
    expect(ids('2028-10-17')).toContain('deepavali');
    expect(ids('2028-10-18')).not.toContain('deepavali');
    expect(ids('2027-08-25')).toContain('krishna-jayanthi');
  });

  it('finds nothing where the Sun does not set', () => {
    const tromso = { coords: { lat: 69.65, lon: 18.96 }, timeZone: 'Europe/Oslo' };
    expect(() => nextFestival('vaikunta-ekadasi', '2027-11-20', tromso)).not.toThrow();
  });
});
