import { create } from 'zustand';
import { getSession } from '@/src/db/repos/sessionRepo';
import { getTemplateItems, type TemplateItemRow } from '@/src/db/repos/templateRepo';
import { insertSetLog, getSessionLogs, type SetLogRow } from '@/src/db/repos/setLogRepo';
import { markCompleted } from '@/src/db/repos/sessionRepo';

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
};

export type Cursor = {
  exerciseIndex: number;
  setIndex: number;
};

type SessionStatus = 'idle' | 'loading' | 'active' | 'resting' | 'completed' | 'error';

type WorkoutSessionState = {
  sessionId: string | null;
  templateId: string | null;
  steps: WorkoutStep[];
  cursor: Cursor;
  logs: SetLogRow[];
  status: SessionStatus;
  errorMsg: string | null;
  startedAt: number | null;

  // Rest timer
  restSeconds: number;
  restRemaining: number;

  loadSession: (sessionId: string) => Promise<void>;
  logSet: (action: 'done' | 'easier' | 'harder') => Promise<void>;
  skipRest: () => void;
  tickRest: () => void;
  finishSession: () => Promise<void>;
  reset: () => void;

  // Computed helpers
  currentStep: () => WorkoutStep | null;
  isLastSet: () => boolean;
  isLastExercise: () => boolean;
  totalSetsCount: () => number;
  completedSetsCount: () => number;
};

const INITIAL: Pick<WorkoutSessionState, 'sessionId' | 'templateId' | 'steps' | 'cursor' | 'logs' | 'status' | 'errorMsg' | 'startedAt' | 'restSeconds' | 'restRemaining'> = {
  sessionId: null,
  templateId: null,
  steps: [],
  cursor: { exerciseIndex: 0, setIndex: 0 },
  logs: [],
  status: 'idle',
  errorMsg: null,
  startedAt: null,
  restSeconds: 0,
  restRemaining: 0,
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

      const items = await getTemplateItems(session.template_id);
      if (items.length === 0) {
        set({ status: 'error', errorMsg: 'Нет упражнений в шаблоне' });
        return;
      }

      const steps = buildSteps(items);
      const logs = await getSessionLogs(sessionId);

      // Restore cursor from logs
      const cursor = restoreCursor(steps, logs);

      // Check if already done
      const total = steps.reduce((s, st) => s + st.setsPlan, 0);
      if (logs.length >= total) {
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
      });
    } catch (e) {
      console.error('[workout] loadSession failed', e);
      set({ status: 'error', errorMsg: 'Ошибка загрузки сессии' });
    }
  },

  logSet: async (action) => {
    const { sessionId, steps, cursor, logs } = get();
    if (!sessionId) return;

    const step = steps[cursor.exerciseIndex];
    if (!step) return;

    await insertSetLog({
      sessionId,
      exerciseId: step.exerciseId,
      setIndex: cursor.setIndex,
      action,
    });

    // Refresh logs
    const updatedLogs = await getSessionLogs(sessionId);
    
    // Advance cursor
    const next = advanceCursor(cursor, steps);

    if (!next) {
      // All done
      set({ logs: updatedLogs, status: 'completed' });
    } else {
      // Start rest
      set({
        logs: updatedLogs,
        cursor: next,
        status: 'resting',
        restSeconds: step.restSec,
        restRemaining: step.restSec,
      });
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

  finishSession: async () => {
    const { sessionId, startedAt } = get();
    if (!sessionId) return;

    const durationMin = startedAt
      ? Math.round((Date.now() - startedAt) / 60000)
      : undefined;

    await markCompleted(sessionId, durationMin);
    set({ status: 'completed' });
  },

  reset: () => set(INITIAL),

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

function buildSteps(items: TemplateItemRow[]): WorkoutStep[] {
  return items.map((item) => ({
    exerciseId: item.exercise_id,
    exerciseName: item.exercise_name,
    setsPlan: item.sets_plan,
    repsMin: item.reps_min,
    repsMax: item.reps_max,
    restSec: item.rest_sec,
    isPrimary: item.is_primary === 1,
    pattern: item.pattern,
    muscleGroup: item.muscle_group,
  }));
}

function restoreCursor(steps: WorkoutStep[], logs: SetLogRow[]): Cursor {
  let logIdx = 0;
  for (let ei = 0; ei < steps.length; ei++) {
    for (let si = 0; si < steps[ei].setsPlan; si++) {
      if (logIdx >= logs.length) {
        return { exerciseIndex: ei, setIndex: si };
      }
      logIdx++;
    }
  }
  return { exerciseIndex: steps.length - 1, setIndex: steps[steps.length - 1]?.setsPlan ?? 0 };
}

function advanceCursor(cursor: Cursor, steps: WorkoutStep[]): Cursor | null {
  const step = steps[cursor.exerciseIndex];
  if (!step) return null;

  // Next set in same exercise
  if (cursor.setIndex < step.setsPlan - 1) {
    return { exerciseIndex: cursor.exerciseIndex, setIndex: cursor.setIndex + 1 };
  }
  // Next exercise
  if (cursor.exerciseIndex < steps.length - 1) {
    return { exerciseIndex: cursor.exerciseIndex + 1, setIndex: 0 };
  }
  // Done
  return null;
}
