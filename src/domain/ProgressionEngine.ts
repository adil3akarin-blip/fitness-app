// Pure domain logic for progression (+1 reps). No DB, fully testable.

import type { SetLogRow } from '@/src/db/repos/setLogRepo';
import type { WorkoutStep } from '@/src/stores/useWorkoutSessionStore';

export type ExercisePerformance = {
  exerciseId: string;
  isPrimary: boolean;
  setsPlan: number;
  repsMin: number;
  repsMax: number;
  doneCount: number;
  easierCount: number;
  harderCount: number;
  successRate: number; // doneCount / setsPlan
};

export type PerformanceSummary = {
  exercises: ExercisePerformance[];
  energy: 'low' | 'med' | 'high';
};

export type ProgressionChange = {
  exerciseId: string;
  deltaReps: number;
  // TODO (post-MVP): deltaWeight when user inputs weight data
  reason: string;
};

export type ProgressionPlan = {
  changes: ProgressionChange[];
  insights: string[];
};

/**
 * Analyze session performance from steps + set logs.
 * Returns per-exercise stats used by computeProgression.
 */
export function analyzeSessionPerformance(params: {
  steps: WorkoutStep[];
  setLogs: SetLogRow[];
  energy: 'low' | 'med' | 'high';
}): PerformanceSummary {
  const { steps, setLogs, energy } = params;

  const logsByExercise = new Map<string, SetLogRow[]>();
  for (const log of setLogs) {
    const existing = logsByExercise.get(log.exercise_id) ?? [];
    existing.push(log);
    logsByExercise.set(log.exercise_id, existing);
  }

  const exercises: ExercisePerformance[] = steps.map((step) => {
    const logs = logsByExercise.get(step.exerciseId) ?? [];
    const doneCount = logs.filter((l) => l.action === 'done').length;
    const easierCount = logs.filter((l) => l.action === 'easier').length;
    const harderCount = logs.filter((l) => l.action === 'harder').length;
    const successRate = step.setsPlan > 0 ? (doneCount + harderCount) / step.setsPlan : 0;

    return {
      exerciseId: step.exerciseId,
      isPrimary: step.isPrimary,
      setsPlan: step.setsPlan,
      repsMin: step.repsMin,
      repsMax: step.repsMax,
      doneCount,
      easierCount,
      harderCount,
      successRate,
    };
  });

  return { exercises, energy };
}

/**
 * Compute a progression plan from performance summary.
 * Rules:
 *   - Only primary exercises (isPrimary = true)
 *   - success >= 0.8 AND easierCount == 0 → eligible
 *   - If energy == low → max 1 change (or 0 if success < 0.8)
 *   - deltaReps = +1, clamped to repsMax + 1 ceiling
 *   - Max `maxChanges` changes per session (default 3)
 */
export function computeProgression(params: {
  performance: PerformanceSummary;
  maxChanges?: number;
}): ProgressionPlan {
  const { performance, maxChanges = 3 } = params;
  const { exercises, energy } = performance;

  const cap = energy === 'low' ? 1 : maxChanges;

  const candidates = exercises.filter(
    (e) => e.isPrimary && e.successRate >= 0.8 && e.easierCount === 0,
  );

  const changes: ProgressionChange[] = [];
  const insights: string[] = [];

  for (const c of candidates) {
    if (changes.length >= cap) break;

    const deltaReps = 1;
    const newTarget = Math.min(c.repsMax + 1, c.repsMax + deltaReps); // clamp: never exceed repsMax+1

    const reason =
      c.harderCount > 0
        ? `${c.harderCount} подход(а) было "тяжелее" — мягкое увеличение`
        : `${Math.round(c.successRate * 100)}% выполнено без замечаний`;

    changes.push({ exerciseId: c.exerciseId, deltaReps, reason });
    insights.push(`+${deltaReps} повтор → до ${newTarget} в упражнении ${c.exerciseId}. ${reason}`);
  }

  // Non-eligible primaries → helpful insight
  for (const e of exercises.filter((ex) => ex.isPrimary && ex.easierCount > 0)) {
    insights.push(`Упражнение ${e.exerciseId}: ${e.easierCount} "легче" — прогрессия пропущена`);
  }

  if (energy === 'low') {
    insights.push('Энергия низкая — прогрессия ограничена до 1 изменения');
  }

  return { changes, insights };
}
