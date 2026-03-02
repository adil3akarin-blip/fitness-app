import { query, run } from '../client';

export type SessionOverrideRow = {
  id: string;
  session_id: string;
  original_exercise_id: string;
  new_exercise_id: string;
  created_at: string;
};

function generateId(): string {
  return 'seo_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

/** Save an exercise override for a session */
export async function insertOverride(params: {
  sessionId: string;
  originalExerciseId: string;
  newExerciseId: string;
}): Promise<string> {
  const id = generateId();
  await run(
    `INSERT OR REPLACE INTO session_exercise_override
     (id, session_id, original_exercise_id, new_exercise_id, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [id, params.sessionId, params.originalExerciseId, params.newExerciseId, new Date().toISOString()],
  );
  return id;
}

/** Get all overrides for a session */
export async function getOverridesForSession(sessionId: string): Promise<SessionOverrideRow[]> {
  return query<SessionOverrideRow>(
    `SELECT * FROM session_exercise_override WHERE session_id = ? ORDER BY created_at ASC`,
    [sessionId],
  );
}

/** Build a map: originalId → newId for quick lookup */
export async function getOverrideMap(sessionId: string): Promise<Map<string, string>> {
  const rows = await getOverridesForSession(sessionId);
  const map = new Map<string, string>();
  for (const row of rows) {
    map.set(row.original_exercise_id, row.new_exercise_id);
  }
  return map;
}
