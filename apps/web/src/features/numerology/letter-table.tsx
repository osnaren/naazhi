'use client';

import { pick } from '@naazhi/i18n';
import type { Letter, NumerologySystem } from '@naazhi/numerology';
import { useLocale } from 'next-intl';
import { useFormatNumber } from './use-format-number';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('') as Letter[];

/** Each number with the letters that carry it. The letters of the current name are lit. */
export function LetterTable({
  system,
  used,
}: {
  system: NumerologySystem;
  used: ReadonlySet<string>;
}) {
  const locale = useLocale();
  const fmt = useFormatNumber();
  const values = Array.from(new Set(Object.values(system.table))).sort((a, b) => a - b);
  return (
    <div className="nz-letters">
      <h2 className="font-display">{pick(system.name, locale)}</h2>
      <p>{pick(system.description, locale)}</p>
      <dl>
        {values.map((v) => (
          <div key={v}>
            <dt>{fmt(v)}</dt>
            {ALPHABET.filter((l) => system.table[l] === v).map((l) => (
              <dd key={l} data-used={used.has(l) || undefined}>
                {l}
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </div>
  );
}
