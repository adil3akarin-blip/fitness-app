import type { SQLiteBindValue } from 'expo-sqlite';
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'fitness.db';

let _db: SQLite.SQLiteDatabase | null = null;

/** Open (or return cached) database connection */
export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!_db) {
    _db = await SQLite.openDatabaseAsync(DB_NAME);
    // WAL mode for better concurrent reads
    await _db.execAsync('PRAGMA journal_mode = WAL;');
  }
  return _db;
}

/** Execute raw SQL (no return) */
export async function execSql(sql: string): Promise<void> {
  const db = await getDb();
  await db.execAsync(sql);
}

/** Run a single statement with params, return rows */
export async function query<T = Record<string, unknown>>(
  sql: string,
  params: SQLiteBindValue[] = [],
): Promise<T[]> {
  const db = await getDb();
  return db.getAllAsync<T>(sql, params);
}

/** Run a single statement with params, return first row or null */
export async function queryFirst<T = Record<string, unknown>>(
  sql: string,
  params: SQLiteBindValue[] = [],
): Promise<T | null> {
  const db = await getDb();
  return db.getFirstAsync<T>(sql, params);
}

/** Run a single statement with params (INSERT/UPDATE/DELETE) */
export async function run(
  sql: string,
  params: SQLiteBindValue[] = [],
): Promise<SQLite.SQLiteRunResult> {
  const db = await getDb();
  return db.runAsync(sql, params);
}

/** Execute multiple statements inside a transaction */
export async function withTransaction(
  fn: (db: SQLite.SQLiteDatabase) => Promise<void>,
): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await fn(db);
  });
}
