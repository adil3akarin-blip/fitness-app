import { queryFirst, run, query } from '../client';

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
  created_at: string;
};

function generateId(): string {
  return 'ses_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

/** Create a new session, return its id */
export async function createSession(params: {
  templateId: string;
  place: string;
  energy: string;
  painFlags: string[];
}): Promise<string> {
  const id = generateId();
  const now = new Date();
  const date = now.toISOString().slice(0, 10); // yyyy-mm-dd
  await run(
    `INSERT INTO session (id, date, template_id, place, energy, pain_flags, completed, is_minimum, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)`,
    [id, date, params.templateId, params.place, params.energy, JSON.stringify(params.painFlags), now.toISOString()],
  );
  return id;
}

/** Get session by id */
export async function getSession(id: string): Promise<SessionRow | null> {
  return queryFirst<SessionRow>('SELECT * FROM session WHERE id = ?', [id]);
}

/** Mark session completed, optionally set duration */
export async function markCompleted(id: string, durationMin?: number): Promise<void> {
  if (durationMin != null) {
    await run('UPDATE session SET completed = 1, duration_min = ? WHERE id = ?', [durationMin, id]);
  } else {
    await run('UPDATE session SET completed = 1 WHERE id = ?', [id]);
  }
}

/** Get today's sessions */
export async function getTodaySessions(): Promise<SessionRow[]> {
  const today = new Date().toISOString().slice(0, 10);
  return query<SessionRow>('SELECT * FROM session WHERE date = ?', [today]);
}
