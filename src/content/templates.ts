import type { Template, TemplateItem } from '@/src/domain/types';

export const TEMPLATES: Template[] = [
  // HOME — 10 min
  { id: 'tpl_home_10_low', title: 'Экспресс дома (лёгкая)', goal_tag: 'tone', place_tag: 'home', duration_tag: 10, energy_tag: 'low', level_tag: 'beginner' },
  { id: 'tpl_home_10_med', title: 'Экспресс дома', goal_tag: 'tone', place_tag: 'home', duration_tag: 10, energy_tag: 'med', level_tag: 'beginner' },
  // HOME — 20 min
  { id: 'tpl_home_20_med', title: 'Full Body дома (20м)', goal_tag: 'hypertrophy', place_tag: 'home', duration_tag: 20, energy_tag: 'med', level_tag: 'beginner' },
  { id: 'tpl_home_20_high', title: 'Интенсив дома (20м)', goal_tag: 'strength', place_tag: 'home', duration_tag: 20, energy_tag: 'high', level_tag: 'intermediate' },
  // HOME — 40 min
  { id: 'tpl_home_40_med', title: 'Полная дома (40м)', goal_tag: 'hypertrophy', place_tag: 'home', duration_tag: 40, energy_tag: 'med', level_tag: 'beginner' },
  { id: 'tpl_home_40_high', title: 'Силовая дома (40м)', goal_tag: 'strength', place_tag: 'home', duration_tag: 40, energy_tag: 'high', level_tag: 'intermediate' },
  // GYM — 10 min
  { id: 'tpl_gym_10_low', title: 'Экспресс зал (лёгкая)', goal_tag: 'tone', place_tag: 'gym', duration_tag: 10, energy_tag: 'low', level_tag: 'beginner' },
  { id: 'tpl_gym_10_med', title: 'Экспресс зал', goal_tag: 'tone', place_tag: 'gym', duration_tag: 10, energy_tag: 'med', level_tag: 'beginner' },
  // GYM — 20 min
  { id: 'tpl_gym_20_med', title: 'Full Body зал (20м)', goal_tag: 'hypertrophy', place_tag: 'gym', duration_tag: 20, energy_tag: 'med', level_tag: 'beginner' },
  { id: 'tpl_gym_20_high', title: 'Силовая зал (20м)', goal_tag: 'strength', place_tag: 'gym', duration_tag: 20, energy_tag: 'high', level_tag: 'intermediate' },
  // GYM — 40 min
  { id: 'tpl_gym_40_med', title: 'Полная зал (40м)', goal_tag: 'strength', place_tag: 'gym', duration_tag: 40, energy_tag: 'med', level_tag: 'beginner' },
  { id: 'tpl_gym_40_high', title: 'Интенсив зал (40м)', goal_tag: 'strength', place_tag: 'gym', duration_tag: 40, energy_tag: 'high', level_tag: 'intermediate' },
];

export const TEMPLATE_ITEMS: TemplateItem[] = [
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

  // tpl_home_40_high — 6 exercises
  { id: 'ti_h40h_1', template_id: 'tpl_home_40_high', exercise_id: 'ex_pike_push', order_index: 0, sets_plan: 4, reps_min: 5, reps_max: 8, rest_sec: 75, is_primary: 1 },
  { id: 'ti_h40h_2', template_id: 'tpl_home_40_high', exercise_id: 'ex_lunge', order_index: 1, sets_plan: 4, reps_min: 8, reps_max: 10, rest_sec: 75, is_primary: 1 },
  { id: 'ti_h40h_3', template_id: 'tpl_home_40_high', exercise_id: 'ex_inverted_row', order_index: 2, sets_plan: 3, reps_min: 8, reps_max: 12, rest_sec: 60, is_primary: 0 },
  { id: 'ti_h40h_4', template_id: 'tpl_home_40_high', exercise_id: 'ex_glute_bridge', order_index: 3, sets_plan: 3, reps_min: 12, reps_max: 15, rest_sec: 45, is_primary: 0 },
  { id: 'ti_h40h_5', template_id: 'tpl_home_40_high', exercise_id: 'ex_russian_twist', order_index: 4, sets_plan: 2, reps_min: 12, reps_max: 15, rest_sec: 30, is_primary: 0 },
  { id: 'ti_h40h_6', template_id: 'tpl_home_40_high', exercise_id: 'ex_plank', order_index: 5, sets_plan: 2, reps_min: 30, reps_max: 45, rest_sec: 30, is_primary: 0 },

  // tpl_gym_10_low — 2 exercises
  { id: 'ti_g10l_1', template_id: 'tpl_gym_10_low', exercise_id: 'ex_db_bench', order_index: 0, sets_plan: 2, reps_min: 10, reps_max: 15, rest_sec: 30, is_primary: 1 },
  { id: 'ti_g10l_2', template_id: 'tpl_gym_10_low', exercise_id: 'ex_plank', order_index: 1, sets_plan: 2, reps_min: 20, reps_max: 30, rest_sec: 30, is_primary: 0 },

  // tpl_gym_10_med — 3 exercises
  { id: 'ti_g10m_1', template_id: 'tpl_gym_10_med', exercise_id: 'ex_db_bench', order_index: 0, sets_plan: 2, reps_min: 8, reps_max: 12, rest_sec: 45, is_primary: 1 },
  { id: 'ti_g10m_2', template_id: 'tpl_gym_10_med', exercise_id: 'ex_goblet_squat', order_index: 1, sets_plan: 2, reps_min: 10, reps_max: 12, rest_sec: 45, is_primary: 0 },
  { id: 'ti_g10m_3', template_id: 'tpl_gym_10_med', exercise_id: 'ex_plank', order_index: 2, sets_plan: 2, reps_min: 20, reps_max: 30, rest_sec: 20, is_primary: 0 },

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

  // tpl_gym_40_high — 6 exercises
  { id: 'ti_g40h_1', template_id: 'tpl_gym_40_high', exercise_id: 'ex_db_bench', order_index: 0, sets_plan: 4, reps_min: 5, reps_max: 8, rest_sec: 90, is_primary: 1 },
  { id: 'ti_g40h_2', template_id: 'tpl_gym_40_high', exercise_id: 'ex_rdl', order_index: 1, sets_plan: 4, reps_min: 5, reps_max: 8, rest_sec: 90, is_primary: 1 },
  { id: 'ti_g40h_3', template_id: 'tpl_gym_40_high', exercise_id: 'ex_pullup', order_index: 2, sets_plan: 3, reps_min: 5, reps_max: 8, rest_sec: 75, is_primary: 0 },
  { id: 'ti_g40h_4', template_id: 'tpl_gym_40_high', exercise_id: 'ex_db_shoulder', order_index: 3, sets_plan: 3, reps_min: 8, reps_max: 10, rest_sec: 60, is_primary: 0 },
  { id: 'ti_g40h_5', template_id: 'tpl_gym_40_high', exercise_id: 'ex_farmer_walk', order_index: 4, sets_plan: 3, reps_min: 30, reps_max: 40, rest_sec: 45, is_primary: 0 },
  { id: 'ti_g40h_6', template_id: 'tpl_gym_40_high', exercise_id: 'ex_russian_twist', order_index: 5, sets_plan: 2, reps_min: 12, reps_max: 15, rest_sec: 30, is_primary: 0 },
];

export const CONTENT_VERSION = 2;
