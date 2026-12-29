import { birthRecords } from './birth-records';
import { startOfflineCalendar } from './startup';

// Opt-in release probe on a dedicated test install. Only report synthetic pass/fail markers.
export async function verify(started: boolean) {
  const id = '6b86b273-ff34-4ce1-9d6b-804eff5a3f57';
  const fixture = {
    day: '2026-11-01',
    time: '01:30',
    timeZone: 'America/New_York',
    fold: 'later',
    coords: { lat: 40.7, lon: -74 },
  } as const;
  const sample = startOfflineCalendar(new Date('2026-04-13T18:30:00Z')).days[0];
  if (!started || sample?.kind !== 'day' || sample.date !== '2026-04-14' || sample.tamilDay !== 1)
    throw new Error('Offline calendar failed');
  const saved = await birthRecords.load(id);
  if (!saved) {
    await birthRecords.save(id, fixture);
    console.warn('Naazhi probe saved');
    return;
  }
  if (saved.fold !== 'later' || saved.day !== fixture.day) throw new Error('Restart mismatch');
  await birthRecords.remove(id);
  if ((await birthRecords.load(id)) !== null) throw new Error('Removal failed');
  console.warn('Naazhi probe restored and removed');
}
