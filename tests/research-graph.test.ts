import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ROOT_TECHNOLOGY, TECHNOLOGIES, type TechnologyId } from '../src/data/technologies';
import { researchAncestry, researchPlan, researchTree } from '../src/ui/researchGraph';

const ids = Object.keys(TECHNOLOGIES) as TechnologyId[];

test('one connected tree: a single root, every other node has exactly one parent in its own branch', () => {
  const roots = ids.filter((id) => !TECHNOLOGIES[id].requires.length);
  assert.deepEqual(roots, [ROOT_TECHNOLOGY]);
  for (const id of ids.filter((id) => id !== ROOT_TECHNOLOGY)) {
    const t = TECHNOLOGIES[id];
    assert.equal(t.requires.length, 1, `${id} has ${t.requires.length} prerequisites`);
    const parent = TECHNOLOGIES[t.requires[0]];
    assert.ok(
      parent.id === ROOT_TECHNOLOGY || parent.branch === t.branch,
      `${id} crosses from ${parent.branch} to ${t.branch}`
    );
    assert.equal(t.tier, parent.tier + 1, `${id} tier must equal its depth`);
    assert.ok(t.tier <= 4);
  }
});

test('selection highlights the chain back to the root and nothing from other branches', () => {
  assert.deepEqual(
    [...researchAncestry('mounted_archery')].sort(),
    ['mounted_archery', 'horses', 'recon', 'tribe'].sort()
  );
  for (const id of ids) {
    const route = researchAncestry(id);
    assert.ok(route.has(id) && route.has(ROOT_TECHNOLOGY));
    for (const r of route) for (const req of TECHNOLOGIES[r].requires) assert.ok(route.has(req));
  }
});

test('tree layout places every technology once, arrows point right, cards never overlap', () => {
  const tree = researchTree(),
    at = new Map(tree.nodes.map((n) => [n.id, n]));
  assert.equal(tree.nodes.length, ids.length);
  assert.equal(new Set(tree.nodes.map((n) => n.id)).size, ids.length);
  assert.equal(new Set(tree.nodes.map((n) => `${n.col}:${n.row}`)).size, ids.length);
  assert.equal(tree.edges.length, ids.length - 1);
  for (const e of tree.edges) assert.ok(at.get(e.from)!.col < at.get(e.to)!.col);
  assert.equal(at.get(ROOT_TECHNOLOGY)!.col, 0);
  // Six branches, each in its own band of rows; bands do not overlap.
  assert.equal(tree.bands.length, 6);
  for (const n of tree.nodes.filter((n) => n.id !== ROOT_TECHNOLOGY)) {
    const band = tree.bands.find((b) => b.branch === TECHNOLOGIES[n.id].branch)!;
    assert.ok(n.row >= band.row && n.row < band.row + band.rows, `${n.id} outside its band`);
  }
});

test('single-parent chains stay on one row', () => {
  const row = (id: TechnologyId) => researchTree().nodes.find((n) => n.id === id)!.row;
  assert.equal(row('commerce'), row('advanced_agriculture'));
  assert.equal(row('advanced_agriculture'), row('irrigation'));
  assert.equal(row('mining'), row('steel'));
});

test('research plan lists only unfinished prerequisites, each after its own requirements', () => {
  const plan = researchPlan('knights', ['tribe']);
  assert.deepEqual(plan, ['recon', 'horses', 'knights']);
  assert.deepEqual(researchPlan('recon', ['tribe', 'recon']), []);
});

test('the deepest goals stay within four steps of the root', () => {
  for (const id of ids) assert.ok(researchPlan(id, ['tribe']).length <= 4, id);
});
