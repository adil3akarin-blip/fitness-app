import { AppError, ErrorCode, toAppError } from './errors';

// ─── Result<T> ────────────────────────────────────────────────────────────────

export type Ok<T> = { ok: true; value: T };
export type Fail = { ok: false; error: AppError };
export type Result<T> = Ok<T> | Fail;

export function ok<T>(value: T): Ok<T> {
  return { ok: true, value };
}

export function fail(code: ErrorCode, message: string, meta?: Record<string, unknown>): Fail {
  return { ok: false, error: new AppError(code, message, meta) };
}

export function failFrom(e: unknown, fallbackCode: ErrorCode = 'UNKNOWN'): Fail {
  return { ok: false, error: toAppError(e, fallbackCode) };
}

/** Unwrap or throw */
export function unwrap<T>(result: Result<T>): T {
  if (result.ok) return result.value;
  throw result.error;
}

/** Run async fn, wrap in Result */
export async function tryAsync<T>(
  fn: () => Promise<T>,
  fallbackCode: ErrorCode = 'UNKNOWN',
): Promise<Result<T>> {
  try {
    return ok(await fn());
  } catch (e) {
    return failFrom(e, fallbackCode);
  }
}
