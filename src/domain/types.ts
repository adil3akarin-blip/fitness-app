// Unified domain types — single source of truth for all layers

// ─── Profile ─────────────────────────────────────────────────────────────────

export type Goal = 'strength' | 'hypertrophy' | 'tone';
export type Place = 'home' | 'gym' | 'both';
export type Energy = 'low' | 'med' | 'high';
export type Duration = 10 | 20 | 40;

export type Profile = {
  id: string;
  goal: Goal;
  default_place: Place;
  days_per_week: number;
  fasting_mode: 0 | 1;
  created_at: string;
};

// ─── Exercise ─────────────────────────────────────────────────────────────────

export type ExercisePattern = 'push' | 'pull' | 'squat' | 'hinge' | 'core' | 'carry';
export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'legs' | 'core' | 'full';
export type ExerciseLevel = 'beginner' | 'intermediate' | 'advanced';

export type Exercise = {
  id: string;
  name: string;
  pattern: ExercisePattern;
  muscle_group: MuscleGroup;
  equipment_tags: string[];
  contraindication_tags: string[];
  level: ExerciseLevel;
};

// ─── Template ─────────────────────────────────────────────────────────────────

export type Template = {
  id: string;
  title: string;
  goal_tag: Goal | 'any';
  place_tag: Place;
  duration_tag: Duration;
  energy_tag: Energy | 'any';
  level_tag: ExerciseLevel | 'any';
};

export type TemplateItem = {
  id: string;
  template_id: string;
  exercise_id: string;
  order_index: number;
  sets_plan: number;
  reps_min: number;
  reps_max: number;
  rest_sec: number;
  is_primary: 0 | 1;
};

export type TemplateItemWithExercise = TemplateItem & {
  exercise_name: string;
  pattern: ExercisePattern;
  muscle_group: MuscleGroup;
  equipment_tags: string;
  contraindication_tags: string;
};

export type TemplateWithItems = {
  template: Template;
  items: TemplateItemWithExercise[];
};

// ─── Session ─────────────────────────────────────────────────────────────────

export type Session = {
  id: string;
  date: string;
  template_id: string;
  duration_min: number | null;
  place: Place;
  energy: Energy;
  pain_flags: string[];
  completed: 0 | 1;
  is_minimum: 0 | 1;
  created_at: string;
};

export type CreateSessionParams = {
  templateId: string;
  place: Place;
  energy: Energy;
  painFlags: string[];
};

// ─── Set Log ─────────────────────────────────────────────────────────────────

export type SetAction = 'done' | 'easier' | 'harder';

export type SetLog = {
  id: string;
  session_id: string;
  exercise_id: string;
  set_index: number;
  action: SetAction;
  reps: number | null;
  weight: number | null;
  rpe: number | null;
  created_at: string;
};

export type InsertSetLogParams = {
  sessionId: string;
  exerciseId: string;
  setIndex: number;
  action: SetAction;
  reps?: number | null;
  weight?: number | null;
};

// ─── Streak ───────────────────────────────────────────────────────────────────

export type Streak = {
  id: 'local';
  current: number;
  shields_left: number;
  week_anchor: string | null;
  last_completed_date: string | null;
};

// ─── Picker ───────────────────────────────────────────────────────────────────

export type PickerParams = {
  place: 'home' | 'gym';
  duration: Duration;
  energy: Energy;
  painFlags: string[];
  goal?: Goal;
  skipTemplateId?: string;
};

export type WorkoutPreview = {
  templateId: string;
  title: string;
  itemsCount: number;
  exercises: {
    name: string;
    setsPlan: number;
    repsRange: string;
    isPrimary: boolean;
  }[];
  workMin: number;
  restMin: number;
  focusMuscles: string[];
};

// ─── Content Meta ─────────────────────────────────────────────────────────────

export type ContentMeta = {
  id: 'local';
  content_version: number;
  seeded_at: string;
};
