import { track } from '@/src/analytics/analytics';
import { logger } from '@/src/core/logger';
import { getTargetsForExercises, upsertExerciseTarget } from '@/src/db/repos/progressionRepo';
import { getOverrideMap, insertOverride } from '@/src/db/repos/sessionOverrideRepo';
import { getSession, markCompleted, setMinimum } from '@/src/db/repos/sessionRepo';
import { getSessionLogs, insertSetLog, type SetLogRow } from '@/src/db/repos/setLogRepo';
import { applyWorkoutCompleted } from '@/src/db/repos/streakRepo';
import { getTemplateItems, type TemplateItemRow } from '@/src/db/repos/templateRepo';
import { todayISO } from '@/src/domain/AntiDropEngine';
import { buildCompletionSummary, type CompletionSummary } from '@/src/domain/CompletionSummaryBuilder';
import { analyzeSessionPerformance, computeProgression } from '@/src/domain/ProgressionEngine';
import { computeCursorFromLogs } from '@/src/domain/SessionCursorEngine';
import { getReplacements, type ExerciseCandidate } from '@/src/domain/SubstitutionEngine';
import { create } from 'zustand';

export type WorkoutStep = {
  exerciseId: string;
  exerciseName: string;
  setsPlan: number;
  repsMin: number;
  repsMax: number;
  restSec: number;
  isPrimary: boolean;
  pattern: string;
  muscleGroup: string;
  repsTarget: number | null; // injected from exercise_targets
};

export type Cursor = {
  exerciseIndex: number;
  setIndex: number;
};

type SessionStatus = 'idle' | 'loading' | 'active' | 'resting' | 'completed' | 'error';

// Double-tap guard: track last logged key + timestamp
const DOUBLE_TAP_MS = 800;

type WorkoutSessionState = {
  sessionId: string | null;
  templateId: string | null;
  steps: WorkoutStep[];
  cursor: Cursor;
  logs: SetLogRow[];
  status: SessionStatus;
  errorMsg: string | null;
  startedAt: number | null;
  isMinimum: boolean;
  progressionInsights: string[];
  completionSummary: CompletionSummary | null;

  // Rest timer
  restSeconds: number;
  restRemaining: number;

  // Replace exercise sheet
  replaceOpen: boolean;
  replaceTargetExerciseId: string | null;
  replaceCandidates: ExerciseCandidate[];
  replaceOffset: number;
  isLoadingReplace: boolean;

  // Internal double-tap guard
  _lastLogKey: string | null;
  _lastLogTime: number;
  _isLogging: boolean;

  loadSession: (sessionId: string) => Promise<void>;
  logSet: (action: 'done' | 'easier' | 'harder') => Promise<void>;
  skipRest: () => void;
  tickRest: () => void;
  toggleMinimumMode: (on: boolean) => Promise<void>;
  finishSession: () => Promise<void>;
  reset: () => void;

  // Replace exercise
  openReplace: () => void;
  closeReplace: () => void;
  loadReplacements: (offset?: number) => Promise<void>;
  applyReplacement: (originalId: string, replacementId: string, replacementName: string) => Promise<void>;

  // Computed helpers
  currentStep: () => WorkoutStep | null;
  isLastSet: () => boolean;
  isLastExercise: () => boolean;
  totalSetsCount: () => number;
  completedSetsCount: () => number;
};

const INITIAL = {
  sessionId: null,
  templateId: null,
  steps: [],
  cursor: { exerciseIndex: 0, setIndex: 0 },
  logs: [],
  status: 'idle' as SessionStatus,
  errorMsg: null,
  startedAt: null,
  isMinimum: false,
  progressionInsights: [] as string[],
  completionSummary: null as CompletionSummary | null,
  restSeconds: 0,
  restRemaining: 0,
  replaceOpen: false,
  replaceTargetExerciseId: null,
  replaceCandidates: [] as ExerciseCandidate[],
  replaceOffset: 0,
  isLoadingReplace: false,
  _lastLogKey: null,
  _lastLogTime: 0,
  _isLogging: false,
};

export const useWorkoutSessionStore = create<WorkoutSessionState>((set, get) => ({
  ...INITIAL,

  loadSession: async (sessionId: string) => {
    set({ status: 'loading', errorMsg: null, sessionId });
    try {
      const session = await getSession(sessionId);
      if (!session) {
        set({ status: 'error', errorMsg: 'Сессия не найдена' });
        return;
      }

      if (session.completed === 1) {
        set({ status: 'completed', templateId: session.template_id });
        return;
      }

      const rawItems = await getTemplateItems(session.template_id);
      if (rawItems.length === 0) {
        set({ status: 'error', errorMsg: 'Нет упражнений в шаблоне' });
        return;
      }

      // Apply exercise overrides (TASK 2.1)
      const overrideMap = await getOverrideMap(sessionId);
      const exerciseIds = rawItems.map((i) => i.exercise_id);
      const targetMap = await getTargetsForExercises(exerciseIds);

      const steps = buildSteps(rawItems, overrideMap, targetMap);
      const logs = await getSessionLogs(sessionId);

      // Use domain engine for cursor (TASK 2.4)
      const { cursor, allDone } = computeCursorFromLogs(steps, logs);

      if (allDone || session.completed === 1) {
        set({ status: 'completed', steps, logs, templateId: session.template_id });
        return;
      }

      set({
        templateId: session.template_id,
        steps,
        cursor,
        logs,
        status: 'active',
        startedAt: Date.now(),
        isMinimum: session.is_minimum === 1,
      });
    } catch (e) {
      logger.error('workout', 'loadSession failed', e);
      set({ status: 'error', errorMsg: 'Ошибка загрузки сессии' });
    }
  },

  logSet: async (action) => {
    const { sessionId, steps, cursor, _lastLogKey, _lastLogTime, _isLogging } = get();
    if (!sessionId || _isLogging) return;

    const step = steps[cursor.exerciseIndex];
    if (!step) return;

    // Double-tap guard (TASK 2.4)
    const logKey = `${step.exerciseId}:${cursor.setIndex}`;
    if (logKey === _lastLogKey && Date.now() - _lastLogTime < DOUBLE_TAP_MS) {
      logger.warn('workout', `Double-tap blocked for ${logKey}`);
      return;
    }

    set({ _isLogging: true, _lastLogKey: logKey, _lastLogTime: Date.now() });

    try {
      await insertSetLog({
        sessionId,
        exerciseId: step.exerciseId,
        setIndex: cursor.setIndex,
        action,
      });
      track('set_logged', { exerciseId: step.exerciseId, modTag: action });

      const updatedLogs = await getSessionLogs(sessionId);
      const { cursor: nextCursor, allDone } = computeCursorFromLogs(steps, updatedLogs);

      if (allDone) {
        set({ logs: updatedLogs, status: 'completed', _isLogging: false });
      } else {
        set({
          logs: updatedLogs,
          cursor: nextCursor,
          status: 'resting',
          restSeconds: step.restSec,
          restRemaining: step.restSec,
          _isLogging: false,
        });
      }
    } catch (e) {
      logger.error('workout', 'logSet failed', e);
      set({ _isLogging: false });
    }
  },

  skipRest: () => {
    set({ status: 'active', restRemaining: 0 });
  },

  tickRest: () => {
    const { restRemaining } = get();
    if (restRemaining <= 1) {
      set({ status: 'active', restRemaining: 0 });
    } else {
      set({ restRemaining: restRemaining - 1 });
    }
  },

  toggleMinimumMode: async (on: boolean) => {
    const { sessionId } = get();
    set({ isMinimum: on });
    if (sessionId) {
      await setMinimum(sessionId, on);
    }
    track('minimum_mode_toggled', { value: on });
  },

  finishSession: async () => {
    const { sessionId, startedAt, steps, logs, status } = get();
    if (!sessionId || status === 'completed') return;

    const durationMin = startedAt
      ? Math.round((Date.now() - startedAt) / 60000)
      : undefined;

    // Mark session completed (idempotent)
    await markCompleted(sessionId, durationMin);

    // Update streak with shields logic (TASK 2.2)
    try {
      await applyWorkoutCompleted(todayISO());
    } catch (e) {
      logger.error('workout', 'applyWorkoutCompleted failed', e);
    }

    // Compute + persist progression (TASK 2.3)
    try {
      const session = await getSession(sessionId);
      const energy = (session?.energy as 'low' | 'med' | 'high') ?? 'med';
      const performance = analyzeSessionPerformance({ steps, setLogs: logs, energy });
      const plan = computeProgression({ performance });

      for (const change of plan.changes) {
        const step = steps.find((s) => s.exerciseId === change.exerciseId);
        if (step) {
          const newTarget = Math.min(step.repsMax + 1, step.repsMax + change.deltaReps);
          await upsertExerciseTarget({
            exerciseId: change.exerciseId,
            repsTarget: newTarget,
            sourceSessionId: sessionId,
          });
        }
      }

      set({ progressionInsights: plan.insights });
    } catch (e) {
      logger.error('workout', 'progression failed', e);
    }

    // Build completion summary (TASK 3.2)
    try {
      const summary = await buildCompletionSummary({ sessionId, nowDate: todayISO() });
      set({ status: 'completed', completionSummary: summary });
    } catch (e) {
      logger.error('workout', 'buildCompletionSummary failed', e);
      set({ status: 'completed' });
    }

    // Analytics (TASK 4.3)
    const finalState = get();
    const setsCompleted = finalState.logs.filter((l) => l.action === 'done' || l.action === 'harder').length;
    track('workout_completed', {
      isMinimum: finalState.isMinimum,
      setsCompleted,
      durationMin,
      totalSets: finalState.steps.reduce((acc, s) => acc + s.setsPlan, 0),
    });
  },

  // ─── Replace Exercise (TASK 2.1) ───────────────────────────────────────────

  openReplace: () => {
    const { steps, cursor } = get();
    const step = steps[cursor.exerciseIndex];
    set({
      replaceOpen: true,
      replaceTargetExerciseId: step?.exerciseId ?? null,
      replaceCandidates: [],
      replaceOffset: 0,
    });
  },

  closeReplace: () => {
    set({ replaceOpen: false, replaceTargetExerciseId: null, replaceCandidates: [] });
  },

  loadReplacements: async (offset = 0) => {
    const { replaceTargetExerciseId, steps } = get();
    if (!replaceTargetExerciseId) return;

    set({ isLoadingReplace: true });
    try {
      const session = await getSession(get().sessionId!);
      const painFlags = session?.pain_flags ? JSON.parse(session.pain_flags) : [];

      const candidates = await getReplacements({
        exerciseId: replaceTargetExerciseId,
        stepsContext: steps,
        constraints: { painFlags, currentStepExerciseIds: steps.map((s) => s.exerciseId) },
        offset,
      });
      set({ replaceCandidates: candidates, replaceOffset: offset, isLoadingReplace: false });
    } catch (e) {
      logger.error('workout', 'loadReplacements failed', e);
      set({ isLoadingReplace: false });
    }
  },

  applyReplacement: async (originalId: string, replacementId: string, replacementName: string) => {
    const { sessionId, steps, cursor } = get();
    if (!sessionId) return;

    // Persist override to DB
    await insertOverride({ sessionId, originalExerciseId: originalId, newExerciseId: replacementId });

    // Update steps in memory
    const newSteps = steps.map((s) =>
      s.exerciseId === originalId
        ? { ...s, exerciseId: replacementId, exerciseName: replacementName }
        : s,
    );

    // Reset cursor to current exercise index, set 0 (fresh start for replaced exercise)
    const newCursor: Cursor = { exerciseIndex: cursor.exerciseIndex, setIndex: 0 };

    set({
      steps: newSteps,
      cursor: newCursor,
      replaceOpen: false,
      replaceTargetExerciseId: null,
      replaceCandidates: [],
    });
    track('exercise_replaced', { from: originalId, to: replacementId });
  },

  reset: () => set({ ...INITIAL }),

  currentStep: () => {
    const { steps, cursor } = get();
    return steps[cursor.exerciseIndex] ?? null;
  },

  isLastSet: () => {
    const { steps, cursor } = get();
    const step = steps[cursor.exerciseIndex];
    return step ? cursor.setIndex >= step.setsPlan - 1 : true;
  },

  isLastExercise: () => {
    const { steps, cursor } = get();
    return cursor.exerciseIndex >= steps.length - 1;
  },

  totalSetsCount: () => {
    return get().steps.reduce((s, st) => s + st.setsPlan, 0);
  },

  completedSetsCount: () => {
    return get().logs.length;
  },
}));

function buildSteps(
  items: TemplateItemRow[],
  overrideMap: Map<string, string>,
  targetMap: Map<string, { reps_target: number | null }>,
): WorkoutStep[] {
  return items.map((item) => {
    const effectiveId = overrideMap.get(item.exercise_id) ?? item.exercise_id;
    const target = targetMap.get(effectiveId);
    return {
      exerciseId: effectiveId,
      exerciseName: item.exercise_name,
      setsPlan: item.sets_plan,
      repsMin: item.reps_min,
      repsMax: item.reps_max,
      restSec: item.rest_sec,
      isPrimary: item.is_primary === 1,
      pattern: item.pattern,
      muscleGroup: item.muscle_group,
      repsTarget: target?.reps_target ?? null,
    };
  });
}

function advanceCursor(cursor: Cursor, steps: WorkoutStep[]): Cursor | null {
  const step = steps[cursor.exerciseIndex];
  if (!step) return null;
  if (cursor.setIndex < step.setsPlan - 1) {
    return { exerciseIndex: cursor.exerciseIndex, setIndex: cursor.setIndex + 1 };
  }
  if (cursor.exerciseIndex < steps.length - 1) {
    return { exerciseIndex: cursor.exerciseIndex + 1, setIndex: 0 };
  }
  return null;
}

// Keep for reference compatibility — not used internally now
export { advanceCursor };
