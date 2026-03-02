// Exercise substitution map — used in Sprint 2 "Replace Exercise" feature
// Key: exerciseId → list of replacement exerciseIds (same pattern, similar muscle)

export const SUBSTITUTIONS: Record<string, string[]> = {
  // PUSH substitutions
  ex_push_up: ['ex_db_bench', 'ex_pike_push'],
  ex_db_bench: ['ex_push_up', 'ex_pike_push'],
  ex_db_shoulder: ['ex_pike_push'],
  ex_pike_push: ['ex_db_shoulder', 'ex_push_up'],

  // PULL substitutions
  ex_db_row: ['ex_inverted_row', 'ex_pullup'],
  ex_inverted_row: ['ex_db_row', 'ex_pullup'],
  ex_pullup: ['ex_inverted_row', 'ex_db_row'],

  // SQUAT substitutions
  ex_goblet_squat: ['ex_bw_squat', 'ex_lunge'],
  ex_bw_squat: ['ex_goblet_squat', 'ex_lunge'],
  ex_lunge: ['ex_bw_squat', 'ex_goblet_squat'],

  // HINGE substitutions
  ex_rdl: ['ex_glute_bridge'],
  ex_glute_bridge: ['ex_rdl'],

  // CORE substitutions
  ex_plank: ['ex_dead_bug'],
  ex_dead_bug: ['ex_plank'],
  ex_russian_twist: ['ex_dead_bug', 'ex_plank'],

  // CARRY — no substitution for now
  ex_farmer_walk: [],
};
