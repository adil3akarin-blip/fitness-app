import { SUBSTITUTIONS } from '@/src/content/substitutions';
import { query } from '@/src/db/client';
import type { WorkoutStep } from '@/src/stores/useWorkoutSessionStore';

export type ExerciseCandidate = {
  exerciseId: string;
  exerciseName: string;
  pattern: string;
  muscleGroup: string;
  equipmentTags: string[];
  contraindicationTags: string[];
};

export type SubstitutionConstraints = {
  painFlags: string[];
  currentStepExerciseIds: string[]; // already in the session steps
};

const PAIN_TO_CONTRA: Record<string, string> = {
  back: 'back_sensitive',
  knees: 'knee_sensitive',
  shoulders: 'shoulder_sensitive',
};

/**
 * Returns up to 3 replacement candidates for `exerciseId`.
 * Priority: substitution map → same pattern/muscle_group fallback.
 * Excludes contraindicated and already-in-session exercises.
 * offset allows "More options" pagination (multiples of 3).
 */
export async function getReplacements(params: {
  exerciseId: string;
  stepsContext: WorkoutStep[];
  constraints: SubstitutionConstraints;
  offset?: number;
}): Promise<ExerciseCandidate[]> {
  const { exerciseId, stepsContext, constraints, offset = 0 } = params;

  const contraTags = constraints.painFlags
    .map((f) => PAIN_TO_CONTRA[f])
    .filter(Boolean);

  const inSessionIds = new Set(stepsContext.map((s) => s.exerciseId));

  // Step 1: get candidates from substitution map
  const subIds = SUBSTITUTIONS[exerciseId] ?? [];

  let candidates: ExerciseCandidate[] = [];

  if (subIds.length > 0) {
    const placeholders = subIds.map(() => '?').join(',');
    const rows = await query<{
      id: string;
      name: string;
      pattern: string;
      muscle_group: string;
      equipment_tags: string;
      contraindication_tags: string;
    }>(
      `SELECT id, name, pattern, muscle_group, equipment_tags, contraindication_tags
       FROM exercise WHERE id IN (${placeholders}) ORDER BY name`,
      subIds,
    );
    candidates = rows.map((r) => ({
      exerciseId: r.id,
      exerciseName: r.name,
      pattern: r.pattern,
      muscleGroup: r.muscle_group,
      equipmentTags: _parseJson(r.equipment_tags),
      contraindicationTags: _parseJson(r.contraindication_tags),
    }));
  }

  // Step 2: fallback — same pattern, different exercise
  if (candidates.length < 3) {
    const step = stepsContext.find((s) => s.exerciseId === exerciseId);
    if (step) {
      const alreadyIds = new Set([exerciseId, ...candidates.map((c) => c.exerciseId)]);
      const rows = await query<{
        id: string;
        name: string;
        pattern: string;
        muscle_group: string;
        equipment_tags: string;
        contraindication_tags: string;
      }>(
        `SELECT id, name, pattern, muscle_group, equipment_tags, contraindication_tags
         FROM exercise WHERE pattern = ? AND id != ? ORDER BY name`,
        [step.pattern, exerciseId],
      );
      for (const r of rows) {
        if (alreadyIds.has(r.id)) continue;
        candidates.push({
          exerciseId: r.id,
          exerciseName: r.name,
          pattern: r.pattern,
          muscleGroup: r.muscle_group,
          equipmentTags: _parseJson(r.equipment_tags),
          contraindicationTags: _parseJson(r.contraindication_tags),
        });
        alreadyIds.add(r.id);
      }
    }
  }

  // Filter: remove already in session, remove contraindicated
  const filtered = candidates.filter((c) => {
    if (c.exerciseId === exerciseId) return false;
    if (inSessionIds.has(c.exerciseId)) return false;
    if (contraTags.some((t) => c.contraindicationTags.includes(t))) return false;
    return true;
  });

  return filtered.slice(offset, offset + 3);
}

function _parseJson(raw: string): string[] {
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}
