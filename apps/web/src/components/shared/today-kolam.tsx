'use client';

import { localDay } from '@naazhi/core';
import type { KolamContext, KolamFamily } from '@naazhi/kolam';
import { cn, DateKolam } from '@naazhi/ui';
import { useEffect, useRef, useState } from 'react';

/** Today's kolam (or a contextual floor/sky kolam), drawn when it comes into view. */
export function TodayKolam({
  className,
  context = 'floor-header',
  family,
}: {
  className?: string;
  context?: KolamContext;
  family?: KolamFamily;
}) {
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
      {date && (
        <DateKolam
          date={date}
          context={family ? undefined : context}
          family={family}
          motion="draw"
          className="size-full"
        />
      )}
    </div>
  );
}
