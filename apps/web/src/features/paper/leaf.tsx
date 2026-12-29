'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export const LEAVES = [
  'nalla',
  'gowri',
  'abhijit',
  'rahu',
  'yama',
  'gulikai',
  'thithi',
  'star',
  'yogam',
  'karanam',
  'soolam',
  'chandrashtamam',
] as const;
export type LeafId = (typeof LEAVES)[number];

const LESSON: Partial<Record<LeafId, string>> = { star: '/nakshatras' };

/** A palm leaf slides up and explains one word. */
export function Leaf({ id, onClose }: { id: LeafId | null; onClose: () => void }) {
  const t = useTranslations('paper');
  return (
    <Dialog.Root open={id !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="pp-leaf-shade" />
        <Dialog.Content className="pp-leaf olai-grain" onOpenAutoFocus={(e) => e.preventDefault()}>
          {id && (
            <>
              <i className="pp-leaf-hole" aria-hidden />
              <Dialog.Title className="pp-leaf-title">{t(`names.${id}`)}</Dialog.Title>
              <Dialog.Description className="pp-leaf-body">{t(`leaf.${id}`)}</Dialog.Description>
              <Link href={LESSON[id] ?? '/glossary'} className="pp-leaf-link">
                {t('learnMore')}
              </Link>
              <Dialog.Close className="pp-leaf-close" aria-label={t('close')}>
                <X className="size-5" />
              </Dialog.Close>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
