import { useCallback, useEffect, useState } from 'react';
import { getRecentEvents, type AppEvent } from './analytics';

/**
 * Dev-only hook: returns recent analytics events for debugging.
 * Only active in __DEV__ mode.
 */
export function useAnalyticsDebug() {
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!__DEV__) return;
    setLoading(true);
    try {
      const recent = await getRecentEvents(30);
      setEvents(recent);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { events, loading, refresh };
}
