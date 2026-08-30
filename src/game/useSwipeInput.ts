import { useMemo } from 'react';
import { Gesture } from 'react-native-gesture-handler';
import { runOnJS, useSharedValue } from 'react-native-reanimated';

import type { Dir } from '../sim/types';

const SWIPE_THRESHOLD_PT = 24;

/**
 * Pan gesture over the board. The first time a drag exceeds the threshold
 * on either axis it resolves to the dominant axis and reports once for
 * that gesture — a fast flick registers before the finger lifts.
 */
export function useSwipeInput(onDir: (dir: Dir) => void) {
  const resolved = useSharedValue(false);

  return useMemo(
    () =>
      Gesture.Pan()
        .minDistance(1)
        .onBegin(() => {
          'worklet';
          resolved.value = false;
        })
        .onUpdate((e) => {
          'worklet';
          if (resolved.value) return;
          const ax = Math.abs(e.translationX);
          const ay = Math.abs(e.translationY);
          if (ax <= SWIPE_THRESHOLD_PT && ay <= SWIPE_THRESHOLD_PT) return;
          resolved.value = true;
          const dir: Dir =
            ax >= ay
              ? e.translationX > 0
                ? 'right'
                : 'left'
              : e.translationY > 0
                ? 'down'
                : 'up';
          runOnJS(onDir)(dir);
        }),
    [onDir, resolved],
  );
}
