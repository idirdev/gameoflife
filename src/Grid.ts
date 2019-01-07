import { Cell, Grid as GridType, Pattern } from './types';

/**
 * Represents a 2D cellular automaton grid with toroidal (wrapping) boundary conditions.
 * Implements Conway's Game of Life rules (B3/S23):
 *   - A dead cell with exactly 3 live neighbors becomes alive (birth)
 *   - A live cell with 2 or 3 live neighbors survives
 *   - All other live cells die (underpopulation or overpopulation)
 */
export class Grid {
  public readonly width: number;
  public readonly height: number;
  private cells: Cell[];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.cells = new Array(width * height).fill(false);
  }

  /** Returns the flat index for a (row, col) coordinate */
  private index(row: number, col: number): number {
    return row * this.width + col;
  }

  /** Gets the state of a cell at (row, col) */
  getCell(row: number, col: number): Cell {
    return this.cells[this.index(row, col)];
  }

  /** Sets the state of a cell at (row, col) */
  setCell(row: number, col: number, alive: Cell): void {
    this.cells[this.index(row, col)] = alive;
  }

  /**
   * Counts the number of live neighbors for a cell at (row, col).
   * Uses toroidal wrapping: edges connect to the opposite side.
   */
  countNeighbors(row: number, col: number): number {
    let count = 0;

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;

        const nr = (row + dr + this.height) % this.height;
        const nc = (col + dc + this.width) % this.width;

        if (this.cells[this.index(nr, nc)]) {
          count++;
        }
      }
    }

    return count;
  }

  /**
   * Advances the grid by one generation using B3/S23 rules.
   * Returns an object with the new grid state and birth/death counts.
   */
  tick(): { grid: Grid; births: number; deaths: number } {
    const next = new Grid(this.width, this.height);
    let births = 0;
    let deaths = 0;

    for (let r = 0; r < this.height; r++) {
      for (let c = 0; c < this.width; c++) {
        const alive = this.getCell(r, c);
        const neighbors = this.countNeighbors(r, c);

        if (alive) {
          if (neighbors === 2 || neighbors === 3) {
            next.setCell(r, c, true); // survives
          } else {
            next.setCell(r, c, false); // dies
            deaths++;
          }
        } else {
          if (neighbors === 3) {
            next.setCell(r, c, true); // birth
            births++;
          }
        }
      }
    }

    return { grid: next, births, deaths };
  }

  /**
   * Fills the grid randomly. Each cell has the given probability of being alive.
   */
  randomize(density: number = 0.3): void {
    for (let i = 0; i < this.cells.length; i++) {
      this.cells[i] = Math.random() < density;
    }
  }

  /** Sets all cells to dead */
  clear(): void {
    this.cells.fill(false);
  }

  /** Creates a deep copy of this grid */
  clone(): Grid {
    const copy = new Grid(this.width, this.height);
    copy.cells = [...this.cells];
    return copy;
  }

  /** Checks if this grid has the same cell states as another grid */
  equals(other: Grid): boolean {
    if (this.width !== other.width || this.height !== other.height) {
      return false;
    }

    for (let i = 0; i < this.cells.length; i++) {
      if (this.cells[i] !== other.cells[i]) {
        return false;
      }
    }

    return true;
  }

  /** Returns the total number of alive cells */
  getPopulation(): number {
    let count = 0;
    for (const cell of this.cells) {
      if (cell) count++;
    }
    return count;
  }

  /**
   * Loads a named pattern onto the grid, centered.
   * Pattern coordinates are [row, col] offsets from the pattern origin.
   */
  loadPattern(pattern: Pattern): void {
    this.clear();
    const offsetR = Math.floor((this.height - pattern.height) / 2);
    const offsetC = Math.floor((this.width - pattern.width) / 2);

    for (const [r, c] of pattern.cells) {
      const gr = offsetR + r;
      const gc = offsetC + c;
      if (gr >= 0 && gr < this.height && gc >= 0 && gc < this.width) {
        this.setCell(gr, gc, true);
      }
    }
  }

  /** Exports the grid state as a serializable object */
  toData(): GridType {
    return {
      width: this.width,
      height: this.height,
      cells: [...this.cells],
    };
  }

  /** Creates a Grid instance from serialized data */
  static fromData(data: GridType): Grid {
    const grid = new Grid(data.width, data.height);
    for (let i = 0; i < data.cells.length; i++) {
      grid.cells[i] = data.cells[i];
    }
    return grid;
  }
}
