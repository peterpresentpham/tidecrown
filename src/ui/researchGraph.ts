import { type Branch, BRANCHES, TECHNOLOGIES, type TechnologyId } from '../data/technologies';

/** Includes every prerequisite (AND), including technologies already completed. */
export function researchAncestry(
  id: TechnologyId,
  set = new Set<TechnologyId>()
): Set<TechnologyId> {
  if (set.has(id)) return set;
  set.add(id);
  for (const req of TECHNOLOGIES[id].requires) researchAncestry(req, set);
  return set;
}

/** Unfinished prerequisites of a goal in a valid study order (each step after its own requirements). */
export function researchPlan(goal: TechnologyId, done: readonly TechnologyId[]): TechnologyId[] {
  const order: TechnologyId[] = [],
    seen = new Set<TechnologyId>();
  const visit = (id: TechnologyId) => {
    if (seen.has(id) || done.includes(id)) return;
    seen.add(id);
    for (const req of TECHNOLOGIES[id].requires) visit(req);
    order.push(id);
  };
  visit(goal);
  return order;
}

export type TreeNode = { id: TechnologyId; col: number; row: number };
export type TreeEdge = { from: TechnologyId; to: TechnologyId };
/** One branch's horizontal band of rows; `row` is where its first node (and label) sits. */
export type TreeBand = { branch: Branch; row: number; rows: number };
export type ResearchTree = {
  columns: number;
  rows: number;
  nodes: TreeNode[];
  edges: TreeEdge[];
  bands: TreeBand[];
};

/**
 * The whole tree in one picture: the root sits in column 0, vertically centred, and every branch
 * fans out to the right in its own band of rows. Column = tier (depth from the root). Inside a band
 * a child takes its parent's row when free, so single chains read as straight lines and siblings
 * stack underneath; no connector crosses another band.
 */
export function researchTree(): ResearchTree {
  const all = Object.values(TECHNOLOGIES),
    root = all.find((t) => !t.requires.length)!,
    children = (id: TechnologyId) => all.filter((t) => t.requires.includes(id)),
    row = new Map<TechnologyId, number>(),
    bands: TreeBand[] = [];
  let next = 0;
  for (const branch of (Object.keys(BRANCHES) as Branch[]).filter((b) => b !== root.branch)) {
    const start = next,
      used = new Set<string>();
    const place = (id: TechnologyId, preferred: number) => {
      let r = preferred;
      while (used.has(`${TECHNOLOGIES[id].tier}:${r}`)) r++;
      used.add(`${TECHNOLOGIES[id].tier}:${r}`);
      row.set(id, r);
      next = Math.max(next, r + 1);
      for (const child of children(id)) place(child.id, r);
    };
    for (const first of children(root.id).filter((t) => t.branch === branch)) place(first.id, next);
    if (next > start) bands.push({ branch, row: start, rows: next - start });
  }
  row.set(root.id, (next - 1) / 2);
  const nodes = all.map((t) => ({ id: t.id, col: t.tier, row: row.get(t.id)! }));
  const edges = all.flatMap((t) => t.requires.map((from) => ({ from, to: t.id })));
  return {
    columns: Math.max(...nodes.map((n) => n.col)) + 1,
    rows: next,
    nodes,
    edges,
    bands,
  };
}
