import { step, initialState } from '../step';
import type { Dir, GameState } from '../types';
import { deepFreeze, freshState, makeEnemy, makeParty, makePickup, SEED } from './helpers';

function runScript(state: GameState, ticks: number, script: Record<number, Dir> = {}): GameState {
  let s = state;
  for (let t = 0; t < ticks; t++) {
    s = step(deepFreeze(s), script[t] ?? null);
  }
  return s;
}

// 1. Determinism: fixed seed + fixed input script → identical final state
// across runs. deepFreeze doubles as a mutation detector: any phase that
// mutates its input throws under strict mode.
test('1. fixed seed and input script produce an identical final state hash', () => {
  const script: Record<number, Dir> = {
    3: 'left', 9: 'down', 15: 'right', 22: 'up', 40: 'left',
    60: 'down', 90: 'right', 130: 'up', 200: 'left', 300: 'down',
  };
  const a = runScript(initialState('level1', SEED), 400, script);
  const b = runScript(initialState('level1', SEED), 400, script);
  expect(JSON.stringify(a)).toBe(JSON.stringify(b));

  // A different seed diverges (sanity that the seed actually matters).
  const c = runScript(initialState('level1', 'other-seed'), 400, script);
  expect(JSON.stringify(c)).not.toBe(JSON.stringify(a));
});

// 2. Party follow: unit i occupies the cell the head occupied i ticks ago.
test('2. followers trace the head path exactly', () => {
  const script: Record<number, Dir> = { 1: 'left', 3: 'down', 5: 'right', 7: 'up', 9: 'left' };
  let s = freshState();
  const headHistory = [s.party[0].cell];
  const N = 10;
  for (let t = 0; t < N; t++) {
    s = step(deepFreeze(s), script[t] ?? null);
    headHistory.push(s.party[0].cell);
  }
  for (let i = 0; i < s.party.length; i++) {
    expect(s.party[i].cell).toEqual(headHistory[N - i]);
  }
});

// 3. Growth: collecting an egg adds one unit and displaces nobody.
test('3. egg pickup grows the party by one without displacing any unit', () => {
  const base = freshState();
  const withEgg: GameState = {
    ...base,
    pickups: [makePickup('egg', { x: 7, y: 14 })], // head's first move target
  };

  let a: GameState = withEgg;
  let b: GameState = base;
  a = step(deepFreeze(a));
  b = step(deepFreeze(b));

  expect(a.party).toHaveLength(4);
  expect(a.pickups).toHaveLength(0);
  // The new unit is appended at the tail's start-of-tick cell.
  expect(a.party[3].cell).toEqual({ x: 7, y: 17 });
  expect(a.party[3].prevCell).toEqual(a.party[3].cell);
  expect(a.party[3].facing).toBe('up');

  // The original three units are exactly where they'd be without the egg,
  // this tick and over the next several.
  for (let t = 0; t < 6; t++) {
    for (let i = 0; i < 3; i++) {
      expect(a.party[i].cell).toEqual(b.party[i].cell);
      expect(a.party[i].id).toBe(b.party[i].id);
    }
    a = step(deepFreeze(a));
    b = step(deepFreeze(b));
  }
});

// 4. Head death: exactly one unit removed, next unit promoted.
test('4. enemy hitting the head removes one unit and promotes the next', () => {
  const base = freshState();
  const s0: GameState = {
    ...base,
    enemies: [makeEnemy('E', 'grub', { x: 7, y: 14 })], // head's move target
  };
  const s1 = step(deepFreeze(s0));

  expect(s1.party).toHaveLength(2);
  expect(s1.party.map((u) => u.id)).toEqual(['2', '3']);
  expect(s1.party[0].facing).toBe('up'); // promoted head keeps its own facing
  expect(s1.enemies).toHaveLength(0);
  expect(s1.status).toBe('playing');
});

// 5. Mid-line death: only that unit is removed and the line closes up.
test('5. enemy hitting unit 2 of 5 removes only that unit', () => {
  const base = freshState();
  const s0: GameState = {
    ...base,
    party: makeParty({ x: 7, y: 13 }, 5),
    // Unit index 2 moves from (7,15) to (7,14) this tick.
    enemies: [makeEnemy('E', 'grub', { x: 7, y: 14 })],
  };
  const s1 = step(deepFreeze(s0));

  expect(s1.party.map((u) => u.id)).toEqual(['1', '2', '4', '5']);
  expect(s1.enemies).toHaveLength(0);

  // The line closes up: the unit behind the gap follows its new
  // predecessor's prevCell (spec 3.2), so the gap moves down the line and
  // is fully closed one tick later.
  const s2 = step(deepFreeze(s1));
  expect(s2.party.map((u) => u.cell)).toEqual([
    { x: 7, y: 11 },
    { x: 7, y: 12 },
    { x: 7, y: 13 },
    { x: 7, y: 15 },
  ]);
  const s3 = step(deepFreeze(s2));
  expect(s3.party.map((u) => u.cell)).toEqual([
    { x: 7, y: 10 },
    { x: 7, y: 11 },
    { x: 7, y: 12 },
    { x: 7, y: 13 },
  ]);
});

// 6. Wall block: nobody moves, but the tick still resolves.
test('6. party blocked by a wall stays put while the tick advances', () => {
  const base = freshState();
  const s0: GameState = { ...base, party: makeParty({ x: 7, y: 1 }, 3) };
  const s1 = step(deepFreeze(s0));

  expect(s1.tick).toBe(s0.tick + 1);
  for (let i = 0; i < 3; i++) {
    expect(s1.party[i].cell).toEqual(s0.party[i].cell);
    expect(s1.party[i].facing).toBe('up');
  }
  // Other phases still ran: attack cooldowns ticked down.
  expect(s1.party[0].attackCooldown).toBe(s0.party[0].attackCooldown - 1);
});

// 7. Projectiles hit the first enemy in the path and expire at max range.
test('7. projectile hits the first enemy in its path, not the second', () => {
  const base = freshState();
  const s0: GameState = {
    ...base,
    party: [{ ...makeParty({ x: 7, y: 12 }, 1)[0], attackCooldown: 1 }],
    enemies: [
      makeEnemy('near', 'grub', { x: 7, y: 9 }),
      makeEnemy('far', 'grub', { x: 7, y: 8 }),
    ],
  };
  // Tick 1: head moves to (7,11) and fires (speed 2, range 6).
  const s1 = step(deepFreeze(s0));
  expect(s1.projectiles).toHaveLength(1);
  // Tick 2: projectile steps (7,10) then (7,9) → hits 'near' only.
  const s2 = step(deepFreeze(s1));
  expect(s2.enemies.map((e) => e.id)).toEqual(['far']);
  expect(s2.projectiles).toHaveLength(0);
  expect(s2.score).toBe(s0.score + 10);
});

test('7b. projectile expires at max range without hitting anything', () => {
  const base = freshState();
  const s0: GameState = {
    ...base,
    party: [{ ...makeParty({ x: 7, y: 18 }, 1)[0], attackCooldown: 1 }],
  };
  // Tick 1: head → (7,17), fires ember projectile: speed 2, range 6.
  let s = step(deepFreeze(s0));
  expect(s.projectiles).toHaveLength(1);
  const pid = s.projectiles[0].id;
  // Advances 2 cells/tick: alive after ticks 2 and 3 (range 2 left), gone tick 4.
  s = step(deepFreeze(s));
  expect(s.projectiles.map((p) => p.id)).toContain(pid);
  s = step(deepFreeze(s));
  expect(s.projectiles.map((p) => p.id)).toContain(pid);
  expect(s.projectiles.find((p) => p.id === pid)?.rangeRemaining).toBe(2);
  s = step(deepFreeze(s));
  expect(s.projectiles.find((p) => p.id === pid)).toBeUndefined();
});

// 8. Loss: empty party sets status lost; further steps are inert.
test('8. losing the last unit sets lost and freezes the sim', () => {
  const base = freshState();
  const s0: GameState = {
    ...base,
    party: makeParty({ x: 7, y: 15 }, 1),
    enemies: [makeEnemy('E', 'grub', { x: 7, y: 14 })],
  };
  const s1 = step(deepFreeze(s0));
  expect(s1.party).toHaveLength(0);
  expect(s1.status).toBe('lost');

  const s2 = step(deepFreeze(s1), 'left');
  expect(s2).toBe(s1); // unchanged, same reference
});

// 9. Win: all waves exhausted and no enemies sets won; steps become inert.
test('9. clearing the last wave sets won and freezes the sim', () => {
  const base = freshState();
  const s0: GameState = {
    ...base,
    wave: { index: 4, spawnsRemaining: [], ticksUntilNextSpawn: 1, ticksUntilNextWave: null },
    enemies: [],
  };
  const s1 = step(deepFreeze(s0));
  expect(s1.status).toBe('won');

  const s2 = step(deepFreeze(s1));
  expect(s2).toBe(s1);
});

// 10. Reversal input is rejected at consume time.
test('10. reversing into the head is rejected and facing is kept', () => {
  const s0 = freshState(); // head at (7,15) facing up
  const s1 = step(deepFreeze(s0), 'down');
  expect(s1.party[0].facing).toBe('up');
  expect(s1.party[0].cell).toEqual({ x: 7, y: 14 }); // continued upward
  expect(s1.bufferedDir).toBeNull();

  // A legal turn still works.
  const s2 = step(deepFreeze(s1), 'left');
  expect(s2.party[0].facing).toBe('left');
  expect(s2.party[0].cell).toEqual({ x: 6, y: 14 });
});
