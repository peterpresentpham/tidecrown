/** Shared balance parameters: every faction and difficulty uses the same values. */
export const BALANCE = {
  cityRepair: 2,
  // Indexed by tier (0 = the root, known from the start).
  technologyGold: [0, 6, 12, 24, 40] as readonly number[],
  technologyTurns: [0, 2, 2, 3, 4] as readonly number[],
  advancedResearchWood: 6,
};
