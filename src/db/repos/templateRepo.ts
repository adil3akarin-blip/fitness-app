import { query, queryFirst } from '../client';

export type TemplateRow = {
  id: string;
  title: string;
  goal_tag: string;
  place_tag: string;
  duration_tag: number;
  energy_tag: string;
  level_tag: string;
};

export type TemplateItemRow = {
  id: string;
  template_id: string;
  exercise_id: string;
  order_index: number;
  sets_plan: number;
  reps_min: number;
  reps_max: number;
  rest_sec: number;
  is_primary: number;
  exercise_name: string;
  pattern: string;
  muscle_group: string;
  equipment_tags: string;
  contraindication_tags: string;
};

/** Find templates matching place + duration (+ optional energy) */
export async function findTemplates(
  place: 'home' | 'gym',
  duration: 10 | 20 | 40,
  energy?: 'low' | 'med' | 'high',
): Promise<TemplateRow[]> {
  // Match place exactly OR 'both'
  if (energy) {
    return query<TemplateRow>(
      `SELECT * FROM workout_template
       WHERE (place_tag = ? OR place_tag = 'both')
         AND duration_tag = ?
         AND (energy_tag = ? OR energy_tag = 'any')
       ORDER BY id`,
      [place, duration, energy],
    );
  }
  return query<TemplateRow>(
    `SELECT * FROM workout_template
     WHERE (place_tag = ? OR place_tag = 'both')
       AND duration_tag = ?
     ORDER BY id`,
    [place, duration],
  );
}

/** Get template by id */
export async function getTemplate(id: string): Promise<TemplateRow | null> {
  return queryFirst<TemplateRow>(
    'SELECT * FROM workout_template WHERE id = ?',
    [id],
  );
}

/** Get template items with exercise details, ordered */
export async function getTemplateItems(templateId: string): Promise<TemplateItemRow[]> {
  return query<TemplateItemRow>(
    `SELECT ti.*, e.name as exercise_name, e.pattern, e.muscle_group,
            e.equipment_tags, e.contraindication_tags
     FROM workout_template_items ti
     JOIN exercise e ON e.id = ti.exercise_id
     WHERE ti.template_id = ?
     ORDER BY ti.order_index ASC`,
    [templateId],
  );
}

/** Get template + items bundle */
export async function getTemplateWithItems(templateId: string) {
  const template = await getTemplate(templateId);
  if (!template) return null;
  const items = await getTemplateItems(templateId);
  return { template, items };
}
