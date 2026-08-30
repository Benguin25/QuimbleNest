import { useCallback, useMemo, useRef } from 'react';
import { runOnJS, useFrameCallback, useSharedValue } from 'react-native-reanimated';

import { LEVELS } from '../data/levels/level1';
import { MAX_SIM_STEPS_PER_FRAME } from '../sim/constants';
import { initialState, step } from '../sim/step';
import type { Dir, GameState } from '../sim/types';
import { buildSnapshot } from './snapshot';
import { useHudStore } from './store';

function freshSeed(): string {
  // Outside the sim, wall-clock randomness is fine — the seed is the one
  // place non-determinism is allowed in.
  return `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}

/**
 * The game clock. A reanimated frame callback accumulates real elapsed
 * time on the UI thread; each display frame it issues however many sim
 * steps are due (capped at MAX_SIM_STEPS_PER_FRAME — beyond that, time is
 * dropped rather than fast-forwarded) over to the JS thread, where the
 * sim advances and publishes a fresh snapshot into a shared value.
 *
 * Interpolation alpha is computed against the tick carried inside the
 * snapshot itself, so a snapshot that arrives a frame late clamps at 1
 * (entities rest in their current cell) instead of snapping backwards.
 */
export function useGameLoop(levelId: string) {
  const tickMs = LEVELS[levelId].tickMs;
  const syncFromSim = useHudStore((s) => s.syncFromSim);

  const stateRef = useRef<GameState | null>(null);
  const pendingDirRef = useRef<Dir | null>(null);
  if (stateRef.current === null) {
    stateRef.current = initialState(levelId, freshSeed());
  }

  const snapshot = useSharedValue(buildSnapshot(stateRef.current));
  const alpha = useSharedValue(0);
  const clockMs = useSharedValue(0);
  const issuedTick = useSharedValue(0);

  const advance = useCallback(
    (steps: number) => {
      let s = stateRef.current;
      if (!s) return;
      for (let i = 0; i < steps && s.status === 'playing'; i++) {
        s = step(s, pendingDirRef.current);
        pendingDirRef.current = null;
      }
      stateRef.current = s;
      snapshot.value = buildSnapshot(s);
      syncFromSim(s);
    },
    [snapshot, syncFromSim],
  );

  useFrameCallback((info) => {
    'worklet';
    const dt = info.timeSincePreviousFrame;
    if (dt !== null) {
      clockMs.value += dt;
    }

    const target = Math.floor(clockMs.value / tickMs);
    let due = target - issuedTick.value;
    if (due > 0) {
      if (due > MAX_SIM_STEPS_PER_FRAME) {
        // Stalled: drop the excess time instead of fast-forwarding.
        clockMs.value -= (due - MAX_SIM_STEPS_PER_FRAME) * tickMs;
        due = MAX_SIM_STEPS_PER_FRAME;
      }
      issuedTick.value += due;
      runOnJS(advance)(due);
    }

    const a = (clockMs.value - snapshot.value.tick * tickMs) / tickMs;
    alpha.value = a < 0 ? 0 : a > 1 ? 1 : a;
  });

  const submitDir = useCallback((dir: Dir) => {
    // Overwrites anything already buffered; consumed at the next tick.
    pendingDirRef.current = dir;
  }, []);

  const restart = useCallback(() => {
    const s = initialState(levelId, freshSeed());
    stateRef.current = s;
    pendingDirRef.current = null;
    clockMs.value = 0;
    issuedTick.value = 0;
    alpha.value = 0;
    snapshot.value = buildSnapshot(s);
    syncFromSim(s);
  }, [levelId, alpha, clockMs, issuedTick, snapshot, syncFromSim]);

  return useMemo(
    () => ({ snapshot, alpha, submitDir, restart, tickMs }),
    [snapshot, alpha, submitDir, restart, tickMs],
  );
}
