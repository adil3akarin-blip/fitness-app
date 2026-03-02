import { analyzeSessionPerformance, computeProgression } from '../ProgressionEngine';
import type { WorkoutStep } from '@/src/stores/useWorkoutSessionStore';
import type { SetLogRow } from '@/src/db/repos/setLogRepo';

const makeStep = (overrides: Partial<WorkoutStep> = {}): WorkoutStep => ({
  exerciseId: 'ex_push_up',
  exerciseName: 'Отжимания',
  setsPlan: 3,
  repsMin: 8,
  repsMax: 15,
  restSec: 60,
  isPrimary: true,
  pattern: 'push',
  muscleGroup: 'chest',
  repsTarget: null,
  ...overrides,
});

const makeLog = (exerciseId: string, action: 'done' | 'easier' | 'harder', setIndex = 0): SetLogRow => ({
  id: 'sl_test_' + Math.random().toString(36).slice(2),
  session_id: 'ses_test',
  exercise_id: exerciseId,
  set_index: setIndex,
  action,
  reps: null,
  weight: null,
  rpe: null,
  created_at: new Date().toISOString(),
});

describe('ProgressionEngine', () => {
  describe('analyzeSessionPerformance', () => {
    it('counts done/easier/harder correctly', () => {
      const steps = [makeStep()];
      const logs = [
        makeLog('ex_push_up', 'done', 0),
        makeLog('ex_push_up', 'done', 1),
        makeLog('ex_push_up', 'easier', 2),
      ];

      const { exercises } = analyzeSessionPerformance({ steps, setLogs: logs, energy: 'med' });
      expect(exercises[0].doneCount).toBe(2);
      expect(exercises[0].easierCount).toBe(1);
      expect(exercises[0].harderCount).toBe(0);
    });

    it('computes successRate as (done + harder) / setsPlan', () => {
      const steps = [makeStep({ setsPlan: 4 })];
      const logs = [
        makeLog('ex_push_up', 'done', 0),
        makeLog('ex_push_up', 'done', 1),
        makeLog('ex_push_up', 'harder', 2),
        makeLog('ex_push_up', 'easier', 3),
      ];

      const { exercises } = analyzeSessionPerformance({ steps, setLogs: logs, energy: 'med' });
      expect(exercises[0].successRate).toBe(3 / 4);
    });

    it('returns 0 successRate for exercise with no logs', () => {
      const steps = [makeStep()];
      const { exercises } = analyzeSessionPerformance({ steps, setLogs: [], energy: 'med' });
      expect(exercises[0].successRate).toBe(0);
    });
  });

  describe('computeProgression', () => {
    it('creates progression for primary exercise with high success and no easier', () => {
      const steps = [makeStep()];
      const logs = [
        makeLog('ex_push_up', 'done', 0),
        makeLog('ex_push_up', 'done', 1),
        makeLog('ex_push_up', 'done', 2),
      ];
      const perf = analyzeSessionPerformance({ steps, setLogs: logs, energy: 'med' });
      const plan = computeProgression({ performance: perf });

      expect(plan.changes).toHaveLength(1);
      expect(plan.changes[0].exerciseId).toBe('ex_push_up');
      expect(plan.changes[0].deltaReps).toBe(1);
    });

    it('skips non-primary exercises', () => {
      const steps = [makeStep({ isPrimary: false })];
      const logs = [
        makeLog('ex_push_up', 'done', 0),
        makeLog('ex_push_up', 'done', 1),
        makeLog('ex_push_up', 'done', 2),
      ];
      const perf = analyzeSessionPerformance({ steps, setLogs: logs, energy: 'med' });
      const plan = computeProgression({ performance: perf });

      expect(plan.changes).toHaveLength(0);
    });

    it('skips exercise with easier actions', () => {
      const steps = [makeStep()];
      const logs = [
        makeLog('ex_push_up', 'done', 0),
        makeLog('ex_push_up', 'done', 1),
        makeLog('ex_push_up', 'easier', 2),
      ];
      const perf = analyzeSessionPerformance({ steps, setLogs: logs, energy: 'med' });
      const plan = computeProgression({ performance: perf });

      expect(plan.changes).toHaveLength(0);
      expect(plan.insights.some((i) => i.includes('легче'))).toBe(true);
    });

    it('limits to 1 change when energy is low', () => {
      const steps = [
        makeStep({ exerciseId: 'ex_push_up', exerciseName: 'Отжимания' }),
        makeStep({ exerciseId: 'ex_bw_squat', exerciseName: 'Приседания', muscleGroup: 'legs', pattern: 'squat' }),
        makeStep({ exerciseId: 'ex_plank', exerciseName: 'Планка', isPrimary: true, muscleGroup: 'core', pattern: 'core' }),
      ];
      const logs = [
        makeLog('ex_push_up', 'done', 0),
        makeLog('ex_push_up', 'done', 1),
        makeLog('ex_push_up', 'done', 2),
        makeLog('ex_bw_squat', 'done', 0),
        makeLog('ex_bw_squat', 'done', 1),
        makeLog('ex_bw_squat', 'done', 2),
        makeLog('ex_plank', 'done', 0),
        makeLog('ex_plank', 'done', 1),
        makeLog('ex_plank', 'done', 2),
      ];
      const perf = analyzeSessionPerformance({ steps, setLogs: logs, energy: 'low' });
      const plan = computeProgression({ performance: perf });

      expect(plan.changes.length).toBeLessThanOrEqual(1);
      expect(plan.insights.some((i) => i.includes('низкая'))).toBe(true);
    });

    it('respects maxChanges limit', () => {
      const steps = Array.from({ length: 5 }, (_, i) =>
        makeStep({ exerciseId: `ex_${i}`, exerciseName: `Exercise ${i}` }),
      );
      const logs = steps.flatMap((s) => [
        makeLog(s.exerciseId, 'done', 0),
        makeLog(s.exerciseId, 'done', 1),
        makeLog(s.exerciseId, 'done', 2),
      ]);
      const perf = analyzeSessionPerformance({ steps, setLogs: logs, energy: 'high' });
      const plan = computeProgression({ performance: perf, maxChanges: 2 });

      expect(plan.changes.length).toBeLessThanOrEqual(2);
    });
  });
});
