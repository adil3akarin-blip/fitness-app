# STATE_STORES — Zustand stores & data boundaries (MVP)

Принцип: **SQLite = источник правды**, stores держат только:
- UI selection / ephemeral state
- current session (быстрые действия)
- кэш “последнего” для ускорения

---

## 1) useProfileStore
**Purpose:** профиль пользователя + режимы.

State:
- `profile: { goal, defaultPlace, daysPerWeek, fastingMode } | null`
- `equipmentProfile: { home: string[], gym: string[] }` (опционально MVP)
- `isHydrated: boolean`

Actions:
- `loadProfile()`
- `updateProfile(patch)`
- `toggleFastingMode(value)`
- `setEquipment(place, tags[])`

Data source:
- SQLite table `user_profile`

---

## 2) useTodayStore
**Purpose:** выбор параметров Today + текущая карточка.

State:
- `selection: { duration: 10|20|40, energy: 'low'|'med'|'high', place: 'home'|'gym', painFlags: string[] }`
- `todayWorkoutPreview: { templateId, title, itemsCount, workMin, restMin } | null`
- `isLoadingPreview: boolean`

Actions:
- `setDuration(x)`
- `setEnergy(x)`
- `setPlace(x)`
- `setPainFlags(flags[])`
- `refreshPreview()` (calls WorkoutPicker)

Data source:
- Domain: `WorkoutPicker`
- SQLite: templates + exercises (read-only)

Rule:
- Любое изменение selection → `refreshPreview()` (debounce optional)

---

## 3) useWorkoutSessionStore
**Purpose:** активная тренировка (Autopilot). Самый важный store.

State:
- `sessionId: string | null`
- `templateId: string | null`
- `steps: Array<{ exerciseId, name, setsPlan, repsMin, repsMax, restSec, isPrimary }>`
- `cursor: { exerciseIndex: number, setIndex: number }`
- `logs: Array<{ exerciseId, setIndex, action: 'done'|'easier'|'harder', reps?, weight? }>`
- `isMinimum: boolean`
- `status: 'idle'|'active'|'completed'|'abandoned'`

Actions:
- `startSession({ templateId, selection })` -> creates row in `session` + loads steps
- `logSet(action)` -> appends log + persists to `set_log` + advances cursor
- `replaceExercise(exerciseId, replacementId)` -> persist override (MVP: just in session)
- `toggleMinimumMode(on)` -> reduce steps (or mark target) + persist `session.is_minimum`
- `finishSession()` -> persist `session.completed=1` + update streak
- `abandonSession()` -> persist partial (optional), status abandoned

Data source:
- SQLite `session`, `set_log`
- Domain: `SubstitutionEngine`, `ProgressionEngine` (read at end)

Rules:
- UI не содержит бизнес-логики прогрессии — только вызывает actions

---

## 4) useProgressStore (можно сделать позже)
**Purpose:** weekly review summary.

State:
- `weeklySummary: { weekRange, workoutsDone, planned, streak, improved[], nextWeekTips[] } | null`
- `isLoading: boolean`

Actions:
- `loadWeeklySummary(weekAnchorDate)`
- `refresh()` (after workout completed)

Data source:
- SQLite sessions + set_logs + streak
- Domain: lightweight `WeeklyReviewBuilder`

MVP shortcut:
- Можно считать summary прямо в `progress.tsx` через repo, store опционален.

---

## Data Boundary Rules (важно)
- Stores не делают сложных JOIN: для этого `repositories` в `src/db`.
- Domain functions — чистые, тестируемые, без RN зависимостей.
- Любое изменение схемы SQLite → миграция.