/**
 * Party class stat table. Adding a class in a later run means adding a row
 * here — nothing under src/sim/phases/ reads anything but these fields.
 */

export type PartyClassDef = {
  name: string;
  attackCooldown: number; // ticks between shots
  projectileSpeed: number; // cells per tick
  range: number; // cells before the projectile expires
  damage: number;
  color: string; // placeholder render tint; also tints projectiles
};

export const PARTY_CLASSES = {
  ember: {
    name: 'Ember Wyrmling',
    attackCooldown: 5,
    projectileSpeed: 2,
    range: 6,
    damage: 1,
    color: '#f28c28',
  },
  frost: {
    name: 'Frost Wyrmling',
    attackCooldown: 8,
    projectileSpeed: 1,
    range: 9,
    damage: 2,
    color: '#9ad8f0',
  },
} as const satisfies Record<string, PartyClassDef>;

export type PartyClassId = keyof typeof PARTY_CLASSES;

export const PICKUP_CLASS_CYCLE: PartyClassId[] = ['ember', 'frost'];
