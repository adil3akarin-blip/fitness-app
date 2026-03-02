// Unified error codes and AppError type

export type ErrorCode =
  | 'DB_NOT_READY'
  | 'MIGRATION_FAILED'
  | 'SEED_FAILED'
  | 'NOT_FOUND'
  | 'EMPTY_DB'
  | 'CONTENT_INVALID'
  | 'CONTENT_VERSION_MISMATCH'
  | 'VALIDATION_ERROR'
  | 'UNKNOWN';

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly meta?: Record<string, unknown>;

  constructor(code: ErrorCode, message: string, meta?: Record<string, unknown>) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.meta = meta;
  }
}

export function isAppError(e: unknown): e is AppError {
  return e instanceof AppError;
}

export function toAppError(e: unknown, fallbackCode: ErrorCode = 'UNKNOWN'): AppError {
  if (isAppError(e)) return e;
  const msg = e instanceof Error ? e.message : String(e);
  return new AppError(fallbackCode, msg);
}
