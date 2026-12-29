// Run against an independently reviewed table. See the dated lunar audit for build instructions.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import process from 'node:process';
const report = (...values) => process.stdout.write(values.join(' ') + '\n');

const { vakyaCorrectedMoon } = createRequire(import.meta.url)(resolve(process.argv[2]));
const table = {
  epoch: 'vakya-karana-1600984',
  source: process.argv[3],
  arcMinutes: JSON.parse(readFileSync(process.argv[3], 'utf8')),
};

// December 25 through January 5. First star is zero-based, ends in ghati.vinadi.
// Dec 28, 2025 has two tithi endings before the star (Revati) at 54.00.
const printed = [
  [
    2024,
    13,
    '24.49',
    '30.59',
    '36.31',
    '41.04',
    '44.32',
    '46.45',
    '47.50',
    '47.33',
    '46.10',
    '43.53',
    '40.51',
    '37.19',
  ],
  [
    2025,
    22,
    '0.36',
    '0.18 59.07',
    '57.06',
    '54.00',
    '50.27',
    '46.23',
    '42.19',
    '38.15',
    '34.25',
    '31.02',
    '28.16',
    '26.16',
  ],
  [
    2026,
    6,
    '51.14',
    '47.26',
    '44.01',
    '41.16',
    '39.15',
    '38.14',
    '38.36',
    '39.36',
    '42.06',
    '45.50',
    '50.39',
    '56.04',
  ],
];
for (const [year, first, ...days] of printed) {
  let expected = first;
  for (const [i, entry] of days.entries()) {
    const day = (offset) =>
      new Date(Date.UTC(year, 11, 25 + i + offset)).toISOString().slice(0, 10);
    const moon = (offset) => vakyaCorrectedMoon(day(offset), table).meanSunriseArcseconds;
    const start = moon(0);
    const motion = (moon(1) - start + 1296000) % 1296000;
    if (motion < 36000 || motion > 57600) throw new Error('Unexpected lunar motion');
    const computed = new Map();
    for (let index = Math.floor(start / 48000); (index + 1) * 48000 < start + motion; index++) {
      computed.set(index % 27, (3600 * ((index + 1) * 48000 - start)) / motion);
    }
    for (const time of entry.split(' ')) {
      const [g, v] = time.split('.').map(Number);
      const end = computed.get(expected);
      report(
        day(0),
        expected + 1,
        time,
        end === undefined ? 'missing' : ((end - g * 60 - v) * 0.4).toFixed(1),
      );
      computed.delete(expected);
      expected = (expected + 1) % 27;
    }
    for (const index of computed.keys()) report(day(0), index + 1, 'extra');
  }
}
