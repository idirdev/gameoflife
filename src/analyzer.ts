import { Grid } from './Grid';
import { Stats } from './types';

/**
 * Analyzes Game of Life simulation data to detect patterns,
 * track population trends, and classify grid behaviors.
 */
export class Analyzer {
  private populationHistory: number[] = [];
  private gridHistory: Grid[] = [];
  private readonly maxHistorySize: number = 100;

  /**
   * Records a snapshot of the current generation for trend analysis.
   */
  record(grid: Grid, stats: Stats): void {
    this.populationHistory.push(stats.population);
    this.gridHistory.push(grid.clone());

    if (this.populationHistory.length > this.maxHistorySize) {
      this.populationHistory.shift();
      this.gridHistory.shift();
    }
  }

  /**
   * Returns the population over the last N recorded generations.
   */
  getPopulationHistory(last?: number): number[] {
    if (last !== undefined) {
      return this.populationHistory.slice(-last);
    }
    return [...this.populationHistory];
  }

  /**
   * Detects if the current grid is an oscillator by comparing it
   * against previous states. Returns the period if found, or null.
   */
  detectOscillator(currentGrid: Grid): number | null {
    for (let i = this.gridHistory.length - 1; i >= 0; i--) {
      if (currentGrid.equals(this.gridHistory[i])) {
        return this.gridHistory.length - i;
      }
    }
    return null;
  }

  /**
   * Detects if the grid is a still life (unchanging between generations).
   * A still life has period 1 -- every generation is identical.
   */
  detectStillLife(currentGrid: Grid): boolean {
    if (this.gridHistory.length < 1) return false;
    return currentGrid.equals(this.gridHistory[this.gridHistory.length - 1]);
  }

  /**
   * Detects potential spaceships by checking if the population is stable
   * but the grid configuration is changing (cells are moving).
   * This is a heuristic: stable population + no repeat = likely spaceship.
   */
  detectSpaceship(currentGrid: Grid): boolean {
    if (this.populationHistory.length < 10) return false;

    const recent = this.populationHistory.slice(-10);
    const allSamePopulation = recent.every((p) => p === recent[0]);

    if (!allSamePopulation) return false;

    // Check that the grid is NOT a still life or oscillator
    const isStill = this.detectStillLife(currentGrid);
    const oscillatorPeriod = this.detectOscillator(currentGrid);

    return !isStill && oscillatorPeriod === null;
  }

  /**
   * Calculates the birth rate over the last N generations.
   * Birth rate = average births per generation.
   */
  calculateBirthRate(recentStats: Stats[], window: number = 10): number {
    if (recentStats.length === 0) return 0;

    const slice = recentStats.slice(-window);
    const totalBirths = slice.reduce((sum, s) => sum + s.birthsThisTick, 0);
    return totalBirths / slice.length;
  }

  /**
   * Calculates the death rate over the last N generations.
   * Death rate = average deaths per generation.
   */
  calculateDeathRate(recentStats: Stats[], window: number = 10): number {
    if (recentStats.length === 0) return 0;

    const slice = recentStats.slice(-window);
    const totalDeaths = slice.reduce((sum, s) => sum + s.deathsThisTick, 0);
    return totalDeaths / slice.length;
  }

  /**
   * Returns a text summary of the current analysis.
   */
  summarize(currentGrid: Grid): string {
    const lines: string[] = [];

    lines.push('=== Simulation Analysis ===');
    lines.push(`Generations recorded: ${this.populationHistory.length}`);

    if (this.populationHistory.length > 0) {
      const current = this.populationHistory[this.populationHistory.length - 1];
      const max = Math.max(...this.populationHistory);
      const min = Math.min(...this.populationHistory);
      const avg = this.populationHistory.reduce((a, b) => a + b, 0) / this.populationHistory.length;

      lines.push(`Population: current=${current}, min=${min}, max=${max}, avg=${avg.toFixed(1)}`);
    }

    if (this.detectStillLife(currentGrid)) {
      lines.push('State: STILL LIFE (stable, no changes)');
    } else {
      const period = this.detectOscillator(currentGrid);
      if (period !== null) {
        lines.push(`State: OSCILLATOR (period ${period})`);
      } else if (this.detectSpaceship(currentGrid)) {
        lines.push('State: POSSIBLE SPACESHIP (stable pop, moving cells)');
      } else {
        lines.push('State: EVOLVING');
      }
    }

    return lines.join('\n');
  }

  /** Resets all recorded history */
  reset(): void {
    this.populationHistory = [];
    this.gridHistory = [];
  }
}
