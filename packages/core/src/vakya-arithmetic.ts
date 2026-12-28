import { addDays } from './naazhigai';

// Vakya Karana. The 2007 worked examples and the 2026 IMD day count
// use this same elapsed-day numbering. See docs/research/native-vakya.md.
const origin = '2007-05-01';
const kaliAtOrigin = 1865756;

export function meshaIngress(year: number) {
  const kali = year + 3101;
  // (365 + 1/4)K + (5K - 1237)/576 in quarter-vinadis.
  const ticks = kali * 1461 * 3600 + (5 * kali - 1237) * 25;
  const days = Math.floor(ticks / 14400);
  return { day: addDays(origin, days - kaliAtOrigin), ticks: ticks % 14400 };
}

// Internal diagnostic only. This is the input to the lunar table lookup.
// No corrected longitude or timing can be inferred from this alone.
export function lunarTableInput(day: string) {
  const kali = kaliAtOrigin + (Date.parse(addDays(day, 0)) - Date.parse(origin)) / 86400000;
  let remainder = kali - 1600984;
  if (remainder < 0) throw new RangeError('Before lunar table epoch');
  function divide(divisor: number) {
    const quotient = Math.floor(remainder / divisor);
    remainder %= divisor;
    return quotient;
  }
  const q1 = divide(12372);
  const q2 = divide(3031);
  const q3 = divide(248);
  const arc = (degrees: number, minutes: number, seconds: number) =>
    degrees * 3600 + minutes * 60 + seconds;
  const dhruva =
    (q1 * arc(297, 48, 10) + q2 * arc(337, 31, 1) + q3 * arc(27, 44, 6) + arc(212, 0, 7)) %
    (360 * 3600);
  return { kali, quotients: [q1, q2, q3], remainder, dhruva };
}
