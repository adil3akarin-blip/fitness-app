import { query, run } from '../client';

export type ExerciseTargetRow = {
  id: string;
  exercise_id: string;
  reps_target: number | null;
  weight_target: number | null;
  updated_at: string;
  source_session_id: string | null;
};

function generateId(): string {
  return 'et_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

/** Upsert a progression target for an exercise (by exercise_id unique index) */
export async function upsertExerciseTarget(params: {
  exerciseId: string;
  repsTarget?: number | null;
  weightTarget?: number | null;
  sourceSessionId?: string | null;
}): Promise<void> {
  const id = generateId();
  await run(
    `INSERT INTO exercise_targets (id, exercise_id, reps_target, weight_target, updated_at, source_session_id)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(exercise_id) DO UPDATE SET
       reps_target = excluded.reps_target,
       weight_target = excluded.weight_target,
       updated_at = excluded.updated_at,
       source_session_id = excluded.source_session_id`,
    [
      id,
      params.exerciseId,
      params.repsTarget ?? null,
      params.weightTarget ?? null,
      new Date().toISOString(),
      params.sourceSessionId ?? null,
    ],
  );
}

/** Get all recent targets updated since a given ISO date string */
export async function getRecentTargets(sinceDate: string): Promise<ExerciseTargetRow[]> {
  return query<ExerciseTargetRow>(
    `SELECT * FROM exercise_targets WHERE updated_at >= ? ORDER BY updated_at DESC`,
    [sinceDate],
  );
}

/** Get targets for a list of exercise IDs */
export async function getTargetsForExercises(
  exerciseIds: string[],
): Promise<Map<string, ExerciseTargetRow>> {
  if (exerciseIds.length === 0) return new Map();

  const placeholders = exerciseIds.map(() => '?').join(',');
  const rows = await query<ExerciseTargetRow>(
    `SELECT * FROM exercise_targets WHERE exercise_id IN (${placeholders})`,
    exerciseIds,
  );

  const map = new Map<string, ExerciseTargetRow>();
  for (const row of rows) {
    map.set(row.exercise_id, row);
  }
  return map;
}
