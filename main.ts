import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './baselines/two-phase/cube.mjs';
import { initTables, solve } from './baselines/two-phase/twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
initTables();
const instances = readdirSync(I).sort();
const NODE_BUDGET_PER_CUBE = 150000;

for (const id of instances) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  
  // Try to solve with no nodes limit first if nodes=0 fails? No, let's use a large limit.
  let { moves } = solve(cube, { maxLength: 22, nodes: NODE_BUDGET_PER_CUBE, first: false });
  
  // Fallback to first solution if no solution found in budget
  if (!moves) {
    ({ moves } = solve(cube, { maxLength: 22, first: true }));
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
