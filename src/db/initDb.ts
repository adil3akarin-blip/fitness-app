import { applyMigrations } from './migrations';
import { seedIfEmpty } from './seed';

/** Main entry: open db → run migrations → seed if empty */
export async function initDb(): Promise<void> {
  console.log('[db] initializing…');
  await applyMigrations();
  await seedIfEmpty();
  console.log('[db] ready');
}
