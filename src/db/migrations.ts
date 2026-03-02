import { AppError } from '@/src/core/errors';
import { logger } from '@/src/core/logger';
import { getDb } from './client';
import { SCHEMA_V1, SCHEMA_V2, SCHEMA_V3, SCHEMA_V4, SCHEMA_V5, SCHEMA_V6, SCHEMA_V7, SCHEMA_V8 } from './schema';

export type Migration = {
  version: number;
  up: string;
};

const migrations: Migration[] = [
  { version: 1, up: SCHEMA_V1 },
  { version: 2, up: SCHEMA_V2 },
  { version: 3, up: SCHEMA_V3 },
  { version: 4, up: SCHEMA_V4 },
  { version: 5, up: SCHEMA_V5 },
  { version: 6, up: SCHEMA_V6 },
  { version: 7, up: SCHEMA_V7 },
  { version: 8, up: SCHEMA_V8 },
];

async function getSchemaVersion(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  return row?.user_version ?? 0;
}

async function setSchemaVersion(version: number): Promise<void> {
  const db = await getDb();
  await db.execAsync(`PRAGMA user_version = ${version}`);
}

/** Apply all pending migrations in order, each in its own transaction */
export async function applyMigrations(): Promise<void> {
  let current: number;
  try {
    current = await getSchemaVersion();
  } catch (e) {
    throw new AppError('MIGRATION_FAILED', `Failed to read schema version: ${e instanceof Error ? e.message : String(e)}`);
  }

  const pending = migrations.filter((m) => m.version > current);
  if (pending.length === 0) {
    logger.debug('migrations', `Schema up-to-date (v${current})`);
    return;
  }

  const db = await getDb();
  for (const migration of pending) {
    try {
      await db.withTransactionAsync(async () => {
        await db.execAsync(migration.up);
      });
      await setSchemaVersion(migration.version);
      logger.info('migrations', `v${migration.version} applied`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      logger.error('migrations', `v${migration.version} FAILED: ${msg}`);
      throw new AppError('MIGRATION_FAILED', `Migration v${migration.version} failed: ${msg}`, { version: migration.version });
    }
  }

  logger.info('migrations', `Schema up-to-date (v${pending[pending.length - 1].version})`);
}
