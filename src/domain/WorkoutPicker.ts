import { logger, time } from '@/src/core/logger';
import type { Fail, Result } from '@/src/core/result';
import { fail, failFrom, ok } from '@/src/core/result';
import type { TemplateItemRow, TemplateRow } from '@/src/db/repos/templateRepo';
import { findTemplates, getTemplateItems } from '@/src/db/repos/templateRepo';
import type { PickerParams, WorkoutPreview } from './types';

// Re-export types consumed by stores/UI
export type { PickerParams, WorkoutPreview } from './types';

const PAIN_TO_TAG: Record<string, string> = {
  back: 'back_sensitive',
  knees: 'knee_sensitive',
  shoulders: 'shoulder_sensitive',
};

const DURATION_FALLBACKS: Record<10 | 20 | 40, Array<10 | 20 | 40>> = {
  10: [10, 20, 40],
  20: [20, 10, 40],
  40: [40, 20, 10],
};

/**
 * Deterministic picker with full fallback chain:
 *   1. exact: place + duration + energy + (goal if provided)
 *   2. any energy: place + duration
 *   3. any goal: place + duration + energy (ignore goal)
 *   4. nearest duration: iterate duration fallbacks
 *   5. EMPTY_DB if no templates exist at all
 */
export async function pickWorkout(params: PickerParams): Promise<Result<WorkoutPreview>> {
  return time('pickWorkout', async () => {
    try {
      const template = await _findWithFallback(params);
      if (!template) {
        return fail('EMPTY_DB', 'No templates found for given parameters') as Fail;
      }
      return ok(await buildPreview(template, params.painFlags));
    } catch (e) {
      logger.error('WorkoutPicker', 'pickWorkout failed', e);
      return failFrom(e);
    }
  });
}

async function _findWithFallback(params: PickerParams): Promise<TemplateRow | null> {
  const { place, duration, energy, goal, skipTemplateId } = params;

  // Step 1: exact match (place + duration + energy)
  const exact = await findTemplates(place, duration, energy);
  const exactFiltered = _goalFilter(exact, goal);
  const picked = selectTemplate(exactFiltered, skipTemplateId);
  if (picked) return picked;

  // Step 2: any energy (place + duration, ignore energy)
  const anyEnergy = await findTemplates(place, duration);
  const anyEnergyFiltered = _goalFilter(anyEnergy, goal);
  const picked2 = selectTemplate(anyEnergyFiltered, skipTemplateId);
  if (picked2) return picked2;

  // Step 3: ignore goal constraint
  const noGoal = selectTemplate(anyEnergy, skipTemplateId);
  if (noGoal) return noGoal;

  // Step 4: nearest duration fallbacks
  const durations = DURATION_FALLBACKS[duration];
  for (const d of durations) {
    if (d === duration) continue;
    const fallback = await findTemplates(place, d);
    const fb = selectTemplate(fallback, skipTemplateId);
    if (fb) return fb;
  }

  // Step 5: nothing found
  return null;
}

function _goalFilter(templates: TemplateRow[], goal?: string): TemplateRow[] {
  if (!goal) return templates;
  const matching = templates.filter((t) => t.goal_tag === goal || t.goal_tag === 'any');
  return matching.length > 0 ? matching : templates;
}

function selectTemplate(templates: TemplateRow[], skipId?: string): TemplateRow | null {
  if (templates.length === 0) return null;
  if (skipId) {
    const filtered = templates.filter((t) => t.id !== skipId);
    if (filtered.length > 0) return filtered[0];
  }
  return templates[0];
}

async function buildPreview(template: TemplateRow, painFlags: string[]): Promise<WorkoutPreview> {
  const items = await getTemplateItems(template.id);
  const filtered = filterByPain(items, painFlags);

  const muscles = new Set<string>();
  let totalWorkSec = 0;
  let totalRestSec = 0;

  const exercises = filtered.map((item) => {
    muscles.add(item.muscle_group);
    totalWorkSec += item.sets_plan * 40;
    totalRestSec += item.sets_plan * item.rest_sec;
    return {
      name: item.exercise_name,
      setsPlan: item.sets_plan,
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
  const tags = painFlags.map((f) => PAIN_TO_TAG[f]).filter(Boolean);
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
