import { getSessionsInRange } from '@/src/db/repos/sessionRepo';
import { getOrCreateLocalStreak } from '@/src/db/repos/streakRepo';
import { getProfile } from '@/src/db/repos/profileRepo';
import { getRecentTargets } from '@/src/db/repos/progressionRepo';
import { getWeekAnchor } from './AntiDropEngine';

export type WeeklyReview = {
  weekRange: { start: string; end: string };
  workoutsDone: number;
  workoutsPlanned: number;
  totalMinutes: number | undefined;
  streak: { current: number; shieldsLeft: number };
  improved: string[];
  nextWeek: string[];
  notes: string[] | undefined;
};

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function buildWeeklyReview(params: { weekAnchorDate: string }): Promise<WeeklyReview> {
  const weekStart = getWeekAnchor(params.weekAnchorDate);
  const weekEnd = addDays(weekStart, 6);

  const [sessions, streak, profile, recentTargets] = await Promise.all([
    getSessionsInRange(weekStart, weekEnd),
    getOrCreateLocalStreak(),
    getProfile(),
    getRecentTargets(weekStart + 'T00:00:00.000Z'),
  ]);

  const completedSessions = sessions.filter((s) => s.completed === 1);
  const workoutsDone = completedSessions.length;
  const workoutsPlanned = profile?.days_per_week ?? 3;

  const totalMinutes = completedSessions.reduce((sum, s) => {
    return sum + (s.duration_min ?? 0);
  }, 0) || undefined;

  const minimumSessions = completedSessions.filter((s) => s.is_minimum === 1);
  const lowEnergySessions = completedSessions.filter((s) => s.energy === 'low');
  const consistencyRate = workoutsPlanned > 0 ? workoutsDone / workoutsPlanned : 0;

  // ─── Insights ────────────────────────────────────────────────────────────────
  const improved: string[] = [];

  // Consistency
  if (workoutsDone >= workoutsPlanned && workoutsPlanned > 0) {
    improved.push('Отличная стабильность — план выполнен полностью');
  } else if (workoutsDone > 0 && consistencyRate >= 0.75) {
    improved.push(`Хороший ритм — ${workoutsDone} из ${workoutsPlanned} тренировок`);
  }

  // Minimum mode kept streak alive
  if (minimumSessions.length > 0) {
    improved.push(
      minimumSessions.length === 1
        ? 'Минимум в один день сохранил твой ритм'
        : `Минимум в ${minimumSessions.length} дня(-ей) удержал стрик`,
    );
  }

  // Progression achievements
  if (recentTargets.length > 0) {
    const targetNames = recentTargets
      .slice(0, 2)
      .map((t) => `+1 повтор к упражнению`)
      .join(', ');
    improved.push(`Прогресс зафиксирован: ${targetNames}`);
  }

  // Streak achievement
  if (streak.current >= 7) {
    improved.push(`${streak.current}-дневная серия — ты строишь привычку`);
  } else if (streak.current >= 3) {
    improved.push(`Серия ${streak.current} дня(-ей) — хороший старт`);
  }

  // Graceful fallback
  if (improved.length === 0) {
    if (workoutsDone === 0) {
      improved.push('Неделя только начинается — это хорошее время для старта');
    } else {
      improved.push(`${workoutsDone} тренировок завершено — продолжай в том же духе`);
    }
  }

  // Cap at 5
  const cappedImproved = improved.slice(0, 5);

  // ─── Next week recommendations ────────────────────────────────────────────
  const nextWeek: string[] = [];

  if (workoutsDone < workoutsPlanned) {
    const missed = workoutsPlanned - workoutsDone;
    nextWeek.push(`Добавь ещё ${missed} тренировку(-и) — ты близко к плану`);
  }

  if (lowEnergySessions.length >= 2) {
    nextWeek.push('Запланируй 1 лёгкий день — это нормально и помогает восстановлению');
  } else if (streak.shields_left < 2) {
    nextWeek.push('Щиты почти израсходованы — постарайся не пропускать дни');
  } else if (recentTargets.length > 0) {
    nextWeek.push('Пробуй новые веса — прогресс идёт в правильном направлении');
  } else {
    nextWeek.push('Продолжай — регулярность важнее интенсивности');
  }

  // Cap at 2
  const cappedNextWeek = nextWeek.slice(0, 2);

  return {
    weekRange: { start: weekStart, end: weekEnd },
    workoutsDone,
    workoutsPlanned,
    totalMinutes,
    streak: { current: streak.current, shieldsLeft: streak.shields_left },
    improved: cappedImproved,
    nextWeek: cappedNextWeek,
    notes: undefined,
  };
}
