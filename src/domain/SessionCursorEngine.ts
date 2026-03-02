// Pure domain logic for cursor restoration and session abandonment policy.

import type { SetLogRow } from '@/src/db/repos/setLogRepo';
import type { WorkoutStep } from '@/src/stores/useWorkoutSessionStore';
import type { Cursor } from '@/src/stores/useWorkoutSessionStore';

export type CursorResult = {
  cursor: Cursor;
  allDone: boolean;
};

/**
 * Reconstruct the current cursor position from already-logged sets.
 * For each exercise, counts how many sets are logged.
 * Finds the first exercise where loggedSets < setsPlan.
 * If all exercises are fully logged → allDone = true, cursor at end.
 */
export function computeCursorFromLogs(
  steps: WorkoutStep[],
  logs: SetLogRow[],
): CursorResult {
  // Build a map: exerciseId → count of logged sets
  const logCounts = new Map<string, number>();
  for (const log of logs) {
    logCounts.set(log.exercise_id, (logCounts.get(log.exercise_id) ?? 0) + 1);
  }

  for (let ei = 0; ei < steps.length; ei++) {
    const step = steps[ei];
    const logged = logCounts.get(step.exerciseId) ?? 0;
    if (logged < step.setsPlan) {
      return {
        cursor: { exerciseIndex: ei, setIndex: logged },
        allDone: false,
      };
    }
  }

  // All sets done
  const lastIdx = steps.length - 1;
  return {
    cursor: {
      exerciseIndex: lastIdx < 0 ? 0 : lastIdx,
      setIndex: lastIdx < 0 ? 0 : (steps[lastIdx]?.setsPlan ?? 1),
    },
    allDone: true,
  };
}

/**
 * Policy: should an incomplete session be marked abandoned?
 * Rule: if sessionDate is before today (not today) and session is not completed → abandon.
 */
export function shouldAbandonSession(params: {
  sessionDate: string; // yyyy-mm-dd
  nowDate: string;     // yyyy-mm-dd
  completed: boolean;
}): boolean {
  if (params.completed) return false;
  return params.sessionDate < params.nowDate;
}
