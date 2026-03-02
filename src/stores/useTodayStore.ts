import { create } from 'zustand';
import { pickWorkout, type WorkoutPreview, type PickerParams } from '@/src/domain/WorkoutPicker';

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

  setDuration: (d: 10 | 20 | 40) => void;
  setEnergy: (e: 'low' | 'med' | 'high') => void;
  setPlace: (p: 'home' | 'gym') => void;
  setPainFlags: (flags: string[]) => void;
  refreshPreview: () => Promise<void>;
  pickAlternative: () => Promise<void>;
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
      const preview = await pickWorkout({
        place: selection.place,
        duration: selection.duration,
        energy: selection.energy,
        painFlags: selection.painFlags,
      });
      set({ preview, isLoading: false });
    } catch (e) {
      console.error('[today] refreshPreview failed', e);
      set({ isLoading: false });
    }
  },

  pickAlternative: async () => {
    const { selection, preview } = get();
    set({ isLoading: true });
    try {
      const alt = await pickWorkout({
        place: selection.place,
        duration: selection.duration,
        energy: selection.energy,
        painFlags: selection.painFlags,
        skipTemplateId: preview?.templateId,
      });
      set({ preview: alt, isLoading: false });
    } catch (e) {
      console.error('[today] pickAlternative failed', e);
      set({ isLoading: false });
    }
  },
}));
