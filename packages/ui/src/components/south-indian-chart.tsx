'use client';

import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/**
 * Fixed South Indian Rasi Kattam order (12 houses around an open 2×2 middle).
 * Meenam sits top-left and signs run clockwise: Mesham, Rishabam, Mithunam across the top;
 * Kadagam, Simmam down the right; Kanni, Thulam, Viruchigam, Dhanusu along the bottom right-to-left;
 * Magaram, Kumbam up the left.
 */
export const SOUTH_INDIAN_HOUSES = [
  { id: 'meenam', row: 1, col: 1, n: 12 },
  { id: 'mesham', row: 1, col: 2, n: 1 },
  { id: 'rishabam', row: 1, col: 3, n: 2 },
  { id: 'mithunam', row: 1, col: 4, n: 3 },
  { id: 'kadagam', row: 2, col: 4, n: 4 },
  { id: 'simmam', row: 3, col: 4, n: 5 },
  { id: 'kanni', row: 4, col: 4, n: 6 },
  { id: 'thulam', row: 4, col: 3, n: 7 },
  { id: 'viruchigam', row: 4, col: 2, n: 8 },
  { id: 'dhanusu', row: 4, col: 1, n: 9 },
  { id: 'magaram', row: 3, col: 1, n: 10 },
  { id: 'kumbam', row: 2, col: 1, n: 11 },
] as const;

export type SouthIndianRasiId = (typeof SOUTH_INDIAN_HOUSES)[number]['id'];

export interface ChartHouseData {
  readonly id: SouthIndianRasiId;
  readonly name: string;
  /** Optional graha labels or glyphs occupying this house. */
  readonly occupants?: readonly {
    readonly id: string;
    readonly label: string;
    readonly accent?: string;
  }[];
  /** Optional Lagnam (ascendant) marker — draws the two diagonal strokes in the corner. */
  readonly isLagnam?: boolean;
}

export interface SouthIndianChartProps {
  /** What each of the 12 rasis holds. */
  houses: Readonly<Partial<Record<SouthIndianRasiId, ChartHouseData>>>;
  activeId?: SouthIndianRasiId | null;
  /** Makes every box a button. */
  onSelect?: (id: SouthIndianRasiId) => void;
  /** What stands in the open middle. */
  center?: ReactNode;
  ariaLabel?: string;
  className?: string;
}

/** The square chart as it is drawn at home. It takes its ink from whatever it is drawn on. */
export function SouthIndianChart({
  houses,
  activeId,
  onSelect,
  center,
  ariaLabel = 'South Indian rasi chart',
  className,
}: SouthIndianChartProps) {
  return (
    <div role="region" aria-label={ariaLabel} className={cn('nz-chart', className)}>
      {SOUTH_INDIAN_HOUSES.map((slot) => {
        const data = houses[slot.id];
        const active = activeId === slot.id;
        const Tag = onSelect ? 'button' : 'div';
        return (
          <Tag
            key={slot.id}
            type={onSelect ? 'button' : undefined}
            onClick={onSelect ? () => onSelect(slot.id) : undefined}
            aria-pressed={onSelect ? active : undefined}
            data-active={active || undefined}
            data-full={Boolean(data?.occupants?.length) || undefined}
            style={{ gridRow: slot.row, gridColumn: slot.col }}
          >
            {data?.isLagnam && (
              <svg aria-hidden viewBox="0 0 24 24" className="nz-chart-lagnam">
                <path d="M0 15L15 0M0 22L22 0" />
              </svg>
            )}
            <b>{data?.name ?? slot.id}</b>
            {data?.occupants && data.occupants.length > 0 && (
              <span className="nz-chart-in" data-many={data.occupants.length > 2 || undefined}>
                {data.occupants.map((occ) => (
                  <small key={occ.id} style={occ.accent ? { color: occ.accent } : undefined}>
                    {occ.label}
                  </small>
                ))}
              </span>
            )}
          </Tag>
        );
      })}
      <div className="nz-chart-middle">{center}</div>
    </div>
  );
}
