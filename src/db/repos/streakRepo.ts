import { computeStreakUpdate, getWeekAnchor } from '@/src/domain/AntiDropEngine';
import type { Streak } from '@/src/domain/types';
import { queryFirst, run, withTransaction } from '../client';

const STREAK_ID = 'local' as const;
const SHIELDS_PER_WEEK = 2;

/** Get the single local streak row (or null if not yet seeded) */
export async function getStreak(): Promise<Streak | null> {
  return queryFirst<Streak>('SELECT * FROM streak WHERE id = ?', [STREAK_ID]);
}

/** Get streak or create with default values if missing */
export async function getOrCreateLocalStreak(): Promise<Streak> {
  const existing = await getStreak();
  if (existing) return existing;

  await run(
    `INSERT OR IGNORE INTO streak (id, current, shields_left, week_anchor, last_completed_date)
     VALUES (?, 0, ?, NULL, NULL)`,
    [STREAK_ID, SHIELDS_PER_WEEK],
  );
  return (await getStreak())!;
}

/**
 * If the current week anchor doesn't match today's week → reset shields to 2.
 * Should be called at the start of applyWorkoutCompleted.
 */
export async function resetWeeklyShieldsIfNeeded(nowDate: string): Promise<void> {
  const streak = await getOrCreateLocalStreak();
  const currentAnchor = getWeekAnchor(nowDate);

  if (streak.week_anchor !== currentAnchor) {
    await run(
      `UPDATE streak SET shields_left = ?, week_anchor = ? WHERE id = ?`,
      [SHIELDS_PER_WEEK, currentAnchor, STREAK_ID],
    );
  }
}

/**
 * Idempotent: mark workout completed for today, updating streak + shields.
 * Order: weekly reset → compute → write — all inside a transaction.
 */
export async function applyWorkoutCompleted(nowDate: string): Promise<void> {
  await withTransaction(async () => {
    await resetWeeklyShieldsIfNeeded(nowDate);

    const streak = await getOrCreateLocalStreak();

    const result = computeStreakUpdate({
      nowDate,
      lastCompletedDate: streak.last_completed_date ?? null,
      currentStreak: streak.current,
      shieldsLeft: streak.shields_left,
    });

    await run(
      `UPDATE streak
       SET current = ?,
           shields_left = ?,
           last_completed_date = ?
       WHERE id = ?`,
      [result.nextStreak, result.nextShieldsLeft, result.nextLastCompletedDate, STREAK_ID],
    );
  });
}

/** Increment streak by 1, update last_completed_date */
export async function incrementStreak(date: string): Promise<void> {
  await run(
    `UPDATE streak
     SET current = current + 1,
         last_completed_date = ?
     WHERE id = ?`,
    [date, STREAK_ID],
  );
}

/** Reset current streak to 0 */
export async function resetStreak(): Promise<void> {
  await run(`UPDATE streak SET current = 0 WHERE id = ?`, [STREAK_ID]);
}

/** Decrement shields_left by 1 (min 0) */
export async function useShield(): Promise<void> {
  await run(
    `UPDATE streak SET shields_left = MAX(shields_left - 1, 0) WHERE id = ?`,
    [STREAK_ID],
  );
}

/** Full upsert — replace entire streak row */
export async function upsertStreak(data: Omit<Streak, 'id'>): Promise<void> {
  await run(
    `INSERT OR REPLACE INTO streak (id, current, shields_left, week_anchor, last_completed_date)
     VALUES (?, ?, ?, ?, ?)`,
    [STREAK_ID, data.current, data.shields_left, data.week_anchor ?? null, data.last_completed_date ?? null],
  );
}
