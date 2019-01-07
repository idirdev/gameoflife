import { Pattern } from './types';

/** Glider - the simplest spaceship, moves diagonally */
export const glider: Pattern = {
  name: 'glider',
  description: 'Smallest spaceship, moves diagonally SE',
  width: 3,
  height: 3,
  cells: [
    [0, 1],
    [1, 2],
    [2, 0], [2, 1], [2, 2],
  ],
};

/** Blinker - period-2 oscillator, the simplest oscillator */
export const blinker: Pattern = {
  name: 'blinker',
  description: 'Period-2 oscillator, simplest oscillator',
  width: 3,
  height: 1,
  cells: [
    [0, 0], [0, 1], [0, 2],
  ],
};

/** Toad - period-2 oscillator */
export const toad: Pattern = {
  name: 'toad',
  description: 'Period-2 oscillator',
  width: 4,
  height: 2,
  cells: [
    [0, 1], [0, 2], [0, 3],
    [1, 0], [1, 1], [1, 2],
  ],
};

/** Beacon - period-2 oscillator made of two blocks */
export const beacon: Pattern = {
  name: 'beacon',
  description: 'Period-2 oscillator, two offset blocks',
  width: 4,
  height: 4,
  cells: [
    [0, 0], [0, 1],
    [1, 0], [1, 1],
    [2, 2], [2, 3],
    [3, 2], [3, 3],
  ],
};

/** Pulsar - period-3 oscillator, highly symmetric */
export const pulsar: Pattern = {
  name: 'pulsar',
  description: 'Period-3 oscillator, highly symmetric',
  width: 13,
  height: 13,
  cells: [
    // Top section
    [0, 2], [0, 3], [0, 4], [0, 8], [0, 9], [0, 10],
    [2, 0], [2, 5], [2, 7], [2, 12],
    [3, 0], [3, 5], [3, 7], [3, 12],
    [4, 0], [4, 5], [4, 7], [4, 12],
    [5, 2], [5, 3], [5, 4], [5, 8], [5, 9], [5, 10],
    // Bottom section (mirrored)
    [7, 2], [7, 3], [7, 4], [7, 8], [7, 9], [7, 10],
    [8, 0], [8, 5], [8, 7], [8, 12],
    [9, 0], [9, 5], [9, 7], [9, 12],
    [10, 0], [10, 5], [10, 7], [10, 12],
    [12, 2], [12, 3], [12, 4], [12, 8], [12, 9], [12, 10],
  ],
};

/** Gosper Glider Gun - the first known finite pattern with unbounded growth */
export const gosperGliderGun: Pattern = {
  name: 'gosperGliderGun',
  description: 'First known gun, emits a glider every 30 generations',
  width: 36,
  height: 9,
  cells: [
    // Left block
    [4, 0], [5, 0],
    [4, 1], [5, 1],
    // Left structure
    [4, 10], [5, 10], [6, 10],
    [3, 11], [7, 11],
    [2, 12], [8, 12],
    [2, 13], [8, 13],
    [5, 14],
    [3, 15], [7, 15],
    [4, 16], [5, 16], [6, 16],
    [5, 17],
    // Right structure
    [2, 20], [3, 20], [4, 20],
    [2, 21], [3, 21], [4, 21],
    [1, 22], [5, 22],
    [0, 24], [1, 24], [5, 24], [6, 24],
    // Right block
    [2, 34], [3, 34],
    [2, 35], [3, 35],
  ],
};

/** Lightweight Spaceship (LWSS) - moves horizontally */
export const lwss: Pattern = {
  name: 'lwss',
  description: 'Lightweight spaceship, moves horizontally',
  width: 5,
  height: 4,
  cells: [
    [0, 1], [0, 4],
    [1, 0],
    [2, 0], [2, 4],
    [3, 0], [3, 1], [3, 2], [3, 3],
  ],
};

/** Pentadecathlon - period-15 oscillator */
export const pentadecathlon: Pattern = {
  name: 'pentadecathlon',
  description: 'Period-15 oscillator',
  width: 10,
  height: 3,
  cells: [
    [0, 2], [0, 7],
    [1, 0], [1, 1], [1, 3], [1, 4], [1, 5], [1, 6], [1, 8], [1, 9],
    [2, 2], [2, 7],
  ],
};

/** R-pentomino - a methuselah that takes 1103 generations to stabilize */
export const rPentomino: Pattern = {
  name: 'rPentomino',
  description: 'Methuselah, stabilizes after 1103 generations',
  width: 3,
  height: 3,
  cells: [
    [0, 1], [0, 2],
    [1, 0], [1, 1],
    [2, 1],
  ],
};

/** Diehard - methuselah that vanishes after 130 generations */
export const diehard: Pattern = {
  name: 'diehard',
  description: 'Vanishes completely after exactly 130 generations',
  width: 8,
  height: 3,
  cells: [
    [0, 6],
    [1, 0], [1, 1],
    [2, 1], [2, 5], [2, 6], [2, 7],
  ],
};

/** Acorn - methuselah that takes 5206 generations to stabilize */
export const acorn: Pattern = {
  name: 'acorn',
  description: 'Methuselah, stabilizes after 5206 generations',
  width: 7,
  height: 3,
  cells: [
    [0, 1],
    [1, 3],
    [2, 0], [2, 1], [2, 4], [2, 5], [2, 6],
  ],
};

/** Registry of all built-in patterns by name */
export const patterns: Record<string, Pattern> = {
  glider,
  blinker,
  toad,
  beacon,
  pulsar,
  gosperGliderGun,
  lwss,
  pentadecathlon,
  rPentomino,
  diehard,
  acorn,
};

/** Returns a pattern by name, or undefined if not found */
export function getPattern(name: string): Pattern | undefined {
  return patterns[name];
}

/** Returns a list of all available pattern names */
export function listPatterns(): string[] {
  return Object.keys(patterns);
}
