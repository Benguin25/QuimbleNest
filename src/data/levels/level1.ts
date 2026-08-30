import type { Edge, LevelDef, SpawnEntry, Wave } from '../../sim/types';
import type { EnemyTypeId } from '../enemyTypes';

const EDGE_CYCLE: Edge[] = ['top', 'left', 'right', 'bottom'];

/** Expand counts into a spawn list with edges cycling top → left → right → bottom. */
function spawnList(counts: [EnemyTypeId, number][]): SpawnEntry[] {
  const entries: SpawnEntry[] = [];
  for (const [typeId, count] of counts) {
    for (let i = 0; i < count; i++) {
      entries.push({ typeId, edge: EDGE_CYCLE[entries.length % EDGE_CYCLE.length] });
    }
  }
  return entries;
}

const waves: Wave[] = [
  { spawns: spawnList([['grub', 4]]), ticksBetweenSpawns: 12, ticksAfterClear: 25 },
  { spawns: spawnList([['grub', 6]]), ticksBetweenSpawns: 10, ticksAfterClear: 25 },
  { spawns: spawnList([['grub', 4], ['charger', 2]]), ticksBetweenSpawns: 10, ticksAfterClear: 30 },
  { spawns: spawnList([['grub', 6], ['charger', 4]]), ticksBetweenSpawns: 8, ticksAfterClear: 30 },
  { spawns: spawnList([['grub', 8], ['charger', 6]]), ticksBetweenSpawns: 6, ticksAfterClear: 0 },
];

export const LEVEL_1: LevelDef = {
  id: 'level1',
  tickMs: 180,
  waves,
};

export const LEVELS: Record<string, LevelDef> = {
  [LEVEL_1.id]: LEVEL_1,
};
