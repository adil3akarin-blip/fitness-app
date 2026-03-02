// Simple leveled logger — dev: console, prod: silent for debug

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const MIN_LEVEL: LogLevel = __DEV__ ? 'debug' : 'info';

function shouldLog(level: LogLevel): boolean {
  return LEVEL_RANK[level] >= LEVEL_RANK[MIN_LEVEL];
}

function fmt(level: LogLevel, tag: string, msg: string): string {
  return `[${level.toUpperCase()}][${tag}] ${msg}`;
}

export const logger = {
  debug(tag: string, msg: string, meta?: unknown): void {
    if (!shouldLog('debug')) return;
    console.debug(fmt('debug', tag, msg), meta !== undefined ? meta : '');
  },

  info(tag: string, msg: string, meta?: unknown): void {
    if (!shouldLog('info')) return;
    console.log(fmt('info', tag, msg), meta !== undefined ? meta : '');
  },

  warn(tag: string, msg: string, meta?: unknown): void {
    if (!shouldLog('warn')) return;
    console.warn(fmt('warn', tag, msg), meta !== undefined ? meta : '');
  },

  error(tag: string, msg: string, meta?: unknown): void {
    if (!shouldLog('error')) return;
    console.error(fmt('error', tag, msg), meta !== undefined ? meta : '');
  },
};

/** Log a DB/domain error with context */
export function logDbError(err: unknown, context: string): void {
  const msg = err instanceof Error ? err.message : String(err);
  logger.error('DB', `${context}: ${msg}`, err);
}

/** Measure async fn duration and log */
export async function time<T>(label: string, fn: () => Promise<T>): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    logger.debug('PERF', `${label} took ${Date.now() - start}ms`);
    return result;
  } catch (e) {
    logger.error('PERF', `${label} FAILED after ${Date.now() - start}ms`);
    throw e;
  }
}
