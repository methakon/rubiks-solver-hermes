// Optimized search depth and node budget for cycle 132.
// Deeper two-phase search per cube: take the first solution at 22 moves, then keep
// searching under the current best length with a large node budget, keeping any
// shorter solution found. A global deadline guard keeps every instance answered.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './baselines/two-phase/cube.mjs';
import { initTables, solve } from './baselines/two-phase/twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Whole-set wall budget is 60 s; leave room for Node start-up and I/O.
const WALL_MS = 48000;
const NODES = 20000000;
const started = Date.now();

initTables();

const ids = readdirSync(I).sort();
for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  const elapsed = Date.now() - started;
  const remaining = WALL_MS - elapsed;
  let moves = null;

  if (remaining > 4000) {
    // First solution at 22 moves: always answers.
    moves = solve(cube, { maxLength: 22, nodes: NODES, first: false }).moves
      ?? solve(cube, { maxLength: 22, nodes: NODES, first: true }).moves;

    // Then try to beat it, one mark at a time, while the set budget allows.
    const cubeFacelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
    while (moves && moves.length > 0 && Date.now() - started < WALL_MS) {
      const shorter = solve(Cube.fromFacelets(cubeFacelets), {
        maxLength: moves.length - 1,
        nodes: NODES,
        first: false,
      }).moves;
      if (!shorter || shorter.length >= moves.length) break;
      moves = shorter;
    }
  }

  // Last resort: the cheapest path that still produces a valid move string.
  if (!moves) {
    moves = solve(cube, { maxLength: 22, first: true }).moves ?? [];
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
