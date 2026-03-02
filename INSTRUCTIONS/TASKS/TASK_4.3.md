## TASK 4.3 — Telemetry / Analytics Event Log (Offline-First)

### Зачем
Архитектура (раздел 10) явно перечисляет аналитические события: `onboarding_completed`, `workout_started`, `set_logged`, `exercise_replaced`, `workout_completed`, `streak_shield_used`, `weekly_review_opened`. Без этого невозможно измерять D1/D7 retention, completion rate и adherence — метрики из раздела Journey Map.

Реализация offline-first: события пишутся в SQLite `app_events` таблицу. Позже можно добавить flush в любой аналитический бэкенд (Posthog, Mixpanel, собственный) без изменения точек вызова.

### Зависимости
- TASK 1.6 (logger, AppError) ✅
- Все Task 1–3 ✅ (точки вызова уже есть в stores/screens)

---

### Что делаем

#### A) Schema v8 — `app_events` таблица
```sql
CREATE TABLE IF NOT EXISTS app_events (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  props TEXT,           -- JSON blob
  created_at TEXT NOT NULL,
  flushed INTEGER NOT NULL DEFAULT 0
);
```

#### B) `src/analytics/analytics.ts`
```ts
export type EventName =
  | 'onboarding_completed'
  | 'workout_started'
  | 'set_logged'
  | 'exercise_replaced'
  | 'workout_completed'
  | 'streak_shield_used'
  | 'weekly_review_opened'
  | 'minimum_mode_toggled'
  | 'fasting_mode_toggled'
  | 'equipment_updated'
  | 'session_abandoned';

export async function track(name: EventName, props?: Record<string, unknown>): Promise<void>
export async function getRecentEvents(limit?: number): Promise<AppEvent[]>
export async function flushEvents(): Promise<void>  // no-op for MVP, ready for future
```

- `track()`: пишет в `app_events` через `run()`, не бросает ошибки (fire-and-forget)
- Генерирует `id` через `crypto.randomUUID()` или `uuid`-функция из `Math.random` (без новых deps)
- `created_at` = ISO timestamp

#### C) Точки вызова (добавить track() без изменения логики)

| Место | Событие | Props |
|---|---|---|
| `app/onboarding/schedule.tsx` | `onboarding_completed` | `{ goal, place, days_per_week }` |
| `useTodayStore.ts` после createSession | `workout_started` | `{ templateId, place, energy, duration }` |
| `useWorkoutSessionStore.ts` в `logSet` | `set_logged` | `{ exerciseId, modTag }` |
| `useWorkoutSessionStore.ts` в `applyReplacement` | `exercise_replaced` | `{ from, to }` |
| `useWorkoutSessionStore.ts` в `finishSession` | `workout_completed` | `{ isMinimum, setsCompleted, durationMin }` |
| `useWorkoutSessionStore.ts` в `toggleMinimumMode` | `minimum_mode_toggled` | `{ value }` |
| `useProfileStore.ts` в `toggleFastingMode` | `fasting_mode_toggled` | `{ value }` |
| `useProfileStore.ts` в `updateEquipment` | `equipment_updated` | `{ place }` |
| `app/(tabs)/progress.tsx` при открытии | `weekly_review_opened` | `{ weekStart }` |
| `streakRepo.ts` в `applyWorkoutCompleted` при shield использовании | `streak_shield_used` | `{ shieldsLeft }` |

#### D) `src/analytics/useAnalyticsDebug.ts` (dev only)
- Хук для отображения последних 20 событий в __DEV__ режиме
- Используется в Settings экране (скрытый раздел в dev)

---

### Выход (файлы)
- `src/db/schema.ts` — SCHEMA_V8
- `src/db/migrations.ts` — v8
- `src/analytics/analytics.ts`
- `src/analytics/useAnalyticsDebug.ts`
- Точечные изменения в stores (track вызовы)

---

### DoD
- Все 10+ событий пишутся в `app_events` при соответствующих действиях
- `track()` никогда не бросает ошибку и не блокирует UI
- События хранятся в SQLite и доступны через `getRecentEvents()`
- В __DEV__ режиме в Settings можно увидеть последние события
- 0 TS errors, все тесты зелёные

---

### Manual Test Checklist
1. Пройти онбординг → `onboarding_completed` в БД
2. Начать тренировку → `workout_started`
3. Нажать ✓ → `set_logged` (несколько раз)
4. Заменить упражнение → `exercise_replaced`
5. Завершить тренировку → `workout_completed` с правильным `isMinimum`
6. Открыть Progress экран → `weekly_review_opened`
7. Dev Settings → увидеть все события в списке
