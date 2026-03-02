import { EXERCISES } from '@/src/content/exercises';
import { CONTENT_VERSION, TEMPLATES, TEMPLATE_ITEMS } from '@/src/content/templates';
import { AppError } from '@/src/core/errors';
import { logDbError, logger } from '@/src/core/logger';
import { getDb, queryFirst } from './client';

/** Seed only if exercise table is completely empty (legacy compat — v1 installs) */
export async function seedIfEmpty(): Promise<void> {
  const row = await queryFirst<{ cnt: number }>('SELECT COUNT(*) as cnt FROM exercise');
  if (row && row.cnt > 0) {
    logger.debug('seed', 'seedIfEmpty: skipped — data exists');
    return;
  }
  await _applyContentSeed(CONTENT_VERSION);
}

/** Seed from content pack if content_version is outdated.
 *  Safe to call on every bootstrap — user data is never touched. */
export async function seedIfNeeded(): Promise<void> {
  try {
    const meta = await queryFirst<{ content_version: number }>(
      `SELECT content_version FROM content_meta WHERE id = 'local'`,
    );
    const currentVersion = meta?.content_version ?? 0;

    if (currentVersion >= CONTENT_VERSION) {
      logger.debug('seed', `Content up-to-date (v${currentVersion})`);
      return;
    }

    logger.info('seed', `Upgrading content v${currentVersion} → v${CONTENT_VERSION}…`);
    await _applyContentSeed(CONTENT_VERSION);
  } catch (e) {
    logDbError(e, 'seedIfNeeded');
    throw new AppError('SEED_FAILED', `Seed failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

async function _applyContentSeed(targetVersion: number): Promise<void> {
  const db = await getDb();

  await db.withTransactionAsync(async () => {
    // Upsert exercises
    for (const ex of EXERCISES) {
      await db.runAsync(
        `INSERT OR REPLACE INTO exercise (id, name, pattern, muscle_group, equipment_tags, contraindication_tags, level)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          ex.id,
          ex.name,
          ex.pattern,
          ex.muscle_group,
          JSON.stringify(ex.equipment_tags),
          JSON.stringify(ex.contraindication_tags),
          ex.level,
        ],
      );
    }

    // Upsert templates
    for (const tpl of TEMPLATES) {
      await db.runAsync(
        `INSERT OR REPLACE INTO workout_template (id, title, goal_tag, place_tag, duration_tag, energy_tag, level_tag)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [tpl.id, tpl.title, tpl.goal_tag, tpl.place_tag, tpl.duration_tag, tpl.energy_tag, tpl.level_tag],
      );
    }

    // Upsert template items
    for (const ti of TEMPLATE_ITEMS) {
      await db.runAsync(
        `INSERT OR REPLACE INTO workout_template_items (id, template_id, exercise_id, order_index, sets_plan, reps_min, reps_max, rest_sec, is_primary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [ti.id, ti.template_id, ti.exercise_id, ti.order_index, ti.sets_plan, ti.reps_min, ti.reps_max, ti.rest_sec, ti.is_primary],
      );
    }

    // Init streak row
    await db.runAsync(
      `INSERT OR IGNORE INTO streak (id, current, shields_left) VALUES ('local', 0, 2)`,
    );

    // Update content_meta — only content tables, never user data
    await db.runAsync(
      `INSERT OR REPLACE INTO content_meta (id, content_version, seeded_at)
       VALUES ('local', ?, ?)`,
      [targetVersion, new Date().toISOString()],
    );
  });

  logger.info('seed', `Content seeded to v${targetVersion} ✓`);
}
