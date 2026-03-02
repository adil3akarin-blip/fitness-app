import { create } from 'zustand';
import { getProfile, upsertProfile, type UserProfile } from '@/src/db/repos/profileRepo';

type ProfileState = {
  profile: UserProfile | null;
  isHydrated: boolean;
  loadProfile: () => Promise<void>;
  createProfile: (data: Omit<UserProfile, 'id' | 'created_at'>) => Promise<void>;
  updateProfile: (patch: Partial<Omit<UserProfile, 'id' | 'created_at'>>) => Promise<void>;
};

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  isHydrated: false,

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
    const merged = {
      goal: patch.goal ?? current.goal,
      default_place: patch.default_place ?? current.default_place,
      days_per_week: patch.days_per_week ?? current.days_per_week,
      fasting_mode: patch.fasting_mode ?? current.fasting_mode,
    };
    await upsertProfile(merged);
    const profile = await getProfile();
    set({ profile });
  },
}));
