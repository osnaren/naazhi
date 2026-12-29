'use client';

import { localDay } from '@naazhi/core';
import { cn, DateKolam } from '@naazhi/ui';
import { useEffect, useRef, useState } from 'react';

/** Today's kolam, drawn when it comes into view. Holds its place until the date is known. */
export function TodayKolam({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [date, setDate] = useState<string | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setDate(localDay(new Date(), 'Asia/Kolkata'));
      seen.disconnect();
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden className={cn('aspect-square', className)}>
      {date && <DateKolam date={date} motion="draw" className="size-full" />}
    </div>
  );
}
