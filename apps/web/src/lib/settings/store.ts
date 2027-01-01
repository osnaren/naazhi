'use client';

import type { RasiId } from '@naazhi/core';
import type { NumeralScript } from '@naazhi/i18n';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type MotionPreference = 'system' | 'full' | 'reduced';
export type DasaYearPreference = 'solar' | 'gregorian' | 'savana';

interface SettingsState {
  sound: boolean;
  volume: number;
  haptics: boolean;
  motion: MotionPreference;
  numerals: NumeralScript;
  myRasi: RasiId | null;
  dasaYear: DasaYearPreference;
  setSound: (sound: boolean) => void;
  setVolume: (volume: number) => void;
  setHaptics: (haptics: boolean) => void;
  setMotion: (motion: MotionPreference) => void;
  setNumerals: (numerals: NumeralScript) => void;
  setMyRasi: (rasi: RasiId | null) => void;
  setDasaYear: (dasaYear: DasaYearPreference) => void;
}

/** Personal preferences, kept in localStorage on this device only. Theme lives in next-themes. */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      sound: false,
      volume: 0.7,
      haptics: true,
      motion: 'system',
      numerals: 'latin',
      myRasi: null,
      dasaYear: 'solar',
      setSound: (sound) => set({ sound }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      setHaptics: (haptics) => set({ haptics }),
      setMotion: (motion) => set({ motion }),
      setNumerals: (numerals) => set({ numerals }),
      setMyRasi: (myRasi) => set({ myRasi }),
      setDasaYear: (dasaYear) => set({ dasaYear }),
    }),
    { name: 'naazhi.settings', version: 2 },
  ),
);
