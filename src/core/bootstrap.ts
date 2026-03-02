import { applyMigrations } from '@/src/db/migrations';
import { seedIfNeeded } from '@/src/db/seed';
import { logger, logDbError } from './logger';
import { AppError } from './errors';

// ─── Single-flight bootstrap ──────────────────────────────────────────────────

type BootstrapStatus = 'idle' | 'pending' | 'ready' | 'error';

let _status: BootstrapStatus = 'idle';
let _promise: Promise<void> | null = null;
let _error: AppError | null = null;

/** Call once at app start. Safe to call multiple times — returns same promise. */
export async function bootstrapApp(): Promise<void> {
  if (_status === 'ready') return;
  if (_status === 'pending' && _promise) return _promise;

  _status = 'pending';
  _promise = _run();
  return _promise;
}

async function _run(): Promise<void> {
  try {
    logger.info('Bootstrap', 'Starting…');

    logger.info('Bootstrap', 'Running migrations…');
    await applyMigrations();

    logger.info('Bootstrap', 'Seeding content if needed…');
    await seedIfNeeded();

    _status = 'ready';
    logger.info('Bootstrap', 'Ready ✓');
  } catch (e) {
    _status = 'error';
    logDbError(e, 'bootstrapApp');
    const msg = e instanceof Error ? e.message : String(e);
    _error = new AppError('MIGRATION_FAILED', `Bootstrap failed: ${msg}`);
    throw _error;
  }
}

export function isAppReady(): boolean {
  return _status === 'ready';
}

export function getBootstrapError(): AppError | null {
  return _error;
}

/** Reset — only for tests */
export function _resetBootstrap(): void {
  _status = 'idle';
  _promise = null;
  _error = null;
}
