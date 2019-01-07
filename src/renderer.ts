import chalk from 'chalk';
import { Grid } from './Grid';
import { Stats } from './types';

/** Characters used to render alive and dead cells */
const ALIVE_CHAR = '\u2588'; // Full block: █
const DEAD_CHAR = '\u2591';  // Light shade: ░

/** Border characters */
const CORNER_TL = '\u250C'; // ┌
const CORNER_TR = '\u2510'; // ┐
const CORNER_BL = '\u2514'; // └
const CORNER_BR = '\u2518'; // ┘
const HORIZONTAL = '\u2500'; // ─
const VERTICAL = '\u2502';   // │

/**
 * Renders the Game of Life grid to the terminal using block characters and chalk colors.
 * Includes a bordered grid area and a stats bar showing simulation information.
 */
export class Renderer {
  private lastPopulation: number = 0;

  /**
   * Clears the terminal and redraws the entire grid with border and stats bar.
   */
  render(grid: Grid, stats: Stats): void {
    // Move cursor to top-left instead of clearing (reduces flicker)
    process.stdout.write('\x1B[H');

    const lines: string[] = [];

    // Title
    lines.push(chalk.bold.cyan('  Conway\'s Game of Life'));
    lines.push('');

    // Top border
    const topBorder = CORNER_TL + HORIZONTAL.repeat(grid.width * 2) + CORNER_TR;
    lines.push(chalk.gray('  ' + topBorder));

    // Grid rows
    for (let r = 0; r < grid.height; r++) {
      let row = chalk.gray('  ' + VERTICAL);
      for (let c = 0; c < grid.width; c++) {
        const alive = grid.getCell(r, c);
        if (alive) {
          row += this.colorCell(r, c, grid) + this.colorCell(r, c, grid);
        } else {
          row += chalk.gray(DEAD_CHAR + DEAD_CHAR);
        }
      }
      row += chalk.gray(VERTICAL);
      lines.push(row);
    }

    // Bottom border
    const bottomBorder = CORNER_BL + HORIZONTAL.repeat(grid.width * 2) + CORNER_BR;
    lines.push(chalk.gray('  ' + bottomBorder));
    lines.push('');

    // Stats bar
    const popTrend = stats.population > this.lastPopulation
      ? chalk.green('\u25B2')  // ▲
      : stats.population < this.lastPopulation
        ? chalk.red('\u25BC')  // ▼
        : chalk.yellow('\u25CF'); // ●

    lines.push(
      '  ' +
      chalk.white.bold('Gen: ') + chalk.yellow(String(stats.generation).padStart(6)) + '   ' +
      chalk.white.bold('Pop: ') + chalk.green(String(stats.population).padStart(5)) + ' ' + popTrend + '   ' +
      chalk.white.bold('Births: ') + chalk.cyan(String(stats.birthsThisTick).padStart(4)) + '   ' +
      chalk.white.bold('Deaths: ') + chalk.red(String(stats.deathsThisTick).padStart(4))
    );

    // Status indicators
    const statusParts: string[] = [];
    if (stats.isStable) {
      statusParts.push(chalk.bgYellow.black(' STABLE '));
    }
    if (stats.isOscillating && stats.oscillatorPeriod) {
      statusParts.push(chalk.bgMagenta.white(` OSCILLATING (period ${stats.oscillatorPeriod}) `));
    }
    if (stats.population === 0) {
      statusParts.push(chalk.bgRed.white(' EXTINCT '));
    }

    if (statusParts.length > 0) {
      lines.push('  ' + statusParts.join(' '));
    }

    lines.push('');
    lines.push(chalk.gray('  Press Ctrl+C to exit'));

    // Output all at once to minimize flicker
    process.stdout.write(lines.join('\n') + '\n');

    this.lastPopulation = stats.population;
  }

  /**
   * Returns a colored alive cell character based on neighbor density.
   * More neighbors = warmer color (green -> yellow -> red).
   */
  private colorCell(row: number, col: number, grid: Grid): string {
    const neighbors = grid.countNeighbors(row, col);

    if (neighbors <= 1) {
      return chalk.green(ALIVE_CHAR);
    } else if (neighbors === 2) {
      return chalk.cyan(ALIVE_CHAR);
    } else if (neighbors === 3) {
      return chalk.yellow(ALIVE_CHAR);
    } else {
      return chalk.red(ALIVE_CHAR);
    }
  }

  /** Clears the terminal screen completely */
  clearScreen(): void {
    process.stdout.write('\x1B[2J\x1B[H');
  }
}
