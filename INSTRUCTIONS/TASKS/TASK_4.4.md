## TASK 4.4 — useHistoryStore + Exercise History View

### Зачем
Архитектура упоминает `useHistoryStore` как отдельный стор для истории/прогресса. Сейчас Progress экран показывает только текущую неделю. Пользователь не может увидеть историю упражнений, динамику нагрузки или прошлые тренировки. Это "Weekly Review" расширение — "что выросло" с конкретными числами.

### Зависимости
- TASK 2.3 (ProgressionEngine, exercise_targets) ✅
- TASK 3.1 (WeeklyReviewBuilder, progress.tsx) ✅
- `src/db/repos/sessionRepo.ts` (getSessionsInRange) ✅
- `src/db/repos/setLogRepo.ts` ✅
- `src/db/repos/progressionRepo.ts` (getRecentTargets) ✅

---

### Что делаем

#### A) `src/stores/useHistoryStore.ts`
```ts
type ExerciseHistoryEntry = {
  exerciseId: string;
  exerciseName: string;
  sessions: {
    date: string;
    setsLogged: number;
    avgReps: number;
    modTags: string[]; // 'easier'|'harder'|'done'
  }[];
  trend: 'up' | 'down' | 'stable'; // based on last 3 sessions
  currentTarget: number | null; // from exercise_targets
};

type HistoryState = {
  recentSessions: SessionRow[];    // last 10
  exerciseHistory: ExerciseHistoryEntry[];
  isLoading: boolean;
  loadHistory: () => Promise<void>;
  loadExerciseHistory: (exerciseId: string) => Promise<ExerciseHistoryEntry | null>;
};
```

- `loadHistory()`: lazy-loads from SQLite, cached in store
- `loadExerciseHistory()`: deep-load for a single exercise (for drill-down)

#### B) `src/db/repos/historyRepo.ts`
```ts
export async function getRecentSessions(limit: number): Promise<SessionRow[]>
export async function getExerciseHistory(exerciseId: string, sinceDate: string): Promise<...>
export async function getSessionWithLogs(sessionId: string): Promise<SessionWithLogs>
```

#### C) Progress экран — расширение (`app/(tabs)/progress.tsx`)

Добавить вкладки или секции:
```
[Неделя] [История упр.]
```
- "История упр." → список упражнений с трендом (↑↓→) и последним значением
- Нажатие на упражнение → mini drill-down sheet (последние 5 сессий, график-строка из точек)
- Без новых библиотек: "graph" из простых View boxes (bar chart primitive)

#### D) `src/ui/MiniBarChart.tsx`
Простой компонент без внешних зависимостей:
```
│ ▄ ▅ ▃ ▆ █  ← bars из View с height prop
│ сессии →
```
- Принимает `values: number[]`, `maxValue?: number`
- Bars: View с `backgroundColor = colors.accent`, высота пропорциональная
- Анимация: stagger FadeInUp для bars при mount

---

### Выход (файлы)
- `src/stores/useHistoryStore.ts`
- `src/db/repos/historyRepo.ts`
- `src/ui/MiniBarChart.tsx`
- `app/(tabs)/progress.tsx` — добавить вкладку/секцию "История упражнений"

---

### DoD
- `loadHistory()` возвращает последние 10 сессий из SQLite
- `loadExerciseHistory()` возвращает тренд и историю по упражнению
- Progress экран показывает список упражнений с трендом
- MiniBarChart рендерит без крашей при 0–10 точках
- 0 TS errors, тесты зелёные

---

### Manual Test Checklist
1. Сделать 2–3 тренировки → History показывает их
2. Открыть конкретное упражнение → mini bars с сессиями
3. После "+1 reps" (ProgressionEngine) → trend показывает ↑
4. Новый пользователь (пустая БД) → пустое состояние без краша
5. Быстрый scroll истории — 60fps без jank
