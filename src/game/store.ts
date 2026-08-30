import { create } from 'zustand';

import type { GameState, GameStatus } from '../sim/types';

/**
 * The only bridge from the sim to React. Components subscribe to these
 * four fields; everything else is read inside the render loop from refs
 * and shared values, so React re-renders only when these change.
 */
type HudState = {
  status: GameStatus;
  score: number;
  waveIndex: number;
  partyLength: number;
  syncFromSim: (s: GameState) => void;
};

export const useHudStore = create<HudState>((set) => ({
  status: 'playing',
  score: 0,
  waveIndex: 0,
  partyLength: 0,
  syncFromSim: (s) =>
    set((prev) => {
      if (
        prev.status === s.status &&
        prev.score === s.score &&
        prev.waveIndex === s.wave.index &&
        prev.partyLength === s.party.length
      ) {
        return prev;
      }
      return {
        status: s.status,
        score: s.score,
        waveIndex: s.wave.index,
        partyLength: s.party.length,
      };
    }),
}));
