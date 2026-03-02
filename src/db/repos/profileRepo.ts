import { queryFirst, run } from '../client';

export type UserProfile = {
  id: string;
  goal: 'strength' | 'hypertrophy' | 'tone';
  default_place: 'home' | 'gym' | 'both';
  days_per_week: number;
  fasting_mode: number;
  equipment_profile_home: string; // JSON array of tags
  equipment_profile_gym: string;  // JSON array of tags
  created_at: string;
};

/** Get the single local profile (or null) */
export async function getProfile(): Promise<UserProfile | null> {
  return queryFirst<UserProfile>(
    'SELECT * FROM user_profile WHERE id = ?',
    ['local'],
  );
}

/** Insert or update profile (core fields) */
export async function upsertProfile(
  data: Omit<UserProfile, 'id' | 'created_at' | 'equipment_profile_home' | 'equipment_profile_gym'>,
): Promise<void> {
  const existing = await getProfile();
  if (existing) {
    await run(
      `UPDATE user_profile SET goal = ?, default_place = ?, days_per_week = ?, fasting_mode = ? WHERE id = 'local'`,
      [data.goal, data.default_place, data.days_per_week, data.fasting_mode],
    );
  } else {
    await run(
      `INSERT INTO user_profile (id, goal, default_place, days_per_week, fasting_mode, equipment_profile_home, equipment_profile_gym, created_at)
       VALUES ('local', ?, ?, ?, ?, '[]', '[]', ?)`,
      [data.goal, data.default_place, data.days_per_week, data.fasting_mode, new Date().toISOString()],
    );
  }
}

/** Toggle fasting mode */
export async function setFastingMode(value: 0 | 1): Promise<void> {
  await run(`UPDATE user_profile SET fasting_mode = ? WHERE id = 'local'`, [value]);
}

/** Update equipment profile for a place */
export async function setEquipmentProfile(
  place: 'home' | 'gym',
  tags: string[],
): Promise<void> {
  const col = place === 'home' ? 'equipment_profile_home' : 'equipment_profile_gym';
  await run(`UPDATE user_profile SET ${col} = ? WHERE id = 'local'`, [JSON.stringify(tags)]);
}
