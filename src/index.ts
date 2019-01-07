#!/usr/bin/env node

import { Simulation } from './Simulation';
import { Renderer } from './renderer';
import { Analyzer } from './analyzer';
import { getPattern, listPatterns } from './patterns';
import { SimulationConfig } from './types';

/** Parses command-line arguments into a SimulationConfig */
function parseArgs(args: string[]): SimulationConfig {
  const config: SimulationConfig = {
    width: 40,
    height: 20,
    speed: 200,
    random: true,
    density: 0.3,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const next = args[i + 1];

    switch (arg) {
      case '--width':
      case '-w':
        config.width = parseInt(next, 10) || 40;
        i++;
        break;
      case '--height':
      case '-h':
        config.height = parseInt(next, 10) || 20;
        i++;
        break;
      case '--speed':
      case '-s':
        config.speed = parseInt(next, 10) || 200;
        i++;
        break;
      case '--pattern':
      case '-p':
        config.pattern = next;
        config.random = false;
        i++;
        break;
      case '--random':
      case '-r':
        config.random = true;
        break;
      case '--density':
      case '-d':
        config.density = parseFloat(next) || 0.3;
        i++;
        break;
      case '--list':
      case '-l':
        console.log('Available patterns:');
        for (const name of listPatterns()) {
          const p = getPattern(name)!;
          console.log(`  ${name.padEnd(20)} ${p.description}`);
        }
        process.exit(0);
        break;
      case '--help':
        printHelp();
        process.exit(0);
        break;
    }
  }

  return config;
}

function printHelp(): void {
  console.log(`
Conway's Game of Life

Usage: gameoflife [options]

Options:
  --width,   -w <n>     Grid width (default: 40)
  --height,  -h <n>     Grid height (default: 20)
  --speed,   -s <ms>    Speed in ms per generation (default: 200)
  --pattern, -p <name>  Load a named pattern (disables random)
  --random,  -r         Start with random cells (default)
  --density, -d <0-1>   Random fill density (default: 0.3)
  --list,    -l         List available patterns
  --help                Show this help message
`);
}

// --- Main ---

const config = parseArgs(process.argv.slice(2));
const simulation = new Simulation(config);
const renderer = new Renderer();
const analyzer = new Analyzer();

// Load pattern if specified
if (config.pattern) {
  const pattern = getPattern(config.pattern);
  if (!pattern) {
    console.error(`Unknown pattern: "${config.pattern}". Use --list to see available patterns.`);
    process.exit(1);
  }
  simulation.loadPattern(pattern);
}

// Clear screen and start
renderer.clearScreen();

simulation.setOnTick((stats) => {
  const grid = simulation.getGrid();
  analyzer.record(grid, stats);
  renderer.render(grid, stats);

  // Auto-stop on extinction
  if (stats.population === 0) {
    simulation.stop();
    console.log('\nSimulation ended: all cells are dead.');
    process.exit(0);
  }
});

simulation.start();

// Graceful exit on Ctrl+C
process.on('SIGINT', () => {
  simulation.stop();
  console.log('\n' + analyzer.summarize(simulation.getGrid()));
  console.log('\nSimulation stopped.');
  process.exit(0);
});
