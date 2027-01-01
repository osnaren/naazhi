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
  'karinaal',
] as const;
export type LeafId = (typeof LEAVES)[number];

const DESTINATION: Record<LeafId, { href: string; labelKey: 'lesson' | 'stars' | 'glossary' }> = {
  nalla: { href: '/learn/five-limbs-of-panchangam', labelKey: 'lesson' },
  gowri: { href: '/learn/five-limbs-of-panchangam', labelKey: 'lesson' },
  abhijit: { href: '/learn/five-limbs-of-panchangam', labelKey: 'lesson' },
  rahu: { href: '/learn/five-limbs-of-panchangam', labelKey: 'lesson' },
  yama: { href: '/learn/five-limbs-of-panchangam', labelKey: 'lesson' },
  gulikai: { href: '/learn/five-limbs-of-panchangam', labelKey: 'lesson' },
  thithi: { href: '/learn/five-limbs-of-panchangam', labelKey: 'lesson' },
  star: { href: '/nakshatras', labelKey: 'stars' },
  yogam: { href: '/learn/five-limbs-of-panchangam', labelKey: 'lesson' },
  karanam: { href: '/learn/five-limbs-of-panchangam', labelKey: 'lesson' },
  soolam: { href: '/glossary', labelKey: 'glossary' },
  chandrashtamam: { href: '/glossary', labelKey: 'glossary' },
  karinaal: { href: '/glossary', labelKey: 'glossary' },
};

/** A palm leaf slides up and explains one word, keeping focus inside while open. */
export function Leaf({
  id,
  onClose,
  onOpenLab,
}: {
  id: LeafId | null;
  onClose: () => void;
  onOpenLab?: () => void;
}) {
  const t = useTranslations('paper');
  const dest = id ? DESTINATION[id] : null;
  return (
    <Dialog.Root open={id !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="pp-leaf-shade" />
        <Dialog.Content className="pp-leaf olai-grain">
          {id && dest && (
            <>
              <i className="pp-leaf-hole" aria-hidden />
              <Dialog.Title className="pp-leaf-title">{t(`names.${id}`)}</Dialog.Title>
              <Dialog.Description className="pp-leaf-body">{t(`leaf.${id}`)}</Dialog.Description>
              <div className="pp-leaf-actions">
                {id === 'rahu' && onOpenLab && (
                  <button
                    type="button"
                    className="pp-leaf-cta"
                    onClick={() => {
                      onClose();
                      onOpenLab();
                    }}
                  >
                    {t('leafLinks.stretch')}
                  </button>
                )}
                <Link href={dest.href} className="pp-leaf-link">
                  {t(`leafLinks.${dest.labelKey}`)}
                </Link>
              </div>
              <Dialog.Close className="pp-leaf-close" aria-label={t('close')}>
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
