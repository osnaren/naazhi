'use client';

import { LIGHT_VALUES } from '@naazhi/ui';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { OlaiToastRegion } from '@/components/ui/olai-toast';
import { Letters } from './letters';
import { SettingsSync } from './settings-sync';
import { Wheel } from './wheel';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      value={LIGHT_VALUES}
      defaultTheme="system"
      enableColorScheme={false}
      disableTransitionOnChange
      storageKey="naazhi.light"
    >
      <SettingsSync />
      <Letters />
      <Wheel />
      {children}
      <OlaiToastRegion />
    </ThemeProvider>
  );
}
