import { query, run } from '../client';

export type SetLogRow = {
  id: string;
  session_id: string;
  exercise_id: string;
  set_index: number;
  action: 'done' | 'easier' | 'harder';
  reps: number | null;
  weight: number | null;
  rpe: number | null;
  created_at: string;
};

function generateId(): string {
  return 'sl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

/** Insert a set log entry */
export async function insertSetLog(params: {
  sessionId: string;
  exerciseId: string;
  setIndex: number;
  action: 'done' | 'easier' | 'harder';
  reps?: number | null;
  weight?: number | null;
}): Promise<string> {
  const id = generateId();
  await run(
    `INSERT INTO set_log (id, session_id, exercise_id, set_index, action, reps, weight, rpe, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?)`,
    [id, params.sessionId, params.exerciseId, params.setIndex, params.action, params.reps ?? null, params.weight ?? null, new Date().toISOString()],
  );
  return id;
}

/** Get all logs for a session ordered by creation time */
export async function getSessionLogs(sessionId: string): Promise<SetLogRow[]> {
  return query<SetLogRow>(
    'SELECT * FROM set_log WHERE session_id = ? ORDER BY created_at ASC',
    [sessionId],
  );
}

/** Alias: ordered by exercise + set_index, used for cursor restoration and progression */
export async function getLogsForSession(sessionId: string): Promise<SetLogRow[]> {
  return query<SetLogRow>(
    'SELECT * FROM set_log WHERE session_id = ? ORDER BY exercise_id, set_index ASC',
    [sessionId],
  );
}
