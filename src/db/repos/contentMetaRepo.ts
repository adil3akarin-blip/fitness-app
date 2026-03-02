import { queryFirst, run } from '../client';
import type { ContentMeta } from '@/src/domain/types';

/** Get current content version metadata */
export async function getContentMeta(): Promise<ContentMeta | null> {
  return queryFirst<ContentMeta>(`SELECT * FROM content_meta WHERE id = 'local'`);
}

/** Get current content version number (0 if not seeded yet) */
export async function getContentVersion(): Promise<number> {
  const meta = await getContentMeta();
  return meta?.content_version ?? 0;
}
