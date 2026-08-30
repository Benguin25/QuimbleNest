/**
 * Enemy type stat table. Movement behaviour is selected by the `movement`
 * kind, so new enemy types reusing an existing kind are data-only additions.
 */

export type MovementKind = 'greedy' | 'charge';

export type EnemyTypeDef = {
  name: string;
  hp: number;
  moveCooldown: number; // ticks between moves
  movement: MovementKind;
  score: number; // awarded on kill
};

export const ENEMY_TYPES = {
  grub: {
    name: 'Cave Grub',
    hp: 1,
    moveCooldown: 3,
    movement: 'greedy',
    score: 10,
  },
  charger: {
    name: 'Ash Charger',
    hp: 2,
    moveCooldown: 2,
    movement: 'charge',
    score: 25,
  },
} as const satisfies Record<string, EnemyTypeDef>;

export type EnemyTypeId = keyof typeof ENEMY_TYPES;
