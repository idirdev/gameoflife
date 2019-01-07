import { Grid } from './Grid';
import { Stats, SimulationConfig, Pattern } from './types';

/**
 * Controls the Game of Life simulation loop.
 * Tracks generation count, population statistics, and detects stable/oscillating states
 * by comparing the current grid against a history of recent states.
 */
export class Simulation {
  private grid: Grid;
  private config: SimulationConfig;
  private generation: number = 0;
  private population: number = 0;
  private birthsThisTick: number = 0;
  private deathsThisTick: number = 0;
  private running: boolean = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private history: Grid[] = [];
  private readonly maxHistory: number = 20;
  private onTick: ((stats: Stats) => void) | null = null;

  constructor(config: SimulationConfig) {
    this.config = config;
    this.grid = new Grid(config.width, config.height);

    if (config.random) {
      this.grid.randomize(config.density);
    }

    this.population = this.grid.getPopulation();
  }

  /** Loads a pattern onto the grid, resetting the simulation */
  loadPattern(pattern: Pattern): void {
    this.grid.loadPattern(pattern);
    this.generation = 0;
    this.population = this.grid.getPopulation();
    this.history = [];
  }

  /** Registers a callback that fires after each generation tick */
  setOnTick(callback: (stats: Stats) => void): void {
    this.onTick = callback;
  }

  /** Starts the simulation loop at the configured speed */
  start(): void {
    if (this.running) return;
    this.running = true;

    this.timer = setInterval(() => {
      this.step();
    }, this.config.speed);
  }

  /** Stops the simulation loop completely */
  stop(): void {
    this.running = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /** Pauses the simulation (can be resumed) */
  pause(): void {
    this.stop();
  }

  /** Resumes a paused simulation */
  resume(): void {
    this.start();
  }

  /** Advances the simulation by one generation */
  step(): void {
    // Save current state in history for stability detection
    this.history.push(this.grid.clone());
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    const result = this.grid.tick();
    this.grid = result.grid;
    this.generation++;
    this.birthsThisTick = result.births;
    this.deathsThisTick = result.deaths;
    this.population = this.grid.getPopulation();

    if (this.onTick) {
      this.onTick(this.getStats());
    }
  }

  /** Changes the simulation speed (ms per generation) */
  setSpeed(ms: number): void {
    this.config.speed = ms;
    if (this.running) {
      this.stop();
      this.start();
    }
  }

  /** Returns the current generation number */
  getGeneration(): number {
    return this.generation;
  }

  /** Returns the current population count */
  getPopulation(): number {
    return this.population;
  }

  /** Returns the current grid */
  getGrid(): Grid {
    return this.grid;
  }

  /** Whether the simulation loop is currently running */
  isRunning(): boolean {
    return this.running;
  }

  /**
   * Detects if the simulation has reached a stable state (still life)
   * by checking if the current grid matches the immediately previous state.
   */
  private detectStable(): boolean {
    if (this.history.length < 1) return false;
    return this.grid.equals(this.history[this.history.length - 1]);
  }

  /**
   * Detects oscillation by comparing the current grid against all states
   * in the history buffer. Returns the period if oscillating, or null.
   */
  private detectOscillation(): number | null {
    for (let i = this.history.length - 2; i >= 0; i--) {
      if (this.grid.equals(this.history[i])) {
        return this.history.length - i;
      }
    }
    return null;
  }

  /** Computes and returns comprehensive statistics about the current state */
  getStats(): Stats {
    const isStable = this.detectStable();
    const oscillatorPeriod = this.detectOscillation();

    return {
      generation: this.generation,
      population: this.population,
      birthsThisTick: this.birthsThisTick,
      deathsThisTick: this.deathsThisTick,
      isStable,
      isOscillating: oscillatorPeriod !== null && !isStable,
      oscillatorPeriod,
    };
  }
}
