import type { Result } from '@/src/core/result';
import { ok, fail } from '@/src/core/result';
import { AppError } from '@/src/core/errors';
import { EXERCISES } from './exercises';
import { TEMPLATES, TEMPLATE_ITEMS } from './templates';

const KNOWN_EQUIPMENT_TAGS = new Set(['bodyweight', 'dumbbell', 'barbell', 'kettlebell', 'cable', 'machine', 'bench', 'pullup_bar']);
const KNOWN_CONTRA_TAGS = new Set(['back_sensitive', 'knee_sensitive', 'shoulder_sensitive', 'neck_sensitive', 'wrist_sensitive']);

export type ContentError = {
  code: string;
  message: string;
  context?: string;
};

/** Validate entire content pack. Returns list of errors (empty = valid). */
export function validateContent(): ContentError[] {
  const errors: ContentError[] = [];

  // ── Exercise validation ────────────────────────────────────────────────────
  const exerciseIds = new Set<string>();
  for (const ex of EXERCISES) {
    if (exerciseIds.has(ex.id)) {
      errors.push({ code: 'DUPLICATE_ID', message: `Duplicate exercise id: ${ex.id}` });
    }
    exerciseIds.add(ex.id);

    for (const tag of ex.equipment_tags) {
      if (!KNOWN_EQUIPMENT_TAGS.has(tag)) {
        errors.push({ code: 'UNKNOWN_EQUIPMENT_TAG', message: `Unknown equipment tag: "${tag}"`, context: ex.id });
      }
    }
    for (const tag of ex.contraindication_tags) {
      if (!KNOWN_CONTRA_TAGS.has(tag)) {
        errors.push({ code: 'UNKNOWN_CONTRA_TAG', message: `Unknown contraindication tag: "${tag}"`, context: ex.id });
      }
    }
  }

  // ── Template validation ────────────────────────────────────────────────────
  const templateIds = new Set<string>();
  for (const tpl of TEMPLATES) {
    if (templateIds.has(tpl.id)) {
      errors.push({ code: 'DUPLICATE_ID', message: `Duplicate template id: ${tpl.id}` });
    }
    templateIds.add(tpl.id);
  }

  // ── Template item validation ───────────────────────────────────────────────
  const itemIds = new Set<string>();
  for (const item of TEMPLATE_ITEMS) {
    if (itemIds.has(item.id)) {
      errors.push({ code: 'DUPLICATE_ID', message: `Duplicate template_item id: ${item.id}` });
    }
    itemIds.add(item.id);

    if (!exerciseIds.has(item.exercise_id)) {
      errors.push({ code: 'MISSING_EXERCISE_REF', message: `template_item ${item.id} references unknown exercise: ${item.exercise_id}` });
    }
    if (!templateIds.has(item.template_id)) {
      errors.push({ code: 'MISSING_TEMPLATE_REF', message: `template_item ${item.id} references unknown template: ${item.template_id}` });
    }
    if (item.reps_min > item.reps_max) {
      errors.push({ code: 'INVALID_REPS', message: `${item.id}: reps_min (${item.reps_min}) > reps_max (${item.reps_max})` });
    }
    if (item.sets_plan <= 0) {
      errors.push({ code: 'INVALID_SETS', message: `${item.id}: sets_plan must be > 0` });
    }
    if (item.rest_sec < 0 || item.rest_sec > 600) {
      errors.push({ code: 'INVALID_REST', message: `${item.id}: rest_sec (${item.rest_sec}) out of range 0–600` });
    }
  }

  // ── Every template has at least 1 item ────────────────────────────────────
  for (const tpl of TEMPLATES) {
    const hasItems = TEMPLATE_ITEMS.some((ti) => ti.template_id === tpl.id);
    if (!hasItems) {
      errors.push({ code: 'EMPTY_TEMPLATE', message: `Template ${tpl.id} has no items` });
    }
  }

  return errors;
}

/** Returns ok or fail with CONTENT_INVALID */
export function assertContentValid(): Result<void> {
  const errors = validateContent();
  if (errors.length === 0) return ok(undefined);
  return fail('CONTENT_INVALID', `Content validation failed with ${errors.length} error(s)`, {
    errors,
  });
}
