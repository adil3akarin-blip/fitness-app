import { computeCursorFromLogs, shouldAbandonSession } from '../SessionCursorEngine';
import type { WorkoutStep } from '@/src/stores/useWorkoutSessionStore';
import type { SetLogRow } from '@/src/db/repos/setLogRepo';

const makeStep = (exerciseId: string, setsPlan = 3): WorkoutStep => ({
  exerciseId,
  exerciseName: exerciseId,
  setsPlan,
  repsMin: 8,
  repsMax: 15,
  restSec: 60,
  isPrimary: true,
  pattern: 'push',
  muscleGroup: 'chest',
  repsTarget: null,
});

const makeLog = (exerciseId: string, setIndex: number): SetLogRow => ({
  id: 'sl_' + Math.random().toString(36).slice(2),
  session_id: 'ses_test',
  exercise_id: exerciseId,
  set_index: setIndex,
  action: 'done',
  reps: null,
  weight: null,
  rpe: null,
  created_at: new Date().toISOString(),
});

describe('SessionCursorEngine', () => {
  describe('computeCursorFromLogs', () => {
    it('starts at 0,0 when no logs exist', () => {
      const steps = [makeStep('ex_a'), makeStep('ex_b')];
      const { cursor, allDone } = computeCursorFromLogs(steps, []);
      expect(cursor).toEqual({ exerciseIndex: 0, setIndex: 0 });
      expect(allDone).toBe(false);
    });

    it('advances setIndex within same exercise', () => {
      const steps = [makeStep('ex_a', 3)];
      const logs = [makeLog('ex_a', 0)];
      const { cursor, allDone } = computeCursorFromLogs(steps, logs);
      expect(cursor).toEqual({ exerciseIndex: 0, setIndex: 1 });
      expect(allDone).toBe(false);
    });

    it('advances to next exercise after all sets logged', () => {
      const steps = [makeStep('ex_a', 3), makeStep('ex_b', 3)];
      const logs = [
        makeLog('ex_a', 0),
        makeLog('ex_a', 1),
        makeLog('ex_a', 2),
      ];
      const { cursor, allDone } = computeCursorFromLogs(steps, logs);
      expect(cursor).toEqual({ exerciseIndex: 1, setIndex: 0 });
      expect(allDone).toBe(false);
    });

    it('restores cursor correctly mid-session', () => {
      const steps = [makeStep('ex_a', 3), makeStep('ex_b', 3)];
      const logs = [
        makeLog('ex_a', 0),
        makeLog('ex_a', 1),
        makeLog('ex_a', 2),
        makeLog('ex_b', 0),
      ];
      const { cursor, allDone } = computeCursorFromLogs(steps, logs);
      expect(cursor).toEqual({ exerciseIndex: 1, setIndex: 1 });
      expect(allDone).toBe(false);
    });

    it('returns allDone=true when all sets logged', () => {
      const steps = [makeStep('ex_a', 2), makeStep('ex_b', 2)];
      const logs = [
        makeLog('ex_a', 0),
        makeLog('ex_a', 1),
        makeLog('ex_b', 0),
        makeLog('ex_b', 1),
      ];
      const { allDone } = computeCursorFromLogs(steps, logs);
      expect(allDone).toBe(true);
    });

    it('handles empty steps gracefully', () => {
      const { cursor, allDone } = computeCursorFromLogs([], []);
      expect(allDone).toBe(true);
      expect(cursor.exerciseIndex).toBe(0);
    });
  });

  describe('shouldAbandonSession', () => {
    it('returns true for incomplete session from yesterday', () => {
      expect(shouldAbandonSession({
        sessionDate: '2025-03-09',
        nowDate: '2025-03-10',
        completed: false,
      })).toBe(true);
    });

    it('returns false for incomplete session from today', () => {
      expect(shouldAbandonSession({
        sessionDate: '2025-03-10',
        nowDate: '2025-03-10',
        completed: false,
      })).toBe(false);
    });

    it('returns false for completed session from yesterday', () => {
      expect(shouldAbandonSession({
        sessionDate: '2025-03-09',
        nowDate: '2025-03-10',
        completed: true,
      })).toBe(false);
    });

    it('returns true for very old incomplete session', () => {
      expect(shouldAbandonSession({
        sessionDate: '2025-02-01',
        nowDate: '2025-03-10',
        completed: false,
      })).toBe(true);
    });
  });
});
