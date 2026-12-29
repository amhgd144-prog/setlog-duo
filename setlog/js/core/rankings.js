import { ratings } from './ratings.js';

export const tiers = { S: 'Exceptional', A: 'Excellent', B: 'Useful', C: 'Situational' };

// The letter evaluates one exercise for one target. Never infer a tier from
// muscle roles, names, performed sets or the other profile's history.
export function rankingsFor(exercises, muscle) {
  const result = { S: [], A: [], B: [], C: [] };
  for (const ex of exercises.values()) {
    if (!ex.builtin || ex.hidden) continue;
    const rating = ratings[ex.id];
    const pair = rating?.muscles?.[muscle];
    if (!pair) continue;
    const [tier, confidence, reason] = pair;
    result[tier].push({ ex, confidence, reason, setup: rating.setup });
  }
  for (const rows of Object.values(result)) {
    rows.sort((a, b) => a.ex.name.localeCompare(b.ex.name));
  }
  return result;
}
