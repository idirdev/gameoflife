import { describe, it, expect, beforeEach } from 'vitest';
import { Grid } from '../src/Grid';
import { Simulation } from '../src/Simulation';
import { Analyzer } from '../src/analyzer';
import {
  glider,
  blinker,
  beacon,
  patterns,
  getPattern,
  listPatterns,
} from '../src/patterns';

// ─── Grid ───

describe('Grid', () => {
  let grid: Grid;

  beforeEach(() => {
    grid = new Grid(10, 10);
  });

  it('should create a grid with correct dimensions', () => {
    expect(grid.width).toBe(10);
    expect(grid.height).toBe(10);
  });

  it('should initialize all cells as dead', () => {
    expect(grid.getPopulation()).toBe(0);
  });

  it('should set and get a cell', () => {
    grid.setCell(3, 4, true);
    expect(grid.getCell(3, 4)).toBe(true);
    expect(grid.getCell(0, 0)).toBe(false);
  });

  it('should count neighbors correctly (center cell)', () => {
    // Set 3 neighbors around (5,5)
    grid.setCell(4, 4, true);
    grid.setCell(4, 5, true);
    grid.setCell(4, 6, true);

    expect(grid.countNeighbors(5, 5)).toBe(3);
  });

  it('should count neighbors with toroidal wrapping', () => {
    // Cell at (0,0) should have neighbors wrapping around edges
    grid.setCell(9, 9, true); // wraps to neighbor of (0,0)
    expect(grid.countNeighbors(0, 0)).toBe(1);
  });

  it('should not count the cell itself as a neighbor', () => {
    grid.setCell(5, 5, true);
    expect(grid.countNeighbors(5, 5)).toBe(0);
  });

  describe('tick (B3/S23 rules)', () => {
    it('should kill a live cell with fewer than 2 neighbors (underpopulation)', () => {
      grid.setCell(5, 5, true);
      grid.setCell(5, 6, true);
      // (5,5) has only 1 neighbor -> dies

      const { grid: next } = grid.tick();
      expect(next.getCell(5, 5)).toBe(false);
    });

    it('should keep a live cell with 2 neighbors alive', () => {
      // Horizontal line of 3 (blinker)
      grid.setCell(5, 4, true);
      grid.setCell(5, 5, true);
      grid.setCell(5, 6, true);
      // (5,5) has 2 neighbors -> survives

      const { grid: next } = grid.tick();
      expect(next.getCell(5, 5)).toBe(true);
    });

    it('should keep a live cell with 3 neighbors alive', () => {
      grid.setCell(4, 5, true);
      grid.setCell(5, 4, true);
      grid.setCell(5, 5, true);
      grid.setCell(5, 6, true);
      // (5,5) has 3 neighbors -> survives

      const { grid: next } = grid.tick();
      expect(next.getCell(5, 5)).toBe(true);
    });

    it('should kill a live cell with more than 3 neighbors (overpopulation)', () => {
      grid.setCell(4, 5, true);
      grid.setCell(5, 4, true);
      grid.setCell(5, 5, true);
      grid.setCell(5, 6, true);
      grid.setCell(6, 5, true);
      // (5,5) has 4 neighbors -> dies

      const { grid: next } = grid.tick();
      expect(next.getCell(5, 5)).toBe(false);
    });

    it('should birth a dead cell with exactly 3 neighbors', () => {
      grid.setCell(4, 4, true);
      grid.setCell(4, 5, true);
      grid.setCell(4, 6, true);
      // (5,5) has 3 neighbors -> becomes alive

      const { grid: next } = grid.tick();
      expect(next.getCell(5, 5)).toBe(true);
    });

    it('should track births and deaths counts', () => {
      grid.setCell(5, 4, true);
      grid.setCell(5, 5, true);
      grid.setCell(5, 6, true);

      const { births, deaths } = grid.tick();
      // Blinker: 2 births (vertical neighbors), 2 deaths (horizontal ends)
      expect(births).toBeGreaterThan(0);
      expect(deaths).toBeGreaterThan(0);
    });
  });

  it('should report population count', () => {
    grid.setCell(0, 0, true);
    grid.setCell(1, 1, true);
    grid.setCell(2, 2, true);
    expect(grid.getPopulation()).toBe(3);
  });

  it('should clear all cells', () => {
    grid.setCell(0, 0, true);
    grid.setCell(1, 1, true);
    grid.clear();
    expect(grid.getPopulation()).toBe(0);
  });

  it('should clone the grid correctly', () => {
    grid.setCell(3, 3, true);
    const clone = grid.clone();

    expect(clone.getCell(3, 3)).toBe(true);
    expect(clone.width).toBe(grid.width);
    expect(clone.height).toBe(grid.height);

    // Modifying clone should not affect original
    clone.setCell(3, 3, false);
    expect(grid.getCell(3, 3)).toBe(true);
  });

  it('should compare equality of grids', () => {
    const other = new Grid(10, 10);
    expect(grid.equals(other)).toBe(true);

    grid.setCell(0, 0, true);
    expect(grid.equals(other)).toBe(false);
  });

  it('should not equal a grid with different dimensions', () => {
    const other = new Grid(5, 5);
    expect(grid.equals(other)).toBe(false);
  });

  it('should load a pattern centered on the grid', () => {
    const largeGrid = new Grid(20, 20);
    largeGrid.loadPattern(blinker);
    expect(largeGrid.getPopulation()).toBe(3);
  });

  it('should export and restore grid data', () => {
    grid.setCell(1, 2, true);
    grid.setCell(3, 4, true);

    const data = grid.toData();
    const restored = Grid.fromData(data);

    expect(restored.getCell(1, 2)).toBe(true);
    expect(restored.getCell(3, 4)).toBe(true);
    expect(restored.getPopulation()).toBe(2);
  });

  it('should randomize the grid', () => {
    grid.randomize(0.5);
    // With 100 cells and 50% density, expect some population
    const pop = grid.getPopulation();
    expect(pop).toBeGreaterThan(0);
    expect(pop).toBeLessThan(100);
  });
});

// ─── Blinker oscillation test ───

describe('Blinker oscillation', () => {
  it('should oscillate with period 2', () => {
    const grid = new Grid(10, 10);
    grid.loadPattern(blinker);

    const gen0 = grid.clone();
    const { grid: gen1 } = grid.tick();
    const { grid: gen2 } = gen1.tick();

    // After 2 generations, blinker returns to original orientation
    expect(gen0.equals(gen2)).toBe(true);
    // But gen1 is different
    expect(gen0.equals(gen1)).toBe(false);
  });
});

// ─── Patterns ───

describe('Patterns', () => {
  it('should have a glider pattern', () => {
    expect(glider.name).toBe('glider');
    expect(glider.cells.length).toBe(5);
    expect(glider.width).toBe(3);
    expect(glider.height).toBe(3);
  });

  it('should have a blinker pattern', () => {
    expect(blinker.name).toBe('blinker');
    expect(blinker.cells.length).toBe(3);
  });

  it('should provide a registry of all patterns', () => {
    const names = listPatterns();
    expect(names).toContain('glider');
    expect(names).toContain('blinker');
    expect(names).toContain('beacon');
    expect(names).toContain('pulsar');
    expect(names.length).toBeGreaterThanOrEqual(10);
  });

  it('should retrieve a pattern by name', () => {
    const p = getPattern('glider');
    expect(p).toBeDefined();
    expect(p!.name).toBe('glider');
  });

  it('should return undefined for unknown pattern', () => {
    expect(getPattern('nonexistent')).toBeUndefined();
  });
});

// ─── Simulation ───

describe('Simulation', () => {
  it('should initialize with correct dimensions', () => {
    const sim = new Simulation({ width: 20, height: 20, speed: 100, random: false, density: 0 });
    expect(sim.getGeneration()).toBe(0);
    expect(sim.getPopulation()).toBe(0);
    expect(sim.isRunning()).toBe(false);
  });

  it('should advance one generation with step()', () => {
    const sim = new Simulation({ width: 20, height: 20, speed: 100, random: false, density: 0 });
    sim.loadPattern(blinker);

    const initialPop = sim.getPopulation();
    expect(initialPop).toBe(3);

    sim.step();
    expect(sim.getGeneration()).toBe(1);
    expect(sim.getPopulation()).toBe(3); // blinker conserves population
  });

  it('should detect stable state for a block (still life)', () => {
    const sim = new Simulation({ width: 10, height: 10, speed: 100, random: false, density: 0 });

    // Create a block (2x2 still life)
    const grid = sim.getGrid();
    grid.setCell(4, 4, true);
    grid.setCell(4, 5, true);
    grid.setCell(5, 4, true);
    grid.setCell(5, 5, true);

    sim.step();
    const stats = sim.getStats();
    expect(stats.isStable).toBe(true);
    expect(stats.population).toBe(4);
  });

  it('should load a pattern and reset generation counter', () => {
    const sim = new Simulation({ width: 20, height: 20, speed: 100, random: false, density: 0 });
    sim.step();
    sim.step();
    expect(sim.getGeneration()).toBe(2);

    sim.loadPattern(glider);
    expect(sim.getGeneration()).toBe(0);
    expect(sim.getPopulation()).toBe(5);
  });

  it('should fire onTick callback', () => {
    const sim = new Simulation({ width: 20, height: 20, speed: 100, random: false, density: 0 });
    sim.loadPattern(blinker);

    let tickStats: any = null;
    sim.setOnTick((stats) => {
      tickStats = stats;
    });

    sim.step();
    expect(tickStats).not.toBeNull();
    expect(tickStats.generation).toBe(1);
  });

  it('should initialize with random state', () => {
    const sim = new Simulation({ width: 20, height: 20, speed: 100, random: true, density: 0.5 });
    expect(sim.getPopulation()).toBeGreaterThan(0);
  });

  it('should return comprehensive stats', () => {
    const sim = new Simulation({ width: 20, height: 20, speed: 100, random: false, density: 0 });
    sim.loadPattern(blinker);
    sim.step();

    const stats = sim.getStats();
    expect(stats).toHaveProperty('generation');
    expect(stats).toHaveProperty('population');
    expect(stats).toHaveProperty('birthsThisTick');
    expect(stats).toHaveProperty('deathsThisTick');
    expect(stats).toHaveProperty('isStable');
    expect(stats).toHaveProperty('isOscillating');
    expect(stats).toHaveProperty('oscillatorPeriod');
  });
});

// ─── Analyzer ───

describe('Analyzer', () => {
  let analyzer: Analyzer;

  beforeEach(() => {
    analyzer = new Analyzer();
  });

  it('should record population history', () => {
    const grid = new Grid(5, 5);
    grid.setCell(1, 1, true);

    analyzer.record(grid, {
      generation: 0,
      population: 1,
      birthsThisTick: 0,
      deathsThisTick: 0,
      isStable: false,
      isOscillating: false,
      oscillatorPeriod: null,
    });

    expect(analyzer.getPopulationHistory()).toEqual([1]);
  });

  it('should detect still life', () => {
    const grid = new Grid(5, 5);
    grid.setCell(1, 1, true);

    const stats = {
      generation: 0,
      population: 1,
      birthsThisTick: 0,
      deathsThisTick: 0,
      isStable: false,
      isOscillating: false,
      oscillatorPeriod: null,
    };

    // Record same grid twice
    analyzer.record(grid.clone(), stats);

    // Check if current grid matches last recorded
    expect(analyzer.detectStillLife(grid)).toBe(true);
  });

  it('should calculate birth rate', () => {
    const stats = [
      { generation: 1, population: 10, birthsThisTick: 5, deathsThisTick: 2, isStable: false, isOscillating: false, oscillatorPeriod: null },
      { generation: 2, population: 13, birthsThisTick: 3, deathsThisTick: 0, isStable: false, isOscillating: false, oscillatorPeriod: null },
    ];

    const rate = analyzer.calculateBirthRate(stats, 10);
    expect(rate).toBe(4); // (5+3)/2
  });

  it('should calculate death rate', () => {
    const stats = [
      { generation: 1, population: 10, birthsThisTick: 0, deathsThisTick: 4, isStable: false, isOscillating: false, oscillatorPeriod: null },
      { generation: 2, population: 6, birthsThisTick: 0, deathsThisTick: 6, isStable: false, isOscillating: false, oscillatorPeriod: null },
    ];

    const rate = analyzer.calculateDeathRate(stats, 10);
    expect(rate).toBe(5); // (4+6)/2
  });

  it('should return 0 rates for empty stats', () => {
    expect(analyzer.calculateBirthRate([])).toBe(0);
    expect(analyzer.calculateDeathRate([])).toBe(0);
  });

  it('should generate a summary string', () => {
    const grid = new Grid(5, 5);
    grid.setCell(1, 1, true);

    analyzer.record(grid.clone(), {
      generation: 0,
      population: 1,
      birthsThisTick: 0,
      deathsThisTick: 0,
      isStable: false,
      isOscillating: false,
      oscillatorPeriod: null,
    });

    const summary = analyzer.summarize(grid);
    expect(summary).toContain('Simulation Analysis');
    expect(summary).toContain('Generations recorded');
  });

  it('should reset recorded history', () => {
    const grid = new Grid(5, 5);
    analyzer.record(grid, {
      generation: 0,
      population: 0,
      birthsThisTick: 0,
      deathsThisTick: 0,
      isStable: false,
      isOscillating: false,
      oscillatorPeriod: null,
    });

    analyzer.reset();
    expect(analyzer.getPopulationHistory()).toHaveLength(0);
  });
});
