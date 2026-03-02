import { getSession } from '@/src/db/repos/sessionRepo';
import { getSessionsInRange } from '@/src/db/repos/sessionRepo';
import { getOrCreateLocalStreak } from '@/src/db/repos/streakRepo';
import { getProfile } from '@/src/db/repos/profileRepo';
import { getRecentTargets } from '@/src/db/repos/progressionRepo';
import { getWeekAnchor } from './AntiDropEngine';

export type CompletionSummary = {
  title: string;
  subtitle: string;
  highlights: string[];
  variant: 'normal' | 'minimum';
};

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function buildCompletionSummary(params: {
  sessionId: string;
  nowDate: string;
}): Promise<CompletionSummary> {
  const session = await getSession(params.sessionId);
  const variant: 'normal' | 'minimum' =
    session?.is_minimum === 1 ? 'minimum' : 'normal';

  const [profile, streak] = await Promise.all([
    getProfile(),
    getOrCreateLocalStreak(),
  ]);

  // Week range for "volume this week"
  const weekStart = getWeekAnchor(params.nowDate);
  const weekEnd = addDays(weekStart, 6);
  const [weekSessions, recentTargets] = await Promise.all([
    getSessionsInRange(weekStart, weekEnd),
    getRecentTargets(weekStart + 'T00:00:00.000Z'),
  ]);

  const workoutsDone = weekSessions.filter((s) => s.completed === 1).length;
  const workoutsPlanned = profile?.days_per_week ?? 3;

  // ─── Title & subtitle ─────────────────────────────────────────────────────
  const title = variant === 'minimum' ? 'Готово ✅ (Минимум)' : 'Готово ✅';

  let subtitle = 'Хорошая работа.';
  if (streak.current > 0) {
    subtitle =
      variant === 'minimum'
        ? 'Минимум засчитан. Стрик сохранён.'
        : `Сегодня ты сохранил стрик. ${streak.current} дн. подряд.`;
  }

  // ─── Highlights ───────────────────────────────────────────────────────────
  const highlights: string[] = [];

  // Weekly volume
  highlights.push(`Объём недели: ${workoutsDone} / ${workoutsPlanned}`);

  // Minimum mode note
  if (variant === 'minimum') {
    highlights.push('Минимум засчитан. Ты в игре.');
  }

  // Progression hints (from ProgressionEngine, TASK 2.3)
  if (recentTargets.length > 0) {
    const hint = recentTargets[0];
    highlights.push(`+1 повтор запланирован на следующую тренировку`);
    if (recentTargets.length > 1) {
      highlights.push(`Ещё ${recentTargets.length - 1} упр. с прогрессом`);
    }
  }

  // Fallback if still empty after minimum
  if (highlights.length < 2) {
    highlights.push('Хорошая работа. Завтра будет легче начать.');
  }

  return {
    title,
    subtitle,
    highlights: highlights.slice(0, 3),
    variant,
  };
}
