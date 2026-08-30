import { Canvas, Picture, createPicture } from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

import type { RenderSnapshot } from '../game/snapshot';
import { GRID_H, GRID_W } from '../sim/constants';
import { drawBoard } from './entities/board';
import { drawEnemies } from './entities/enemies';
import { drawParty } from './entities/party';
import { drawPickups } from './entities/pickups';
import { drawProjectiles } from './entities/projectiles';

type Props = {
  snapshot: SharedValue<RenderSnapshot>;
  alpha: SharedValue<number>;
  cellSize: number;
};

/**
 * One Skia canvas for the whole board. The picture is rebuilt every display
 * frame in a worklet from the latest sim snapshot plus the interpolation
 * alpha — the React tree here is static and never re-renders during play.
 */
export function Board({ snapshot, alpha, cellSize }: Props) {
  const width = GRID_W * cellSize;
  const height = GRID_H * cellSize;

  const picture = useDerivedValue(() => {
    'worklet';
    const snap = snapshot.value;
    const a = alpha.value;
    return createPicture((canvas) => {
      // Back to front: floor+walls, pickups, projectiles, enemies, party.
      drawBoard(canvas, cellSize);
      drawPickups(canvas, snap.pickups, cellSize);
      drawProjectiles(canvas, snap.projectiles, a, cellSize);
      drawEnemies(canvas, snap.enemies, a, cellSize);
      drawParty(canvas, snap.party, a, cellSize);
    });
  }, [snapshot, alpha, cellSize]);

  return (
    <Canvas style={{ width, height }}>
      <Picture picture={picture} />
    </Canvas>
  );
}
