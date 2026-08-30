# Dragonline — Spec (Run 1)

Everything here is scoped to Run 1: the deterministic sim plus one playable level.

---

## 1. Grid and clock

- Grid is **15 columns × 21 rows**, portrait. Origin `(0,0)` is top-left.
- Cell size is derived at render time: `cellSize = floor(screenWidth / 15)`. The board is
  centred; leftover vertical space is HUD.
- Border cells (`x === 0`, `x === 14`, `y === 0`, `y === 20`) are **walls**.
- Tick duration is a level parameter. Level 1 uses **180ms**.
- The sim only ever advances in whole ticks. Rendering interpolates between them.

### Coordinate helpers
```ts
type Dir = 'up' | 'down' | 'left' | 'right';
type Cell = { x: number; y: number };

const DELTA: Record<Dir, Cell> = {
  up:    { x:  0, y: -1 },
  down:  { x:  0, y:  1 },
  left:  { x: -1, y:  0 },
  right: { x:  1, y:  0 },
};
```

---

## 2. State shape

```ts
type EntityId = string; // monotonic counter, never reused within a run

type PartyUnit = {
  id: EntityId;
  classId: PartyClassId;
  cell: Cell;
  prevCell: Cell;
  facing: Dir;
  attackCooldown: number;   // ticks until it can fire again
  spawnTick: number;        // for entry animation
};

type Enemy = {
  id: EntityId;
  typeId: EnemyTypeId;
  cell: Cell;
  prevCell: Cell;
  hp: number;
  moveCooldown: number;     // ticks until it moves again
  spawnTick: number;
};

type Projectile = {
  id: EntityId;
  ownerId: EntityId;
  cell: Cell;
  prevCell: Cell;
  dir: Dir;
  speed: number;            // cells advanced per tick
  damage: number;
  rangeRemaining: number;   // cells left before it expires
};

type Pickup = {
  id: EntityId;
  cell: Cell;
  classId: PartyClassId;
  ttlTicks: number;         // despawns at 0
};

type WaveState = {
  index: number;            // 0-based index into the level's wave list
  spawnsRemaining: SpawnEntry[];
  ticksUntilNextSpawn: number;
  ticksUntilNextWave: number | null; // set during the gap between waves
};

type GameState = {
  tick: number;
  status: 'playing' | 'won' | 'lost';
  grid: { w: number; h: number };
  party: PartyUnit[];        // index 0 is the head
  enemies: Enemy[];
  projectiles: Projectile[];
  pickups: Pickup[];
  bufferedDir: Dir | null;   // consumed at the start of the next tick
  wave: WaveState;
  rngState: number;          // mulberry32 seed carrier
  nextEntityId: number;
  score: number;
  levelId: string;
};
```

Party order is meaningful. `party[0]` is the head; the rest follow in order.
`party[party.length - 1]` is the tail.

---

## 3. Tick order

`step(state, input)` runs these phases in this exact order. Order changes will change
game feel, so it is fixed.

1. **Consume input.** If `bufferedDir` is set and is not the exact reverse of the head's
   current facing, set head facing to it. Clear the buffer.
2. **Move party.** Compute the head's target cell from its facing.
   - If the target is a wall, the entire party does not move this tick. Facing still updated.
   - Otherwise: every unit sets `prevCell = cell`. The head moves to the target. Unit `i`
     for `i > 0` moves to unit `i-1`'s `prevCell` and sets its facing to the direction it
     just travelled.
   - Party units never collide with each other. Self-intersection is legal and harmless.
3. **Advance projectiles.** For each projectile, step it `speed` cells one cell at a time.
   After each single-cell step, check for an enemy in that cell. First enemy hit takes
   damage and the projectile is removed. A projectile entering a wall is removed.
   Decrement `rangeRemaining` per cell; at 0 it is removed.
4. **Party attacks.** For each unit, decrement `attackCooldown`. If it hits 0, spawn a
   projectile at the unit's cell travelling in the unit's `facing`, and reset the cooldown
   to the class value. Units fire regardless of whether a target is in range.
5. **Move enemies.** For each enemy, decrement `moveCooldown`. At 0, move one cell using
   the enemy's movement rule, reset cooldown. Walls block; a blocked enemy stays put and
   its cooldown still resets.
6. **Resolve enemy/party collisions.** Any enemy sharing a cell with any party unit:
   both the enemy and that single party unit are removed. If more than one party unit is
   in that cell, only the one closest to the head is removed. If the head is removed, the
   next unit in the array becomes the head and keeps its own facing.
7. **Resolve pickups.** If the head's cell contains a pickup, remove the pickup and append
   a new party unit at the tail. The new unit spawns at the current tail's `prevCell`, with
   `prevCell` equal to that same cell and facing copied from the tail. Decrement all
   pickup `ttlTicks`; remove any at 0.
8. **Wave spawner.** See section 6.
9. **Resolve status.** If `party.length === 0`, status is `lost`. Else if all waves are
   exhausted and `enemies.length === 0`, status is `won`.
10. **Increment tick.**

Once `status !== 'playing'`, `step` returns state unchanged.

---

## 4. Party classes

Two for Run 1. Data-driven from a single table so Run 2 can add more without touching logic.

| id | name | attack cooldown | projectile speed | range | damage |
|---|---|---|---|---|---|
| `ember` | Ember Wyrmling | 5 ticks | 2 cells/tick | 6 cells | 1 |
| `frost` | Frost Wyrmling | 8 ticks | 1 cell/tick | 9 cells | 2 |

Every party unit has 1 effective HP — any enemy contact removes it.

Starting party: three `ember` units at cells `(7,15)`, `(7,16)`, `(7,17)`, all facing `up`.

---

## 5. Enemy types

| id | name | hp | move cooldown | movement rule |
|---|---|---|---|---|
| `grub` | Cave Grub | 1 | 3 ticks | Greedy step toward the head. Prefer the axis with the larger absolute distance; tie-break to horizontal. |
| `charger` | Ash Charger | 2 | 2 ticks | Picks a straight direction toward the head on spawn and holds it until blocked by a wall, then re-picks. |

Enemies pass through each other freely. Enemies do not collide with projectiles fired by
other enemies (there are none in Run 1).

Killing an enemy adds to score: `grub` = 10, `charger` = 25.

---

## 6. Level 1 and waves

```ts
type SpawnEntry = { typeId: EnemyTypeId; edge: 'top'|'bottom'|'left'|'right' };

type Wave = {
  spawns: SpawnEntry[];
  ticksBetweenSpawns: number;
  ticksAfterClear: number;    // gap before the next wave begins
};
```

Spawn position: pick a uniformly random non-corner cell along the given edge's inner
row/column (one cell in from the wall), using the seeded RNG.

**Level 1** — `tickMs: 180`, five waves:

| Wave | Spawns | Between spawns | Gap after |
|---|---|---|---|
| 1 | 4 × grub | 12 ticks | 25 ticks |
| 2 | 6 × grub | 10 ticks | 25 ticks |
| 3 | 4 × grub, 2 × charger | 10 ticks | 30 ticks |
| 4 | 6 × grub, 4 × charger | 8 ticks | 30 ticks |
| 5 | 8 × grub, 6 × charger | 6 ticks | — |

Edges cycle `top → left → right → bottom` in order across each wave's spawn list.

A wave advances when its `spawns` list is empty **and** `enemies.length === 0`, after
which `ticksAfterClear` elapses.

**Pickups.** One egg spawns during each inter-wave gap, 10 ticks in, at a uniformly random
empty non-wall cell at least 3 cells from the head. `ttlTicks: 120`. Class alternates
`ember`, `frost`, `ember`, `frost`. Max party size is 12; if the party is full, no egg spawns.

---

## 7. Input

- Swipe anywhere on the board. A swipe of more than 24pt resolves to the dominant axis.
- The resolved direction is written to `bufferedDir`, overwriting anything already there.
- Reversal into the exact opposite of the head's current facing is rejected at consume time
  (phase 1), not at input time.
- Optional secondary control for testing: on-screen d-pad behind a dev flag.

---

## 8. Rendering

Skia canvas, one `<Canvas>` for the whole board.

- The frame clock runs in a reanimated frame callback. It accumulates real elapsed ms,
  and calls `step` as many times as needed to catch up, capped at 4 steps per frame so a
  stall does not fast-forward the game.
- `alpha = clamp(accumulator / tickMs, 0, 1)`.
- Every moving entity renders at `lerp(prevCell, cell, alpha) * cellSize`.
- **Draw entities keyed by `entity.id`.** Not by array index.
- Draw order, back to front: floor grid, walls, pickups, projectiles, enemies, party, head marker.

Placeholder visuals for Run 1:
- Walls: dark grey squares
- Party `ember`: orange rounded square. `frost`: light blue rounded square. Head gets a
  white outline and a small triangle showing facing.
- Enemies: `grub` green circle, `charger` red circle with a thicker stroke
- Projectiles: small squares tinted to the owner's class
- Pickups: yellow circle with a ring

HUD above the board: wave number, party count, score. Below: a restart button.
Win and loss states render a simple centred overlay with score and a restart button.

React must only re-render on changes to `status`, `score`, `wave.index`, and
`party.length`. Everything else is read inside the render loop from a ref.

---

## 9. Determinism and testing

- `mulberry32` seeded from `levelId + runSeed`. The whole sim reads randomness only through
  `nextRandom(state)` which returns `[value, newRngState]`.
- No `Math.random`, `Date.now`, or `performance.now` anywhere under `src/sim/`.
- The sim package must import nothing from React, React Native, or Skia.

Required tests (plain Node, no renderer):
1. A fixed seed plus a fixed input script produces an identical final state hash across runs.
2. Party follow: after N ticks with turns, unit `i` occupies the cell the head occupied `i` ticks ago.
3. Growth: collecting an egg increases party length by 1 and does not displace any existing unit.
4. Head death: an enemy hitting the head removes exactly one unit and promotes the next.
5. Mid-line death: an enemy hitting unit 2 of 5 removes only that unit and the line closes up.
6. Wall block: the party does not move into a wall and the tick still resolves.
7. Projectile: hits the first enemy in its path, not the second, and expires at max range.
8. Loss: party length 0 sets status `lost` and further `step` calls are inert.
9. Win: all waves cleared with enemies empty sets status `won`.
10. Reversal input is rejected and the head continues on its previous facing.

---

## 10. File layout

```
src/
  sim/
    types.ts
    constants.ts
    rng.ts
    grid.ts
    step.ts            // the tick pipeline, phases as named functions
    phases/
      input.ts
      moveParty.ts
      projectiles.ts
      attacks.ts
      moveEnemies.ts
      collisions.ts
      pickups.ts
      spawner.ts
      status.ts
    __tests__/
  data/
    partyClasses.ts
    enemyTypes.ts
    levels/level1.ts
  game/
    useGameLoop.ts     // reanimated frame callback, accumulator, step calls
    useSwipeInput.ts
  render/
    Board.tsx
    entities/
    Hud.tsx
    Overlay.tsx
  app/
    index.tsx          // menu
    play.tsx           // the game screen
```

---

## 11. Explicitly out of scope for Run 1

Art, audio, haptics, menus beyond a start button, multiple levels, unlocks, persistence,
ads, IAP, settings, tutorials, elites, boss waves, enemy projectiles, party unit HP above 1.
