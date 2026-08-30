import type { PartyClassId } from '../data/partyClasses';
import type { EnemyTypeId } from '../data/enemyTypes';

export type { PartyClassId, EnemyTypeId };

export type Dir = 'up' | 'down' | 'left' | 'right';
export type Cell = { x: number; y: number };

export type EntityId = string; // monotonic counter, never reused within a run

export type PartyUnit = {
  id: EntityId;
  classId: PartyClassId;
  cell: Cell;
  prevCell: Cell;
  facing: Dir;
  attackCooldown: number; // ticks until it can fire again
  spawnTick: number; // for entry animation
};

export type Enemy = {
  id: EntityId;
  typeId: EnemyTypeId;
  cell: Cell;
  prevCell: Cell;
  hp: number;
  moveCooldown: number; // ticks until it moves again
  spawnTick: number;
  dir?: Dir; // held direction for 'charge' movement; picked on spawn
};

export type Projectile = {
  id: EntityId;
  ownerId: EntityId;
  cell: Cell;
  prevCell: Cell;
  dir: Dir;
  speed: number; // cells advanced per tick
  damage: number;
  rangeRemaining: number; // cells left before it expires
};

export type Pickup = {
  id: EntityId;
  cell: Cell;
  classId: PartyClassId;
  ttlTicks: number; // despawns at 0
};

export type Edge = 'top' | 'bottom' | 'left' | 'right';

export type SpawnEntry = { typeId: EnemyTypeId; edge: Edge };

export type Wave = {
  spawns: SpawnEntry[];
  ticksBetweenSpawns: number;
  ticksAfterClear: number; // gap before the next wave begins
};

export type LevelDef = {
  id: string;
  tickMs: number;
  waves: Wave[];
};

export type WaveState = {
  index: number; // 0-based index into the level's wave list
  spawnsRemaining: SpawnEntry[];
  ticksUntilNextSpawn: number;
  ticksUntilNextWave: number | null; // set during the gap between waves
};

export type GameStatus = 'playing' | 'won' | 'lost';

export type GameState = {
  tick: number;
  status: GameStatus;
  grid: { w: number; h: number };
  party: PartyUnit[]; // index 0 is the head
  enemies: Enemy[];
  projectiles: Projectile[];
  pickups: Pickup[];
  bufferedDir: Dir | null; // consumed at the start of the next tick
  wave: WaveState;
  rngState: number; // mulberry32 seed carrier
  nextEntityId: number;
  score: number;
  levelId: string;
};
