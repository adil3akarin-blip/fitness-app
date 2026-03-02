import { logger } from '@/src/core/logger';
import { query, run } from '@/src/db/client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type EventName =
  | 'onboarding_completed'
  | 'workout_started'
  | 'set_logged'
  | 'exercise_replaced'
  | 'workout_completed'
  | 'streak_shield_used'
  | 'weekly_review_opened'
  | 'minimum_mode_toggled'
  | 'fasting_mode_toggled'
  | 'equipment_updated'
  | 'session_abandoned';

export type AppEvent = {
  id: string;
  name: EventName;
  props: Record<string, unknown> | null;
  created_at: string;
  flushed: number;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function generateEventId(): string {
  return 'evt_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

// ─── Core API ─────────────────────────────────────────────────────────────────

/**
 * Fire-and-forget event tracking. Never throws.
 * Writes to app_events SQLite table for offline-first analytics.
 */
export async function track(
  name: EventName,
  props?: Record<string, unknown>,
): Promise<void> {
  try {
    const id = generateEventId();
    const now = new Date().toISOString();
    const propsJson = props ? JSON.stringify(props) : null;
    await run(
      `INSERT INTO app_events (id, name, props, created_at, flushed) VALUES (?, ?, ?, ?, 0)`,
      [id, name, propsJson, now],
    );
    logger.debug('analytics', `tracked: ${name}`, props);
  } catch (e) {
    // Fire-and-forget: never surface analytics errors to the user
    logger.warn('analytics', `track failed for "${name}"`, e);
  }
}

/**
 * Get recent events (most recent first). For debug/dev use.
 */
export async function getRecentEvents(limit = 50): Promise<AppEvent[]> {
  try {
    const rows = await query<{
      id: string;
      name: string;
      props: string | null;
      created_at: string;
      flushed: number;
    }>(
      `SELECT id, name, props, created_at, flushed FROM app_events ORDER BY created_at DESC LIMIT ?`,
      [limit],
    );
    return rows.map((r) => ({
      id: r.id,
      name: r.name as EventName,
      props: r.props ? (JSON.parse(r.props) as Record<string, unknown>) : null,
      created_at: r.created_at,
      flushed: r.flushed,
    }));
  } catch (e) {
    logger.warn('analytics', 'getRecentEvents failed', e);
    return [];
  }
}

/**
 * Mark all unflushed events as flushed.
 * No-op in MVP — ready for future remote flush integration.
 */
export async function flushEvents(): Promise<void> {
  try {
    await run(
      `UPDATE app_events SET flushed = 1 WHERE flushed = 0`,
      [],
    );
  } catch (e) {
    logger.warn('analytics', 'flushEvents failed', e);
  }
}
