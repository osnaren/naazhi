'use client';

import { SmoothScroll } from '@naazhi/motion';
import { LIGHT_VALUES } from '@naazhi/ui';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { Letters } from './letters';
import { SettingsSync } from './settings-sync';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      value={LIGHT_VALUES}
      defaultTheme="system"
      enableColorScheme={false}
      storageKey="naazhi.light"
    >
      <SettingsSync />
      <Letters />
      <SmoothScroll />
      {children}
    </ThemeProvider>
  );
}
