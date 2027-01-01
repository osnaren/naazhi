'use client';

import * as Radix from '@radix-ui/react-popover';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import './popover.css';

export const Popover = Radix.Root;
export const PopoverTrigger = Radix.Trigger;

/** A small leaf let down under the button that opened it. */
export function LeafPanel({ title, children }: { title: string; children: ReactNode }) {
  const nav = useTranslations('nav');
  return (
    <Radix.Portal>
      <Radix.Content
        align="end"
        sideOffset={8}
        aria-label={title}
        // The bar at the bottom stays free, and a long panel scrolls inside itself.
        collisionPadding={{ top: 12, right: 12, bottom: 84, left: 12 }}
        className="leaf-panel"
        data-lenis-prevent
      >
        <div className="leaf-panel-head">
          <h2>{title}</h2>
          <Radix.Close aria-label={nav('close')}>
            <X className="size-5.5" aria-hidden />
          </Radix.Close>
        </div>
        {children}
      </Radix.Content>
    </Radix.Portal>
  );
}
