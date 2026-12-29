'use client';

import { localDay } from '@naazhi/core';
import { useEffect, useState } from 'react';
import { getDay, type Day } from '@/features/paper/day';
import { savedCity } from '@/features/today/selection';

/** Today's sky over the chosen city, once the browser knows the date. */
export function useSkyNow(): Day | null {
  const [day, setDay] = useState<Day | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const city = savedCity();
      setDay(getDay(localDay(new Date(), city.timeZone), city.id));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return day;
}
