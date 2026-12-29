'use client';

import { cn, IconButton } from '@naazhi/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

const wrap = (n: number, of: number) => ((n % of) + of) % of;

/**
 * The belt of the sky, seen by someone standing under it: panels round the inside of a drum, turned
 * by dragging. Only the front ones face you, so the rest are not drawn.
 */
export function SkyBelt({
  panels,
  selected,
  onSelect,
  prevLabel,
  nextLabel,
}: {
  panels: readonly { readonly id: string; readonly name: string; readonly body: ReactNode }[];
  selected: number;
  onSelect: (index: number) => void;
  prevLabel: string;
  nextLabel: string;
}) {
  const count = panels.length;
  const step = 360 / count;
  const drum = useRef<HTMLDivElement>(null);
  // Counts on past the end, so the belt always turns the short way.
  const at = useRef(selected);
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null);

  const show = (value: number, free = false) => {
    const el = drum.current;
    if (!el) return;
    el.dataset.free = String(free);
    el.style.setProperty('--turn', `${value * step}deg`);
  };

  useEffect(() => {
    const now = Math.round(at.current);
    let by = wrap(selected - now, count);
    if (by > count / 2) by -= count;
    at.current = now + by;
    show(at.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, count]);

  const settle = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    at.current = Math.round(at.current);
    show(at.current);
    onSelect(wrap(at.current, count));
  };

  return (
    <div className="belt">
      <div
        className="belt-window"
        onPointerDown={(e: PointerEvent) => {
          if (e.button) return;
          drag.current = { x: e.clientX, from: at.current, moved: false };
        }}
        onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
          const d = drag.current;
          if (!d) return;
          const by = e.clientX - d.x;
          if (!d.moved && Math.abs(by) < 6) return;
          if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId);
          d.moved = true;
          at.current = d.from - by / 150;
          show(at.current, true);
        }}
        onPointerUp={settle}
        onPointerCancel={settle}
      >
        <div
          ref={drum}
          className="belt-drum"
          style={{ '--turn': `${selected * step}deg` } as CSSProperties}
        >
          {panels.map((panel, i) => (
            <button
              key={panel.id}
              type="button"
              tabIndex={-1}
              aria-hidden
              className={cn('belt-panel')}
              data-active={i === selected || undefined}
              style={{ '--at': `${i * step}deg` } as CSSProperties}
              onClick={() => !drag.current?.moved && onSelect(i)}
            >
              {panel.body}
              <b>{panel.name}</b>
            </button>
          ))}
        </div>
      </div>
      <div className="belt-turn">
        <IconButton label={prevLabel} onClick={() => onSelect(wrap(selected - 1, count))}>
          <ChevronLeft aria-hidden />
        </IconButton>
        <IconButton label={nextLabel} onClick={() => onSelect(wrap(selected + 1, count))}>
          <ChevronRight aria-hidden />
        </IconButton>
      </div>
    </div>
  );
}
