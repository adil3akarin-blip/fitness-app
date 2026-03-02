import { logger } from '@/src/core/logger';
import {
  getExerciseHistory,
  getRecentSessions,
  getTrainedExerciseIds,
  type ExerciseHistoryResult,
} from '@/src/db/repos/historyRepo';
import type { SessionRow } from '@/src/db/repos/sessionRepo';
import { todayISO } from '@/src/domain/AntiDropEngine';
import { create } from 'zustand';

// sinceDate = 60 days back for history window
function sixtyDaysAgo(): string {
  const d = new Date();
  d.setDate(d.getDate() - 60);
  return d.toISOString().slice(0, 10);
}

type HistoryState = {
  recentSessions: SessionRow[];
  exerciseHistory: ExerciseHistoryResult[];
  isLoading: boolean;
  isLoadingDetail: boolean;

  loadHistory: () => Promise<void>;
  loadExerciseDetail: (exerciseId: string) => Promise<ExerciseHistoryResult | null>;
};

export const useHistoryStore = create<HistoryState>((set, get) => ({
  recentSessions: [],
  exerciseHistory: [],
  isLoading: false,
  isLoadingDetail: false,

  loadHistory: async () => {
    if (get().isLoading) return;
    set({ isLoading: true });
    try {
      const since = sixtyDaysAgo();
      const [sessions, exerciseIds] = await Promise.all([
        getRecentSessions(10),
        getTrainedExerciseIds(since),
      ]);

      // Load history for up to 12 distinct exercises (performance cap)
      const historyResults = await Promise.all(
        exerciseIds.slice(0, 12).map((id) => getExerciseHistory(id, since)),
      );

      // Sort by trend priority: up first, then stable, then down
      const sorted = historyResults.sort((a, b) => {
        const order = { up: 0, stable: 1, down: 2 };
        return order[a.trend] - order[b.trend];
      });

      set({ recentSessions: sessions, exerciseHistory: sorted });
    } catch (e) {
      logger.error('history', 'loadHistory failed', e);
    } finally {
      set({ isLoading: false });
    }
  },

  loadExerciseDetail: async (exerciseId: string) => {
    set({ isLoadingDetail: true });
    try {
      const result = await getExerciseHistory(exerciseId, sixtyDaysAgo());
      return result;
    } catch (e) {
      logger.error('history', 'loadExerciseDetail failed', e);
      return null;
    } finally {
      set({ isLoadingDetail: false });
    }
  },
}));
