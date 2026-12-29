import { registerRootComponent } from 'expo';
import { startOfflineCalendar } from './src/startup';
export { birthRecords } from './src/birth-records';

// Headless entry point until a native screen is approved.
export const calendar = startOfflineCalendar(new Date());
if (process.env.EXPO_PUBLIC_VERIFY_OFFLINE === '1') {
  void import('./src/verify').then(({ verify }) => verify(calendar.days[0]?.kind === 'day'));
}
registerRootComponent(() => null);
