import { findTemplates, getTemplateItems, type TemplateRow, type TemplateItemRow } from '@/src/db/repos/templateRepo';

export type WorkoutPreview = {
  templateId: string;
  title: string;
  itemsCount: number;
  exercises: { name: string; setsPlam: number; repsRange: string; isPrimary: boolean }[];
  workMin: number;
  restMin: number;
  focusMuscles: string[];
};

export type PickerParams = {
  place: 'home' | 'gym';
  duration: 10 | 20 | 40;
  energy: 'low' | 'med' | 'high';
  painFlags: string[];
  skipTemplateId?: string; // for "Другой вариант"
};

/** Deterministic picker: filter by place+duration+energy, exclude pain flags, return first match */
export async function pickWorkout(params: PickerParams): Promise<WorkoutPreview | null> {
  const templates = await findTemplates(params.place, params.duration, params.energy);

  if (templates.length === 0) {
    // Fallback: try without energy filter
    const fallback = await findTemplates(params.place, params.duration);
    if (fallback.length === 0) return null;
    return buildPreview(selectTemplate(fallback, params.skipTemplateId), params.painFlags);
  }

  return buildPreview(selectTemplate(templates, params.skipTemplateId), params.painFlags);
}

function selectTemplate(templates: TemplateRow[], skipId?: string): TemplateRow {
  if (skipId) {
    const filtered = templates.filter((t) => t.id !== skipId);
    if (filtered.length > 0) return filtered[0];
  }
  return templates[0];
}

async function buildPreview(template: TemplateRow, painFlags: string[]): Promise<WorkoutPreview> {
  const items = await getTemplateItems(template.id);

  // TODO: filter out exercises with contraindication_tags matching painFlags
  const filtered = filterByPain(items, painFlags);

  const muscles = new Set<string>();
  let totalWorkSec = 0;
  let totalRestSec = 0;

  const exercises = filtered.map((item) => {
    muscles.add(item.muscle_group);
    const setTimeSec = 40; // rough estimate per set
    totalWorkSec += item.sets_plan * setTimeSec;
    totalRestSec += item.sets_plan * item.rest_sec;
    return {
      name: item.exercise_name,
      setsPlam: item.sets_plan,
      repsRange: `${item.reps_min}–${item.reps_max}`,
      isPrimary: item.is_primary === 1,
    };
  });

  return {
    templateId: template.id,
    title: template.title,
    itemsCount: filtered.length,
    exercises,
    workMin: Math.round(totalWorkSec / 60),
    restMin: Math.round(totalRestSec / 60),
    focusMuscles: Array.from(muscles),
  };
}

function filterByPain(items: TemplateItemRow[], painFlags: string[]): TemplateItemRow[] {
  if (painFlags.length === 0) return items;

  const painToTag: Record<string, string> = {
    back: 'back_sensitive',
    knees: 'knee_sensitive',
    shoulders: 'shoulder_sensitive',
  };

  const tags = painFlags.map((f) => painToTag[f]).filter(Boolean);
  if (tags.length === 0) return items;

  return items.filter((item) => {
    try {
      const contra: string[] = JSON.parse(item.contraindication_tags);
      return !contra.some((c) => tags.includes(c));
    } catch {
      return true;
    }
  });
}
