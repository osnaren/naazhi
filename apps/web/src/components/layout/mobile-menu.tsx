'use client';

import { gsap, useGSAP, useReducedMotion } from '@naazhi/motion';
import { IconButton, Kolam } from '@naazhi/ui';
import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Link, usePathname } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { LocaleSwitch } from './locale-switch';

/** Full-screen menu for phones and tablets, with a staggered reveal. */
export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const feedback = useFeedback();

  // Close the menu after navigating: adjust state during render when the path changes.
  const [openedAt, setOpenedAt] = useState(pathname);
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    if (open) setOpen(false);
  }
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  useGSAP(
    () => {
      if (!open || reduced || !panel.current) return;
      gsap.from(panel.current.querySelectorAll('[data-item]'), {
        y: 40,
        opacity: 0,
        duration: 0.9,
        stagger: 0.06,
        ease: 'expo.out',
      });
    },
    { dependencies: [open, reduced], scope: panel },
  );

  return (
    <div className="lg:hidden">
      <IconButton
        label={open ? t('close') : t('menu')}
        aria-expanded={open}
        onClick={() => {
          feedback.play('tap');
          setOpen((o) => !o);
        }}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </IconButton>
      {open && (
        <div
          ref={panel}
          className="fixed inset-0 top-16 z-30 flex flex-col justify-between overflow-y-auto bg-bg px-6 pt-8 pb-10 sm:top-18"
        >
          <nav aria-label={t('primary')}>
            <ul className="space-y-1">
              {links.map((l) => (
                <li key={l.href} data-item>
                  <Link
                    href={l.href}
                    className="block border-b border-line py-4 font-display text-4xl text-ink transition-colors hover:text-gold lang-ta:text-3xl"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div data-item className="flex items-center justify-between">
            <LocaleSwitch />
            <Kolam className="size-14 opacity-60" />
          </div>
        </div>
      )}
    </div>
  );
}
