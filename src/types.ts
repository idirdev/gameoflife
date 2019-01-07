/** A single cell: alive (true) or dead (false) */
export type Cell = boolean;

/** A 2D grid of cells, stored as a flat boolean array */
export interface Grid {
  width: number;
  height: number;
  cells: Cell[];
}

/** A named pattern defined as an array of [row, col] coordinates for live cells */
export interface Pattern {
  name: string;
  description: string;
  cells: [number, number][];
  width: number;
  height: number;
}

/** Configuration for the simulation */
export interface SimulationConfig {
  width: number;
  height: number;
  speed: number;           // milliseconds per generation
  pattern?: string;        // named pattern to load
  random: boolean;         // start with random state
  density: number;         // probability of alive cell in random init (0-1)
}

/** Runtime statistics about the simulation */
export interface Stats {
  generation: number;
  population: number;
  birthsThisTick: number;
  deathsThisTick: number;
  isStable: boolean;
  isOscillating: boolean;
  oscillatorPeriod: number | null;
}
