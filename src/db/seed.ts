import { getDb } from './client';
import { queryFirst } from './client';

// ─── Exercises (15 items covering all patterns/equipment) ───

const EXERCISES = [
  // PUSH
  { id: 'ex_push_up', name: 'Отжимания', pattern: 'push', muscle_group: 'chest', equipment_tags: '["bodyweight"]', contraindication_tags: '["shoulder_sensitive"]', level: 'beginner' },
  { id: 'ex_db_bench', name: 'Жим гантелей лёжа', pattern: 'push', muscle_group: 'chest', equipment_tags: '["dumbbell"]', contraindication_tags: '["shoulder_sensitive"]', level: 'beginner' },
  { id: 'ex_db_shoulder', name: 'Жим гантелей стоя', pattern: 'push', muscle_group: 'shoulders', equipment_tags: '["dumbbell"]', contraindication_tags: '["shoulder_sensitive"]', level: 'intermediate' },
  { id: 'ex_pike_push', name: 'Отжимания уголком', pattern: 'push', muscle_group: 'shoulders', equipment_tags: '["bodyweight"]', contraindication_tags: '["shoulder_sensitive"]', level: 'intermediate' },
  // PULL
  { id: 'ex_db_row', name: 'Тяга гантели в наклоне', pattern: 'pull', muscle_group: 'back', equipment_tags: '["dumbbell"]', contraindication_tags: '["back_sensitive"]', level: 'beginner' },
  { id: 'ex_inverted_row', name: 'Австралийские подтягивания', pattern: 'pull', muscle_group: 'back', equipment_tags: '["bodyweight"]', contraindication_tags: '[]', level: 'beginner' },
  { id: 'ex_pullup', name: 'Подтягивания', pattern: 'pull', muscle_group: 'back', equipment_tags: '["bodyweight"]', contraindication_tags: '["shoulder_sensitive"]', level: 'intermediate' },
  // SQUAT
  { id: 'ex_goblet_squat', name: 'Гоблет-присед', pattern: 'squat', muscle_group: 'legs', equipment_tags: '["dumbbell"]', contraindication_tags: '["knee_sensitive"]', level: 'beginner' },
  { id: 'ex_bw_squat', name: 'Приседания', pattern: 'squat', muscle_group: 'legs', equipment_tags: '["bodyweight"]', contraindication_tags: '["knee_sensitive"]', level: 'beginner' },
  { id: 'ex_lunge', name: 'Выпады', pattern: 'squat', muscle_group: 'legs', equipment_tags: '["bodyweight","dumbbell"]', contraindication_tags: '["knee_sensitive"]', level: 'beginner' },
  // HINGE
  { id: 'ex_rdl', name: 'Румынская тяга с гантелями', pattern: 'hinge', muscle_group: 'legs', equipment_tags: '["dumbbell"]', contraindication_tags: '["back_sensitive"]', level: 'intermediate' },
  { id: 'ex_glute_bridge', name: 'Ягодичный мост', pattern: 'hinge', muscle_group: 'legs', equipment_tags: '["bodyweight"]', contraindication_tags: '[]', level: 'beginner' },
  // CORE
  { id: 'ex_plank', name: 'Планка', pattern: 'core', muscle_group: 'core', equipment_tags: '["bodyweight"]', contraindication_tags: '[]', level: 'beginner' },
  { id: 'ex_dead_bug', name: 'Dead Bug', pattern: 'core', muscle_group: 'core', equipment_tags: '["bodyweight"]', contraindication_tags: '[]', level: 'beginner' },
  { id: 'ex_russian_twist', name: 'Русский твист', pattern: 'core', muscle_group: 'core', equipment_tags: '["bodyweight","dumbbell"]', contraindication_tags: '["back_sensitive"]', level: 'beginner' },
  // CARRY
  { id: 'ex_farmer_walk', name: 'Прогулка фермера', pattern: 'carry', muscle_group: 'full', equipment_tags: '["dumbbell"]', contraindication_tags: '[]', level: 'beginner' },
] as const;

// ─── Workout Templates (8 templates covering key combos) ───

const TEMPLATES = [
  // HOME — 10 min
  { id: 'tpl_home_10_low', title: 'Экспресс дома (лёгкая)', goal_tag: 'tone', place_tag: 'home', duration_tag: 10, energy_tag: 'low', level_tag: 'beginner' },
  { id: 'tpl_home_10_med', title: 'Экспресс дома', goal_tag: 'tone', place_tag: 'home', duration_tag: 10, energy_tag: 'med', level_tag: 'beginner' },
  // HOME — 20 min
  { id: 'tpl_home_20_med', title: 'Full Body дома (20м)', goal_tag: 'hypertrophy', place_tag: 'home', duration_tag: 20, energy_tag: 'med', level_tag: 'beginner' },
  { id: 'tpl_home_20_high', title: 'Интенсив дома (20м)', goal_tag: 'strength', place_tag: 'home', duration_tag: 20, energy_tag: 'high', level_tag: 'intermediate' },
  // HOME — 40 min
  { id: 'tpl_home_40_med', title: 'Полная дома (40м)', goal_tag: 'hypertrophy', place_tag: 'home', duration_tag: 40, energy_tag: 'med', level_tag: 'beginner' },
  // GYM — 20 min
  { id: 'tpl_gym_20_med', title: 'Full Body зал (20м)', goal_tag: 'hypertrophy', place_tag: 'gym', duration_tag: 20, energy_tag: 'med', level_tag: 'beginner' },
  { id: 'tpl_gym_20_high', title: 'Силовая зал (20м)', goal_tag: 'strength', place_tag: 'gym', duration_tag: 20, energy_tag: 'high', level_tag: 'intermediate' },
  // GYM — 40 min
  { id: 'tpl_gym_40_med', title: 'Полная зал (40м)', goal_tag: 'strength', place_tag: 'gym', duration_tag: 40, energy_tag: 'med', level_tag: 'beginner' },
] as const;

// ─── Template Items (link exercises to templates) ───

type TemplateItem = {
  id: string;
  template_id: string;
  exercise_id: string;
  order_index: number;
  sets_plan: number;
  reps_min: number;
  reps_max: number;
  rest_sec: number;
  is_primary: number;
};

const TEMPLATE_ITEMS: TemplateItem[] = [
  // tpl_home_10_low — 2 exercises
  { id: 'ti_h10l_1', template_id: 'tpl_home_10_low', exercise_id: 'ex_bw_squat', order_index: 0, sets_plan: 2, reps_min: 10, reps_max: 15, rest_sec: 30, is_primary: 1 },
  { id: 'ti_h10l_2', template_id: 'tpl_home_10_low', exercise_id: 'ex_plank', order_index: 1, sets_plan: 2, reps_min: 20, reps_max: 30, rest_sec: 30, is_primary: 0 },

  // tpl_home_10_med — 3 exercises
  { id: 'ti_h10m_1', template_id: 'tpl_home_10_med', exercise_id: 'ex_push_up', order_index: 0, sets_plan: 2, reps_min: 8, reps_max: 15, rest_sec: 30, is_primary: 1 },
  { id: 'ti_h10m_2', template_id: 'tpl_home_10_med', exercise_id: 'ex_bw_squat', order_index: 1, sets_plan: 2, reps_min: 10, reps_max: 15, rest_sec: 30, is_primary: 0 },
  { id: 'ti_h10m_3', template_id: 'tpl_home_10_med', exercise_id: 'ex_dead_bug', order_index: 2, sets_plan: 2, reps_min: 8, reps_max: 12, rest_sec: 20, is_primary: 0 },

  // tpl_home_20_med — 4 exercises
  { id: 'ti_h20m_1', template_id: 'tpl_home_20_med', exercise_id: 'ex_push_up', order_index: 0, sets_plan: 3, reps_min: 8, reps_max: 15, rest_sec: 60, is_primary: 1 },
  { id: 'ti_h20m_2', template_id: 'tpl_home_20_med', exercise_id: 'ex_goblet_squat', order_index: 1, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 60, is_primary: 1 },
  { id: 'ti_h20m_3', template_id: 'tpl_home_20_med', exercise_id: 'ex_inverted_row', order_index: 2, sets_plan: 3, reps_min: 6, reps_max: 10, rest_sec: 60, is_primary: 0 },
  { id: 'ti_h20m_4', template_id: 'tpl_home_20_med', exercise_id: 'ex_plank', order_index: 3, sets_plan: 2, reps_min: 20, reps_max: 40, rest_sec: 30, is_primary: 0 },

  // tpl_home_20_high — 4 exercises
  { id: 'ti_h20h_1', template_id: 'tpl_home_20_high', exercise_id: 'ex_pike_push', order_index: 0, sets_plan: 3, reps_min: 6, reps_max: 10, rest_sec: 60, is_primary: 1 },
  { id: 'ti_h20h_2', template_id: 'tpl_home_20_high', exercise_id: 'ex_lunge', order_index: 1, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 60, is_primary: 1 },
  { id: 'ti_h20h_3', template_id: 'tpl_home_20_high', exercise_id: 'ex_glute_bridge', order_index: 2, sets_plan: 3, reps_min: 12, reps_max: 15, rest_sec: 45, is_primary: 0 },
  { id: 'ti_h20h_4', template_id: 'tpl_home_20_high', exercise_id: 'ex_russian_twist', order_index: 3, sets_plan: 2, reps_min: 10, reps_max: 15, rest_sec: 30, is_primary: 0 },

  // tpl_home_40_med — 6 exercises
  { id: 'ti_h40m_1', template_id: 'tpl_home_40_med', exercise_id: 'ex_push_up', order_index: 0, sets_plan: 3, reps_min: 10, reps_max: 15, rest_sec: 60, is_primary: 1 },
  { id: 'ti_h40m_2', template_id: 'tpl_home_40_med', exercise_id: 'ex_goblet_squat', order_index: 1, sets_plan: 3, reps_min: 10, reps_max: 12, rest_sec: 60, is_primary: 1 },
  { id: 'ti_h40m_3', template_id: 'tpl_home_40_med', exercise_id: 'ex_inverted_row', order_index: 2, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 60, is_primary: 0 },
  { id: 'ti_h40m_4', template_id: 'tpl_home_40_med', exercise_id: 'ex_glute_bridge', order_index: 3, sets_plan: 3, reps_min: 12, reps_max: 15, rest_sec: 45, is_primary: 0 },
  { id: 'ti_h40m_5', template_id: 'tpl_home_40_med', exercise_id: 'ex_pike_push', order_index: 4, sets_plan: 2, reps_min: 6, reps_max: 10, rest_sec: 60, is_primary: 0 },
  { id: 'ti_h40m_6', template_id: 'tpl_home_40_med', exercise_id: 'ex_dead_bug', order_index: 5, sets_plan: 2, reps_min: 10, reps_max: 15, rest_sec: 30, is_primary: 0 },

  // tpl_gym_20_med — 4 exercises
  { id: 'ti_g20m_1', template_id: 'tpl_gym_20_med', exercise_id: 'ex_db_bench', order_index: 0, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 60, is_primary: 1 },
  { id: 'ti_g20m_2', template_id: 'tpl_gym_20_med', exercise_id: 'ex_goblet_squat', order_index: 1, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 60, is_primary: 1 },
  { id: 'ti_g20m_3', template_id: 'tpl_gym_20_med', exercise_id: 'ex_db_row', order_index: 2, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 60, is_primary: 0 },
  { id: 'ti_g20m_4', template_id: 'tpl_gym_20_med', exercise_id: 'ex_plank', order_index: 3, sets_plan: 2, reps_min: 30, reps_max: 45, rest_sec: 30, is_primary: 0 },

  // tpl_gym_20_high — 4 exercises
  { id: 'ti_g20h_1', template_id: 'tpl_gym_20_high', exercise_id: 'ex_db_bench', order_index: 0, sets_plan: 4, reps_min: 6, reps_max: 8, rest_sec: 90, is_primary: 1 },
  { id: 'ti_g20h_2', template_id: 'tpl_gym_20_high', exercise_id: 'ex_rdl', order_index: 1, sets_plan: 3, reps_min: 8, reps_max: 10, rest_sec: 75, is_primary: 1 },
  { id: 'ti_g20h_3', template_id: 'tpl_gym_20_high', exercise_id: 'ex_pullup', order_index: 2, sets_plan: 3, reps_min: 5, reps_max: 8, rest_sec: 75, is_primary: 0 },
  { id: 'ti_g20h_4', template_id: 'tpl_gym_20_high', exercise_id: 'ex_russian_twist', order_index: 3, sets_plan: 2, reps_min: 10, reps_max: 15, rest_sec: 30, is_primary: 0 },

  // tpl_gym_40_med — 6 exercises
  { id: 'ti_g40m_1', template_id: 'tpl_gym_40_med', exercise_id: 'ex_db_bench', order_index: 0, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 75, is_primary: 1 },
  { id: 'ti_g40m_2', template_id: 'tpl_gym_40_med', exercise_id: 'ex_goblet_squat', order_index: 1, sets_plan: 3, reps_min: 10, reps_max: 12, rest_sec: 75, is_primary: 1 },
  { id: 'ti_g40m_3', template_id: 'tpl_gym_40_med', exercise_id: 'ex_db_row', order_index: 2, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 60, is_primary: 0 },
  { id: 'ti_g40m_4', template_id: 'tpl_gym_40_med', exercise_id: 'ex_db_shoulder', order_index: 3, sets_plan: 3, reps_min: 8, reps_max: 10, rest_sec: 60, is_primary: 0 },
  { id: 'ti_g40m_5', template_id: 'tpl_gym_40_med', exercise_id: 'ex_rdl', order_index: 4, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 60, is_primary: 0 },
  { id: 'ti_g40m_6', template_id: 'tpl_gym_40_med', exercise_id: 'ex_farmer_walk', order_index: 5, sets_plan: 2, reps_min: 30, reps_max: 40, rest_sec: 45, is_primary: 0 },
];

/** Seed only if exercise table is empty */
export async function seedIfEmpty(): Promise<void> {
  const row = await queryFirst<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM exercise',
  );
  if (row && row.cnt > 0) {
    console.log('[db] seed skipped — data already exists');
    return;
  }

  console.log('[db] seeding exercises, templates, items…');
  const db = await getDb();

  await db.withTransactionAsync(async () => {
    // Insert exercises
    for (const ex of EXERCISES) {
      await db.runAsync(
        `INSERT OR IGNORE INTO exercise (id, name, pattern, muscle_group, equipment_tags, contraindication_tags, level)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [ex.id, ex.name, ex.pattern, ex.muscle_group, ex.equipment_tags, ex.contraindication_tags, ex.level],
      );
    }

    // Insert templates
    for (const tpl of TEMPLATES) {
      await db.runAsync(
        `INSERT OR IGNORE INTO workout_template (id, title, goal_tag, place_tag, duration_tag, energy_tag, level_tag)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [tpl.id, tpl.title, tpl.goal_tag, tpl.place_tag, tpl.duration_tag, tpl.energy_tag, tpl.level_tag],
      );
    }

    // Insert template items
    for (const ti of TEMPLATE_ITEMS) {
      await db.runAsync(
        `INSERT OR IGNORE INTO workout_template_items (id, template_id, exercise_id, order_index, sets_plan, reps_min, reps_max, rest_sec, is_primary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [ti.id, ti.template_id, ti.exercise_id, ti.order_index, ti.sets_plan, ti.reps_min, ti.reps_max, ti.rest_sec, ti.is_primary],
      );
    }

    // Init streak row
    await db.runAsync(
      `INSERT OR IGNORE INTO streak (id, current, shields_left) VALUES ('local', 0, 2)`,
    );
  });

  console.log('[db] seed complete');
}
