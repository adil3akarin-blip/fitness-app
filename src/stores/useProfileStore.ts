import { track } from '@/src/analytics/analytics';
import {
  getProfile,
  setEquipmentProfile,
  setFastingMode,
  upsertProfile,
  type UserProfile,
} from '@/src/db/repos/profileRepo';
import { create } from 'zustand';

type ProfileState = {
  profile: UserProfile | null;
  isHydrated: boolean;
  isSaving: boolean;
  loadProfile: () => Promise<void>;
  createProfile: (data: Omit<UserProfile, 'id' | 'created_at' | 'equipment_profile_home' | 'equipment_profile_gym'>) => Promise<void>;
  updateProfile: (patch: Partial<Omit<UserProfile, 'id' | 'created_at'>>) => Promise<void>;
  toggleFastingMode: (value: boolean) => Promise<void>;
  updateEquipment: (place: 'home' | 'gym', tags: string[]) => Promise<void>;
};

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  isHydrated: false,
  isSaving: false,

  loadProfile: async () => {
    const profile = await getProfile();
    set({ profile, isHydrated: true });
  },

  createProfile: async (data) => {
    await upsertProfile(data);
    const profile = await getProfile();
    set({ profile });
  },

  updateProfile: async (patch) => {
    const current = get().profile;
    if (!current) return;
    // Optimistic update
    set({ isSaving: true, profile: { ...current, ...patch } });
    try {
      const merged = {
        goal: patch.goal ?? current.goal,
        default_place: patch.default_place ?? current.default_place,
        days_per_week: patch.days_per_week ?? current.days_per_week,
        fasting_mode: patch.fasting_mode ?? current.fasting_mode,
      };
      await upsertProfile(merged);
      const profile = await getProfile();
      set({ profile, isSaving: false });
    } catch (e) {
      // Rollback
      set({ profile: current, isSaving: false });
      throw e;
    }
  },

  toggleFastingMode: async (value: boolean) => {
    const current = get().profile;
    if (!current) return;
    const numVal = value ? 1 : 0;
    set({ isSaving: true, profile: { ...current, fasting_mode: numVal } });
    try {
      await setFastingMode(numVal as 0 | 1);
      const profile = await getProfile();
      set({ profile, isSaving: false });
      track('fasting_mode_toggled', { value });
    } catch (e) {
      set({ profile: current, isSaving: false });
      throw e;
    }
  },

  updateEquipment: async (place: 'home' | 'gym', tags: string[]) => {
    const current = get().profile;
    if (!current) return;
    const col = place === 'home' ? 'equipment_profile_home' : 'equipment_profile_gym';
    set({ isSaving: true, profile: { ...current, [col]: JSON.stringify(tags) } });
    try {
      await setEquipmentProfile(place, tags);
      const profile = await getProfile();
      set({ profile, isSaving: false });
      track('equipment_updated', { place, tagCount: tags.length });
    } catch (e) {
      set({ profile: current, isSaving: false });
      throw e;
    }
  },
}));
