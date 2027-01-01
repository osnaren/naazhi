'use client';

import { useTranslations } from 'next-intl';
import { useNameHistory, type HistoryEntry } from './use-history';
import { useFormatNumber } from './use-format-number';

export function NameHistory({ onPick }: { onPick: (entry: HistoryEntry) => void }) {
  const t = useTranslations('numerology');
  const entries = useNameHistory((s) => s.entries);
  const clear = useNameHistory((s) => s.clear);
  const fmt = useFormatNumber();

  return (
    <div className="nz-tried">
      <h2 className="font-display">{t('history')}</h2>
      {entries.length === 0 ? (
        <p>{t('historyEmpty')}</p>
      ) : (
        <>
          <ul>
            {entries.map((e) => (
              <li key={`${e.name}-${e.system}`}>
                <button type="button" onClick={() => onPick(e)}>
                  <span>{e.name}</span> <b>{fmt(e.root)}</b>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={clear} className="nz-tried-clear">
            {t('clearHistory')}
          </button>
        </>
      )}
    </div>
  );
}
