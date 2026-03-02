// Pure domain logic for streak + shields — no DB, no side effects, fully testable.

export type StreakUpdateInput = {
  nowDate: string;           // yyyy-mm-dd
  lastCompletedDate: string | null; // yyyy-mm-dd or null
  currentStreak: number;
  shieldsLeft: number;
};

export type StreakUpdateResult = {
  nextStreak: number;
  nextShieldsLeft: number;
  usedShields: number;
  nextLastCompletedDate: string;
};

/**
 * Compute the new streak state after a workout is completed today.
 * All inputs and outputs are date-only (yyyy-mm-dd) to avoid timezone bugs.
 */
export function computeStreakUpdate(input: StreakUpdateInput): StreakUpdateResult {
  const { nowDate, lastCompletedDate, currentStreak, shieldsLeft } = input;

  // Idempotent: already completed today
  if (lastCompletedDate === nowDate) {
    return {
      nextStreak: currentStreak,
      nextShieldsLeft: shieldsLeft,
      usedShields: 0,
      nextLastCompletedDate: nowDate,
    };
  }

  // First workout ever
  if (!lastCompletedDate) {
    return {
      nextStreak: 1,
      nextShieldsLeft: shieldsLeft,
      usedShields: 0,
      nextLastCompletedDate: nowDate,
    };
  }

  const gapDays = dateDiffDays(lastCompletedDate, nowDate);

  if (gapDays === 1) {
    // Yesterday — perfect continuation
    return {
      nextStreak: currentStreak + 1,
      nextShieldsLeft: shieldsLeft,
      usedShields: 0,
      nextLastCompletedDate: nowDate,
    };
  }

  // gapDays > 1: missed days
  const missingDays = gapDays - 1;

  if (shieldsLeft >= missingDays) {
    // Shields cover the gap
    const used = missingDays;
    return {
      nextStreak: (currentStreak === 0 ? 0 : currentStreak) + 1,
      nextShieldsLeft: shieldsLeft - used,
      usedShields: used,
      nextLastCompletedDate: nowDate,
    };
  }

  // Not enough shields — streak resets to 1
  // Shields are not consumed when streak breaks (they're depleted to 0)
  // Design choice: shields drain entirely if they can't cover, rather than partial drain.
  // This avoids confusing state where shields are partially used but streak still broke.
  return {
    nextStreak: 1,
    nextShieldsLeft: 0,
    usedShields: 0,
    nextLastCompletedDate: nowDate,
  };
}

/**
 * Get the ISO yyyy-mm-dd of the Monday of the week containing `date`.
 * Used as week_anchor for weekly shield resets.
 */
export function getWeekAnchor(date: string): string {
  const d = new Date(date + 'T00:00:00Z');
  // getUTCDay(): 0=Sunday, 1=Monday, ...
  const dayOfWeek = d.getUTCDay();
  const distToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  d.setUTCDate(d.getUTCDate() - distToMonday);
  return d.toISOString().slice(0, 10);
}

/** Number of calendar days between two yyyy-mm-dd dates (b - a) */
export function dateDiffDays(a: string, b: string): number {
  const msA = new Date(a + 'T00:00:00Z').getTime();
  const msB = new Date(b + 'T00:00:00Z').getTime();
  return Math.round((msB - msA) / 86400000);
}

/** Today's date as yyyy-mm-dd (UTC-based for consistency) */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}
