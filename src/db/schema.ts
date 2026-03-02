// All CREATE TABLE / INDEX statements for MVP schema (version 1)

export const SCHEMA_V7 = `
-- TASK 4.2: notification schedule per user
ALTER TABLE user_profile ADD COLUMN notification_schedule TEXT;
`;

export const SCHEMA_V8 = `
-- TASK 4.3: analytics event log (offline-first, fire-and-forget)
CREATE TABLE IF NOT EXISTS app_events (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  props TEXT,
  created_at TEXT NOT NULL,
  flushed INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_app_events_name ON app_events(name);
CREATE INDEX IF NOT EXISTS idx_app_events_flushed ON app_events(flushed, created_at);
`;

export const SCHEMA_V6 = `
-- TASK 3.3: equipment profiles per place
ALTER TABLE user_profile ADD COLUMN equipment_profile_home TEXT NOT NULL DEFAULT '[]';
ALTER TABLE user_profile ADD COLUMN equipment_profile_gym TEXT NOT NULL DEFAULT '[]';
`;

export const SCHEMA_V5 = `
-- TASK 2.4: session recovery fields
ALTER TABLE session ADD COLUMN abandoned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE session ADD COLUMN updated_at TEXT;
CREATE INDEX IF NOT EXISTS idx_session_recovery ON session(completed, abandoned, date);
`;

export const SCHEMA_V4 = `
-- TASK 2.3: progression targets per exercise
CREATE TABLE IF NOT EXISTS exercise_targets (
  id TEXT PRIMARY KEY NOT NULL,
  exercise_id TEXT NOT NULL,
  reps_target INTEGER,
  weight_target REAL,
  updated_at TEXT NOT NULL,
  source_session_id TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_exercise_targets_ex ON exercise_targets(exercise_id);
`;

export const SCHEMA_V3 = `
-- TASK 2.1: override (replace) an exercise inside a session
CREATE TABLE IF NOT EXISTS session_exercise_override (
  id TEXT PRIMARY KEY NOT NULL,
  session_id TEXT NOT NULL,
  original_exercise_id TEXT NOT NULL,
  new_exercise_id TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_seo_session ON session_exercise_override(session_id);
`;

export const SCHEMA_V2 = `
-- content version tracking (does NOT store user data)
CREATE TABLE IF NOT EXISTS content_meta (
  id TEXT PRIMARY KEY NOT NULL,
  content_version INTEGER NOT NULL DEFAULT 0,
  seeded_at TEXT NOT NULL
);
`;

export const SCHEMA_V1 = `
-- user_profile
CREATE TABLE IF NOT EXISTS user_profile (
  id TEXT PRIMARY KEY NOT NULL,
  goal TEXT NOT NULL,
  default_place TEXT NOT NULL,
  days_per_week INTEGER NOT NULL,
  fasting_mode INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

-- exercise catalogue
CREATE TABLE IF NOT EXISTS exercise (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  pattern TEXT NOT NULL,
  muscle_group TEXT NOT NULL,
  equipment_tags TEXT NOT NULL DEFAULT '[]',
  contraindication_tags TEXT NOT NULL DEFAULT '[]',
  level TEXT NOT NULL DEFAULT 'beginner'
);
CREATE INDEX IF NOT EXISTS idx_exercise_pattern ON exercise(pattern);
CREATE INDEX IF NOT EXISTS idx_exercise_muscle ON exercise(muscle_group);

-- workout templates
CREATE TABLE IF NOT EXISTS workout_template (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  goal_tag TEXT NOT NULL,
  place_tag TEXT NOT NULL,
  duration_tag INTEGER NOT NULL,
  energy_tag TEXT NOT NULL DEFAULT 'any',
  level_tag TEXT NOT NULL DEFAULT 'any'
);
CREATE INDEX IF NOT EXISTS idx_wt_place_dur ON workout_template(place_tag, duration_tag);
CREATE INDEX IF NOT EXISTS idx_wt_goal ON workout_template(goal_tag);

-- template items (exercises inside a template)
CREATE TABLE IF NOT EXISTS workout_template_items (
  id TEXT PRIMARY KEY NOT NULL,
  template_id TEXT NOT NULL REFERENCES workout_template(id),
  exercise_id TEXT NOT NULL REFERENCES exercise(id),
  order_index INTEGER NOT NULL,
  sets_plan INTEGER NOT NULL,
  reps_min INTEGER NOT NULL,
  reps_max INTEGER NOT NULL,
  rest_sec INTEGER NOT NULL,
  is_primary INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_wti_template ON workout_template_items(template_id);
CREATE INDEX IF NOT EXISTS idx_wti_template_order ON workout_template_items(template_id, order_index);

-- workout sessions
CREATE TABLE IF NOT EXISTS session (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  template_id TEXT REFERENCES workout_template(id),
  duration_min INTEGER,
  place TEXT NOT NULL,
  energy TEXT NOT NULL,
  pain_flags TEXT NOT NULL DEFAULT '[]',
  completed INTEGER NOT NULL DEFAULT 0,
  is_minimum INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_session_date ON session(date);
CREATE INDEX IF NOT EXISTS idx_session_template ON session(template_id);

-- individual set logs
CREATE TABLE IF NOT EXISTS set_log (
  id TEXT PRIMARY KEY NOT NULL,
  session_id TEXT NOT NULL REFERENCES session(id),
  exercise_id TEXT NOT NULL REFERENCES exercise(id),
  set_index INTEGER NOT NULL,
  action TEXT NOT NULL,
  reps INTEGER,
  weight REAL,
  rpe REAL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_setlog_session ON set_log(session_id);
CREATE INDEX IF NOT EXISTS idx_setlog_exercise ON set_log(exercise_id);

-- streak tracking
CREATE TABLE IF NOT EXISTS streak (
  id TEXT PRIMARY KEY NOT NULL,
  current INTEGER NOT NULL DEFAULT 0,
  shields_left INTEGER NOT NULL DEFAULT 2,
  week_anchor TEXT,
  last_completed_date TEXT
);
`;
