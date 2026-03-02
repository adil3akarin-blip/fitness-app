import { query, queryFirst, run } from '../client';

export type SessionRow = {
  id: string;
  date: string;
  template_id: string;
  duration_min: number | null;
  place: string;
  energy: string;
  pain_flags: string;
  completed: number;
  is_minimum: number;
  abandoned: number;
  updated_at: string | null;
  created_at: string;
};

function generateId(): string {
  return 'ses_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

/**
 * Create a new session. Idempotent: if a non-abandoned, non-completed session
 * already exists today for the same templateId → return its id instead of creating a new one.
 */
export async function createSession(params: {
  templateId: string;
  place: string;
  energy: string;
  painFlags: string[];
}): Promise<string> {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);

  // Idempotent guard: find existing active session for same template today
  const existing = await queryFirst<SessionRow>(
    `SELECT * FROM session
     WHERE date = ? AND template_id = ? AND completed = 0 AND abandoned = 0
     ORDER BY created_at DESC LIMIT 1`,
    [date, params.templateId],
  );
  if (existing) return existing.id;

  const id = generateId();
  await run(
    `INSERT INTO session (id, date, template_id, place, energy, pain_flags, completed, is_minimum, abandoned, updated_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0, NULL, ?)`,
    [id, date, params.templateId, params.place, params.energy, JSON.stringify(params.painFlags), now.toISOString()],
  );
  return id;
}

/** Get session by id */
export async function getSession(id: string): Promise<SessionRow | null> {
  return queryFirst<SessionRow>('SELECT * FROM session WHERE id = ?', [id]);
}

/** Idempotent: mark session completed; if already completed, no-op */
export async function markCompleted(id: string, durationMin?: number): Promise<void> {
  const now = new Date().toISOString();
  if (durationMin != null) {
    await run(
      `UPDATE session SET completed = 1, duration_min = ?, updated_at = ? WHERE id = ? AND completed = 0`,
      [durationMin, now, id],
    );
  } else {
    await run(
      `UPDATE session SET completed = 1, updated_at = ? WHERE id = ? AND completed = 0`,
      [now, id],
    );
  }
}

/** Mark session as abandoned (won't affect streak) */
export async function markAbandoned(id: string): Promise<void> {
  await run(
    `UPDATE session SET abandoned = 1, updated_at = ? WHERE id = ? AND completed = 0`,
    [new Date().toISOString(), id],
  );
}

/** Set minimum mode flag on session */
export async function setMinimum(id: string, isMinimum: boolean): Promise<void> {
  await run(
    `UPDATE session SET is_minimum = ?, updated_at = ? WHERE id = ?`,
    [isMinimum ? 1 : 0, new Date().toISOString(), id],
  );
}

/**
 * Get the latest active (non-completed, non-abandoned) session.
 * Used by Today screen to offer "Continue" CTA.
 */
export async function getLatestActiveSession(): Promise<SessionRow | null> {
  return queryFirst<SessionRow>(
    `SELECT * FROM session WHERE completed = 0 AND abandoned = 0 ORDER BY created_at DESC LIMIT 1`,
  );
}

/** Get today's sessions */
export async function getTodaySessions(): Promise<SessionRow[]> {
  const today = new Date().toISOString().slice(0, 10);
  return query<SessionRow>('SELECT * FROM session WHERE date = ?', [today]);
}

/** Get all non-abandoned sessions within a date range (inclusive) */
export async function getSessionsInRange(startDate: string, endDate: string): Promise<SessionRow[]> {
  return query<SessionRow>(
    `SELECT * FROM session WHERE date >= ? AND date <= ? AND abandoned = 0 ORDER BY date ASC`,
    [startDate, endDate],
  );
}
