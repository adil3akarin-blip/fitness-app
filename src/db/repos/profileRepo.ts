import { queryFirst, run } from '../client';

export type UserProfile = {
  id: string;
  goal: 'strength' | 'hypertrophy' | 'tone';
  default_place: 'home' | 'gym' | 'both';
  days_per_week: number;
  fasting_mode: number;
  created_at: string;
};

/** Get the single local profile (or null) */
export async function getProfile(): Promise<UserProfile | null> {
  return queryFirst<UserProfile>(
    'SELECT * FROM user_profile WHERE id = ?',
    ['local'],
  );
}

/** Insert or update profile */
export async function upsertProfile(
  data: Omit<UserProfile, 'id' | 'created_at'>,
): Promise<void> {
  const existing = await getProfile();
  if (existing) {
    await run(
      `UPDATE user_profile SET goal = ?, default_place = ?, days_per_week = ?, fasting_mode = ? WHERE id = 'local'`,
      [data.goal, data.default_place, data.days_per_week, data.fasting_mode],
    );
  } else {
    await run(
      `INSERT INTO user_profile (id, goal, default_place, days_per_week, fasting_mode, created_at)
       VALUES ('local', ?, ?, ?, ?, ?)`,
      [data.goal, data.default_place, data.days_per_week, data.fasting_mode, new Date().toISOString()],
    );
  }
}
