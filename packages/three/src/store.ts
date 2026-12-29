import { create } from 'zustand';

interface StageState {
  /** True once the shared canvas has drawn its first frame. */
  ready: boolean;
  setReady: (ready: boolean) => void;
  /** How many things on the page want to be drawn in 3D. With none, no canvas is loaded at all. */
  wanted: number;
  /** Asks for the canvas. Call what it returns when it is no longer needed. */
  want: () => () => void;
}

/** Shared state between the single WebGL canvas and the DOM views that draw into it. */
export const useStage = create<StageState>((set) => ({
  ready: false,
  setReady: (ready) => set({ ready }),
  wanted: 0,
  want: () => {
    set((s) => ({ wanted: s.wanted + 1 }));
    let held = true;
    return () => {
      if (held) set((s) => ({ wanted: s.wanted - 1 }));
      held = false;
    };
  },
}));
