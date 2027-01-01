'use client';

import { type Locale } from '@naazhi/i18n';
import { Button } from '@naazhi/ui';
import { Lock, PenLine, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { showToast } from '@/components/ui/olai-toast';
import { reportFault } from '@/lib/report-fault';
import { useFeedback } from '@/lib/settings/use-feedback';
import { birthWords, useBirth, useLeaves, type Birth, type KeptLeaf } from './birth';
import { BirthForm } from './birth-form';
import './birth.css';

/**
 * The leaf a tool reads from. Folded, it is one line that says whose birth this is. Opened, it is
 * the form it was written with. The same leaf lies on the table of every tool.
 */
export function BirthLeaf({
  note,
  onWritten,
}: {
  /** What to say under the leaf while it still holds this very moment. */
  note?: string;
  /** After a new birth is written or another leaf is taken. */
  onWritten?: (birth: Birth) => void;
}) {
  const t = useTranslations('birth');
  const locale = useLocale() as Locale;
  const feedback = useFeedback();
  const { birth, isNow } = useBirth();
  const { kept, write, keep, take, forget } = useLeaves();
  const [open, setOpen] = useState(false);
  const [bundle, setBundle] = useState(false);
  const change = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // The keyboard goes back to the button that opened the form, not to the top of the page.
  useEffect(() => {
    if (wasOpen.current && !open) change.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  if (!birth) return <div className="bl bl-wait" aria-hidden />;

  const name = (label: string) => label || t('unnamed');
  const others = kept.filter((k) => k.id !== birth.id);
  const [day, time, place] = birthWords(birth, locale, t('timeUnknownShort'));

  const written = (next: Birth) => {
    write(next);
    setOpen(false);
    feedback.play('reveal');
    onWritten?.(next);
  };
  const takeLeaf = async (leaf: KeptLeaf) => {
    try {
      const next = await take(leaf);
      if (!next) return;
      setBundle(false);
      feedback.play('reveal');
      onWritten?.(next);
    } catch (error) {
      reportFault(error);
      feedback.play('error');
      showToast(t('keepFailed'));
    }
  };
  const keepLeaf = async () => {
    try {
      await keep();
      feedback.play('success');
      showToast(t('kept'), { detail: name(birth.name) });
    } catch (error) {
      reportFault(error);
      feedback.play('error');
      showToast(t('keepFailed'));
    }
  };

  return (
    <section
      className="bl"
      data-open={open || undefined}
      data-more={others.length > 0 || undefined}
    >
      <div className="bl-leaf nz-leaf olai-grain">
        <i className="bl-hole" aria-hidden />
        {open ? (
          <BirthForm
            from={isNow ? null : birth}
            locale={locale}
            onDone={written}
            onCancel={() => setOpen(false)}
          />
        ) : (
          <div className="bl-strip">
            <div className="bl-words">
              <b>{isNow ? t('nowName') : name(birth.name)}</b>
              <p>
                <span>{day}</span>
                <span>{time}</span>
                <span>{place}</span>
              </p>
            </div>
            <Button
              ref={change}
              size="sm"
              variant={isNow ? 'primary' : 'outline'}
              className="bl-change"
              icon={<PenLine className="size-4 shrink-0" aria-hidden />}
              onClick={() => {
                feedback.play('paperTear');
                setOpen(true);
              }}
            >
              {isNow ? t('writeMine') : t('change')}
            </Button>
          </div>
        )}
        {!open && !isNow && !birth.id && (
          <button type="button" className="bl-keep" onClick={keepLeaf}>
            <Lock className="size-4 shrink-0" aria-hidden />
            <span>
              <b>{t('keep')}</b>
              <small>{t('keepHint')}</small>
            </span>
          </button>
        )}
      </div>

      {!open && isNow && <p className="bl-note">{note ?? t('nowHint')}</p>}

      {!open && others.length > 0 && (
        <div className="bl-bundle">
          <button
            type="button"
            className="bl-bundle-open"
            aria-expanded={bundle}
            onClick={() => {
              feedback.play('tap');
              setBundle((v) => !v);
            }}
          >
            {t('others')} · {others.length}
          </button>
          {bundle && (
            <ul>
              {others.map((leaf) => (
                <li key={leaf.id} className="nz-leaf">
                  <button type="button" onClick={() => takeLeaf(leaf)}>
                    {name(leaf.label)}
                  </button>
                  <button
                    type="button"
                    aria-label={t('forget', { name: name(leaf.label) })}
                    onClick={async () => {
                      await forget(leaf);
                      feedback.play('tap');
                      showToast(t('forgotten'));
                    }}
                  >
                    <Trash2 className="size-4.5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
