import { getLatestActiveSession, getTodaySessions, markAbandoned } from '@/src/db/repos/sessionRepo';
import { getOrCreateLocalStreak } from '@/src/db/repos/streakRepo';
import { todayISO } from '@/src/domain/AntiDropEngine';
import { shouldAbandonSession } from '@/src/domain/SessionCursorEngine';
import type { Streak } from '@/src/domain/types';
import { pickWorkout, type WorkoutPreview } from '@/src/domain/WorkoutPicker';
import { create } from 'zustand';

type TodaySelection = {
  duration: 10 | 20 | 40;
  energy: 'low' | 'med' | 'high';
  place: 'home' | 'gym';
  painFlags: string[];
};

type TodayState = {
  selection: TodaySelection;
  preview: WorkoutPreview | null;
  isLoading: boolean;

  // Active session (TASK 2.4)
  activeSessionId: string | null;
  activeSessionDate: string | null;

  // Streak (TASK 2.2)
  streak: Pick<Streak, 'current' | 'shields_left'> | null;

  // Today completed (TASK 4.1)
  todayCompleted: boolean;

  setDuration: (d: 10 | 20 | 40) => void;
  setEnergy: (e: 'low' | 'med' | 'high') => void;
  setPlace: (p: 'home' | 'gym') => void;
  setPainFlags: (flags: string[]) => void;
  refreshPreview: () => Promise<void>;
  pickAlternative: () => Promise<void>;
  refreshStreak: () => Promise<void>;
  /** Check for active sessions; abandon stale ones; surface today's if exists */
  checkActiveSession: () => Promise<void>;
  /** Check if today already has a completed session */
  checkTodayCompleted: () => Promise<void>;
};

export const useTodayStore = create<TodayState>((set, get) => ({
  selection: {
    duration: 20,
    energy: 'med',
    place: 'home',
    painFlags: [],
  },
  preview: null,
  isLoading: false,
  activeSessionId: null,
  activeSessionDate: null,
  streak: null,
  todayCompleted: false,

  setDuration: (duration) => {
    set((s) => ({ selection: { ...s.selection, duration } }));
    get().refreshPreview();
  },
  setEnergy: (energy) => {
    set((s) => ({ selection: { ...s.selection, energy } }));
    get().refreshPreview();
  },
  setPlace: (place) => {
    set((s) => ({ selection: { ...s.selection, place } }));
    get().refreshPreview();
  },
  setPainFlags: (painFlags) => {
    set((s) => ({ selection: { ...s.selection, painFlags } }));
    get().refreshPreview();
  },

  refreshPreview: async () => {
    const { selection } = get();
    set({ isLoading: true });
    try {
      const result = await pickWorkout({
        place: selection.place,
        duration: selection.duration,
        energy: selection.energy,
        painFlags: selection.painFlags,
      });
      set({ preview: result.ok ? result.value : null, isLoading: false });
    } catch (e) {
      console.error('[today] refreshPreview failed', e);
      set({ isLoading: false });
    }
  },

  pickAlternative: async () => {
    const { selection, preview } = get();
    set({ isLoading: true });
    try {
      const result = await pickWorkout({
        place: selection.place,
        duration: selection.duration,
        energy: selection.energy,
        painFlags: selection.painFlags,
        skipTemplateId: preview?.templateId,
      });
      set({ preview: result.ok ? result.value : null, isLoading: false });
    } catch (e) {
      console.error('[today] pickAlternative failed', e);
      set({ isLoading: false });
    }
  },

  refreshStreak: async () => {
    try {
      const streak = await getOrCreateLocalStreak();
      set({ streak: { current: streak.current, shields_left: streak.shields_left } });
    } catch (e) {
      console.error('[today] refreshStreak failed', e);
    }
  },

  checkActiveSession: async () => {
    try {
      const today = todayISO();
      const active = await getLatestActiveSession();

      if (!active) {
        set({ activeSessionId: null, activeSessionDate: null });
        return;
      }

      // Abandon stale sessions from previous days
      if (shouldAbandonSession({ sessionDate: active.date, nowDate: today, completed: false })) {
        await markAbandoned(active.id);
        set({ activeSessionId: null, activeSessionDate: null });
        return;
      }

      // Surface today's active session for "Continue" CTA
      set({ activeSessionId: active.id, activeSessionDate: active.date });
    } catch (e) {
      console.error('[today] checkActiveSession failed', e);
    }
  },

  checkTodayCompleted: async () => {
    try {
      const sessions = await getTodaySessions();
      const completed = sessions.some((s) => s.completed === 1);
      set({ todayCompleted: completed });
    } catch (e) {
      console.error('[today] checkTodayCompleted failed', e);
    }
  },
}));
