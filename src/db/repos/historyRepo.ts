import { query, queryFirst } from '../client';
import type { SessionRow } from './sessionRepo';

export type ExerciseSessionEntry = {
  sessionId: string;
  date: string;
  setsLogged: number;
  avgReps: number;
  dominantAction: 'done' | 'easier' | 'harder';
};

export type ExerciseHistoryResult = {
  exerciseId: string;
  exerciseName: string;
  entries: ExerciseSessionEntry[];
  trend: 'up' | 'down' | 'stable';
  currentTarget: number | null;
};

/** Get the N most recent completed (non-abandoned) sessions */
export async function getRecentSessions(limit = 10): Promise<SessionRow[]> {
  return query<SessionRow>(
    `SELECT * FROM session
     WHERE completed = 1 AND abandoned = 0
     ORDER BY date DESC, created_at DESC
     LIMIT ?`,
    [limit],
  );
}

/** Get per-session history for a single exercise, grouped by session date */
export async function getExerciseHistory(
  exerciseId: string,
  sinceDate: string,
): Promise<ExerciseHistoryResult> {
  // Exercise name
  const exercise = await queryFirst<{ name: string }>(
    `SELECT name FROM exercise WHERE id = ?`,
    [exerciseId],
  );
  const exerciseName = exercise?.name ?? exerciseId;

  // Current progression target
  const target = await queryFirst<{ reps_target: number }>(
    `SELECT reps_target FROM exercise_targets WHERE exercise_id = ? ORDER BY updated_at DESC LIMIT 1`,
    [exerciseId],
  );

  // All set logs for this exercise since sinceDate, joined to session for date
  const rows = await query<{
    session_id: string;
    date: string;
    set_index: number;
    action: string;
    reps: number | null;
  }>(
    `SELECT sl.session_id, s.date, sl.set_index, sl.action, sl.reps
     FROM set_log sl
     JOIN session s ON s.id = sl.session_id
     WHERE sl.exercise_id = ?
       AND s.date >= ?
       AND s.completed = 1
       AND s.abandoned = 0
     ORDER BY s.date ASC, sl.set_index ASC`,
    [exerciseId, sinceDate],
  );

  // Group by session
  const bySession = new Map<string, { date: string; actions: string[]; reps: number[] }>();
  for (const row of rows) {
    if (!bySession.has(row.session_id)) {
      bySession.set(row.session_id, { date: row.date, actions: [], reps: [] });
    }
    const entry = bySession.get(row.session_id)!;
    entry.actions.push(row.action);
    if (row.reps != null) entry.reps.push(row.reps);
  }

  const entries: ExerciseSessionEntry[] = Array.from(bySession.entries()).map(([sessionId, data]) => {
    const setsLogged = data.actions.length;
    const avgReps = data.reps.length > 0
      ? Math.round(data.reps.reduce((a, b) => a + b, 0) / data.reps.length)
      : 0;
    // dominant action: majority vote
    const counts = { done: 0, easier: 0, harder: 0 };
    for (const a of data.actions) {
      if (a === 'done' || a === 'easier' || a === 'harder') counts[a]++;
    }
    const dominantAction = (Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]) as 'done' | 'easier' | 'harder';
    return { sessionId, date: data.date, setsLogged, avgReps, dominantAction };
  });

  // Trend: compare last 2 vs previous 2 sessions by setsLogged + avgReps composite
  let trend: 'up' | 'down' | 'stable' = 'stable';
  if (entries.length >= 3) {
    const recent = entries.slice(-2);
    const prior = entries.slice(-4, -2);
    if (prior.length > 0) {
      const recentScore = recent.reduce((s, e) => s + e.avgReps, 0) / recent.length;
      const priorScore = prior.reduce((s, e) => s + e.avgReps, 0) / prior.length;
      if (recentScore > priorScore + 0.5) trend = 'up';
      else if (recentScore < priorScore - 0.5) trend = 'down';
    }
  }

  return {
    exerciseId,
    exerciseName,
    entries,
    trend,
    currentTarget: target?.reps_target ?? null,
  };
}

/** Get distinct exercise IDs trained in completed sessions since sinceDate */
export async function getTrainedExerciseIds(sinceDate: string): Promise<string[]> {
  const rows = await query<{ exercise_id: string }>(
    `SELECT DISTINCT sl.exercise_id
     FROM set_log sl
     JOIN session s ON s.id = sl.session_id
     WHERE s.date >= ? AND s.completed = 1 AND s.abandoned = 0`,
    [sinceDate],
  );
  return rows.map((r) => r.exercise_id);
}
