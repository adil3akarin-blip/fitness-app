import { computeStreakUpdate, getWeekAnchor, dateDiffDays } from '../AntiDropEngine';

describe('AntiDropEngine', () => {
  describe('computeStreakUpdate', () => {
    it('is idempotent when lastCompletedDate == today', () => {
      const result = computeStreakUpdate({
        nowDate: '2025-03-10',
        lastCompletedDate: '2025-03-10',
        currentStreak: 5,
        shieldsLeft: 2,
      });
      expect(result.nextStreak).toBe(5);
      expect(result.nextShieldsLeft).toBe(2);
      expect(result.usedShields).toBe(0);
    });

    it('increments streak when last was yesterday', () => {
      const result = computeStreakUpdate({
        nowDate: '2025-03-10',
        lastCompletedDate: '2025-03-09',
        currentStreak: 4,
        shieldsLeft: 2,
      });
      expect(result.nextStreak).toBe(5);
      expect(result.nextShieldsLeft).toBe(2);
      expect(result.usedShields).toBe(0);
    });

    it('uses shields to cover 1 missed day', () => {
      const result = computeStreakUpdate({
        nowDate: '2025-03-10',
        lastCompletedDate: '2025-03-08', // gap = 2, missing = 1
        currentStreak: 4,
        shieldsLeft: 2,
      });
      expect(result.nextStreak).toBe(5);
      expect(result.nextShieldsLeft).toBe(1);
      expect(result.usedShields).toBe(1);
    });

    it('uses 2 shields to cover 2 missed days', () => {
      const result = computeStreakUpdate({
        nowDate: '2025-03-10',
        lastCompletedDate: '2025-03-07', // gap = 3, missing = 2
        currentStreak: 4,
        shieldsLeft: 2,
      });
      expect(result.nextStreak).toBe(5);
      expect(result.nextShieldsLeft).toBe(0);
      expect(result.usedShields).toBe(2);
    });

    it('resets streak to 1 when missing days exceed shields', () => {
      const result = computeStreakUpdate({
        nowDate: '2025-03-10',
        lastCompletedDate: '2025-03-06', // gap = 4, missing = 3, shields = 2
        currentStreak: 10,
        shieldsLeft: 2,
      });
      expect(result.nextStreak).toBe(1);
      expect(result.nextShieldsLeft).toBe(0);
    });

    it('starts streak at 1 when no previous completed date', () => {
      const result = computeStreakUpdate({
        nowDate: '2025-03-10',
        lastCompletedDate: null,
        currentStreak: 0,
        shieldsLeft: 2,
      });
      expect(result.nextStreak).toBe(1);
      expect(result.nextLastCompletedDate).toBe('2025-03-10');
    });

    it('starts streak at 1 when current is 0', () => {
      const result = computeStreakUpdate({
        nowDate: '2025-03-10',
        lastCompletedDate: '2025-03-09',
        currentStreak: 0,
        shieldsLeft: 2,
      });
      expect(result.nextStreak).toBe(1);
    });
  });

  describe('getWeekAnchor', () => {
    it('returns Monday for a Tuesday', () => {
      expect(getWeekAnchor('2025-03-11')).toBe('2025-03-10'); // Tuesday → Monday
    });

    it('returns same Monday for any day in same week', () => {
      const mon = getWeekAnchor('2025-03-10');
      const wed = getWeekAnchor('2025-03-12');
      const sun = getWeekAnchor('2025-03-16');
      expect(mon).toBe('2025-03-10');
      expect(wed).toBe('2025-03-10');
      expect(sun).toBe('2025-03-10');
    });

    it('returns correct Monday for Sunday (edge case)', () => {
      expect(getWeekAnchor('2025-03-16')).toBe('2025-03-10');
    });
  });

  describe('dateDiffDays', () => {
    it('returns 1 for consecutive days', () => {
      expect(dateDiffDays('2025-03-09', '2025-03-10')).toBe(1);
    });

    it('returns 0 for same day', () => {
      expect(dateDiffDays('2025-03-10', '2025-03-10')).toBe(0);
    });

    it('returns 7 for a week', () => {
      expect(dateDiffDays('2025-03-03', '2025-03-10')).toBe(7);
    });
  });
});
