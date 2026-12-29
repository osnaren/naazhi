import { calendarRange, CHENNAI_COORDS, zonedCivilDate, type CalendarPlace } from '@naazhi/core';

const chennai = { coords: CHENNAI_COORDS, timeZone: 'Asia/Kolkata' };

export function startOfflineCalendar(now: Date, place: CalendarPlace = chennai) {
  const day = zonedCivilDate(now, place.timeZone);
  return calendarRange({ method: 'thirukanitham', place, start: day, end: day });
}
