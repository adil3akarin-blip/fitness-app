import { getDb } from './client';
import { SCHEMA_V1 } from './schema';

export type Migration = {
  version: number;
  up: string; // SQL to execute
};

// Each migration bumps user_version by 1
const migrations: Migration[] = [
  { version: 1, up: SCHEMA_V1 },
  // Future migrations go here: { version: 2, up: '...' }
];

/** Read current schema version */
async function getSchemaVersion(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version',
  );
  return row?.user_version ?? 0;
}

/** Set schema version */
async function setSchemaVersion(version: number): Promise<void> {
  const db = await getDb();
  // PRAGMA can't use parameterised queries
  await db.execAsync(`PRAGMA user_version = ${version}`);
}

/** Apply all pending migrations inside transactions */
export async function applyMigrations(): Promise<void> {
  const current = await getSchemaVersion();
  const pending = migrations.filter((m) => m.version > current);

  if (pending.length === 0) return;

  const db = await getDb();

  for (const migration of pending) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migration.up);
    });
    // Set version after successful migration
    await setSchemaVersion(migration.version);
    console.log(`[db] migration v${migration.version} applied`);
  }

  console.log(`[db] schema up-to-date (v${pending[pending.length - 1].version})`);
}
