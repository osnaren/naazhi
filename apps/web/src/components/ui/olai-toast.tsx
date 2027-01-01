'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { create } from 'zustand';

export type ToastTone = 'lamp' | 'plain' | 'quiet';

export interface OlaiToastItem {
  readonly id: number;
  readonly title: string;
  readonly detail?: string;
  readonly tone: ToastTone;
  readonly sticky?: boolean;
}

interface ToastStore {
  items: readonly OlaiToastItem[];
  push: (item: Omit<OlaiToastItem, 'id' | 'tone'> & { tone?: ToastTone }) => number;
  dismiss: (id: number) => void;
}

let seq = 1;

export const useToastStore = create<ToastStore>((set) => ({
  items: [],
  push: ({ title, detail, tone = 'lamp', sticky = false }) => {
    const id = seq++;
    set((s) => ({ items: [...s.items.slice(-2), { id, title, detail, tone, sticky }] }));
    if (!sticky && typeof window !== 'undefined') {
      window.setTimeout(() => {
        set((s) => ({ items: s.items.filter((x) => x.id !== id) }));
      }, 3600);
    }
    return id;
  },
  dismiss: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
}));

/** Show a tactile cured palm-leaf slip notification anywhere in Naazhi. */
export const showToast = (
  title: string,
  options: { detail?: string; tone?: ToastTone; sticky?: boolean } = {},
) => useToastStore.getState().push({ title, ...options });

/** Persistent polite live region rendering Naazhi's signature punched palm-leaf ribbon toasts. */
export function OlaiToastRegion() {
  const t = useTranslations('toast');
  const items = useToastStore((s) => s.items);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div className="nz-toast-stack" role="status" aria-live="polite" aria-atomic="true">
      {items.map((item) => (
        <div key={item.id} className="nz-toast olai-grain" data-tone={item.tone}>
          <i className="nz-toast-hole" aria-hidden />
          <div className="nz-toast-copy">
            <strong>{item.title}</strong>
            {item.detail && <small>{item.detail}</small>}
          </div>
          <button
            type="button"
            className="nz-toast-close"
            aria-label={t('dismiss')}
            onClick={() => dismiss(item.id)}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
