# gameoflife

> Lab project — interactive simulation built for fun and systems thinking practice.

![TypeScript](https://img.shields.io/badge/TypeScript-4.1-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Node](https://img.shields.io/badge/Node-%3E%3D14-brightgreen)

Conway's Game of Life simulator written in TypeScript with colorful terminal rendering, pattern library, and simulation analysis.

## Rules of Life

Conway's Game of Life operates on a 2D grid of cells, each either **alive** or **dead**. Every generation, cells evolve simultaneously according to four rules:

1. **Underpopulation** -- A live cell with fewer than 2 live neighbors dies
2. **Survival** -- A live cell with 2 or 3 live neighbors survives
3. **Overpopulation** -- A live cell with more than 3 live neighbors dies
4. **Reproduction** -- A dead cell with exactly 3 live neighbors becomes alive

These simple rules produce astonishingly complex behavior: stable structures, oscillators, spaceships, and even Turing-complete computation.

## Installation

```bash
npm install
npm run build
```

## Usage

```bash
# Random start (default)
node dist/index.js

# Custom grid size and speed
node dist/index.js --width 60 --height 30 --speed 100

# Load a specific pattern
node dist/index.js --pattern glider
node dist/index.js --pattern gosperGliderGun --width 50 --height 20

# Random with custom density
node dist/index.js --random --density 0.4

# List all available patterns
node dist/index.js --list
```

## CLI Options

| Option | Short | Default | Description |
|--------|-------|---------|-------------|
| `--width` | `-w` | 40 | Grid width in cells |
| `--height` | `-h` | 20 | Grid height in cells |
| `--speed` | `-s` | 200 | Milliseconds per generation |
| `--pattern` | `-p` | -- | Load a named pattern |
| `--random` | `-r` | true | Start with random cells |
| `--density` | `-d` | 0.3 | Random fill probability (0.0-1.0) |
| `--list` | `-l` | -- | List all available patterns |
| `--help` | | -- | Show help message |

## Pattern Gallery

### Still Lifes
Patterns that do not change from one generation to the next.

```
Block:      Beehive:
  ##          ##
  ##         #  #
              ##
```

### Oscillators
Patterns that cycle through a set of states and return to their initial configuration.

```
Blinker (period 2):     Toad (period 2):
  Phase 1:  ###           Phase 1:  ###
  Phase 2:   #                     ###
              #
              #

Beacon (period 2):      Pulsar (period 3):
  ##                       ###   ###
  ##
    ##                    #   # #   #
    ##                    #   # #   #
                          #   # #   #
                           ###   ###

                           ###   ###
                          #   # #   #
                          #   # #   #
                          #   # #   #
                           ###   ###
```

### Spaceships
Patterns that move across the grid.

```
Glider:          LWSS (Lightweight Spaceship):
   #              #  #
    #            #
  ###            #   #
                 ####
```

### Methuselahs
Small patterns that take a long time to stabilize.

```
R-pentomino (1103 gen):   Diehard (130 gen):    Acorn (5206 gen):
   ##                           #               #
  ##                       ##                      #
   #                        #   ###             ## ###
```

### Guns
Patterns that periodically emit spaceships.

```
Gosper Glider Gun (period 30):
                        #
                      # #
            ##      ##            ##
           #   #    ##            ##
  ##      #     #   ##
  ##      #   # ##    # #
          #     #       #
           #   #
            ##
```

## Features

- **Toroidal grid**: Edges wrap around (top connects to bottom, left to right)
- **Colorful rendering**: Cells colored by neighbor density (green/cyan/yellow/red)
- **Built-in patterns**: 11 classic patterns including gliders, oscillators, guns, and methuselahs
- **Live statistics**: Generation count, population, births/deaths per tick
- **State detection**: Automatically detects stable states, oscillators, and extinction
- **Analysis engine**: Population tracking, oscillator detection, spaceship heuristics

## Project Structure

```
src/
  index.ts       - CLI entry point, argument parsing
  types.ts       - TypeScript interfaces and types
  Grid.ts        - Grid class with cell operations and B3/S23 rules
  Simulation.ts  - Simulation loop with start/stop/step control
  patterns.ts    - 11 named pattern definitions
  renderer.ts    - Terminal renderer with chalk colors
  analyzer.ts    - Population tracking and pattern classification
```

## Architecture

The simulator is built around three core classes:

- **Grid** handles the cellular automaton logic: storing cell state, counting neighbors with toroidal wrapping, and applying the B3/S23 rule set each tick
- **Simulation** manages the game loop: timing, generation counting, state history for stability detection, and statistics
- **Renderer** draws the grid to the terminal using Unicode block characters and chalk for coloring, with a stats bar and status indicators

## License

MIT

---

## Français

**gameoflife** est un simulateur du Jeu de la Vie de Conway écrit en TypeScript avec un rendu coloré dans le terminal. Il propose une bibliothèque de 11 motifs classiques (planeurs, oscillateurs, fusils, méthusélahs), un moteur d'analyse de population, une détection automatique des états stables et des oscillateurs, ainsi que des statistiques en direct par génération.

### Installation

```bash
npm install
npm run build
```

### Utilisation

```bash
# Démarrage aléatoire
node dist/index.js

# Charger un motif spécifique
node dist/index.js --pattern glider --width 60 --height 30

# Lister tous les motifs disponibles
node dist/index.js --list
```
