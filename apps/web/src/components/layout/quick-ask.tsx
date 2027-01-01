'use client';

import { IconButton } from '@naazhi/ui';
import * as Dialog from '@radix-ui/react-dialog';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';

// The panel carries the whole calendar with it, so it is fetched only when someone asks.
const AskPanel = dynamic(() => import('@/features/ask/ask-panel').then((m) => m.AskPanel));

/** The magnifying glass in the header. ⌘K or Ctrl K opens it too. */
export function QuickAsk({ hotkey = true }: { hotkey?: boolean }) {
  const controls = useTranslations('controls');
  const feedback = useFeedback();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      setOpen((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotkey]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        feedback.play('tap');
        setOpen(next);
      }}
    >
      <Dialog.Trigger asChild>
        <IconButton label={controls('askButton')} active={open}>
          <Search className="size-4.5" aria-hidden />
        </IconButton>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="nz-ask-shade" />
        <AskPanel onClose={() => setOpen(false)} />
      </Dialog.Portal>
    </Dialog.Root>
  );
}
