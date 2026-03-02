ROLE: Ты senior RN Expo инженер и продуктовый домен-архитектор. Сделай Weekly Review “30 секунд” максимально полезным, но без лишней сложности. Новые зависимости не добавляй.

CONTEXT FILES (source of truth):
- docs/APP_CONTEXT.md
- docs/DOMAIN_RULES.md (Weekly review principles / progression hints if added)
- docs/DATA_MODEL.md (session, set_log, streak, workout_template)
- docs/ROUTES.md
- docs/STATE_STORES.md
- docs/TASKS.md
- wireframe.md
- CLAUDE.md

TASK (3.1 Weekly Review — “30 секунд”):
Реализуй экран Progress: `app/(tabs)/progress.tsx` и доменную сборку итогов недели.
Нужно показывать:
- диапазон недели (date range)
- ✅ Тренировки: done / planned (planned взять из profile.days_per_week)
- 🔥 Стрик: текущий streak + shields
- 🏋️ Улучшилось: 2–5 инсайтов (простые, понятные)
- 🎯 Следующая неделя: 1–2 рекомендации (на основе данных)

SCOPE:
- Можно менять/создавать файлы в `app/**`, `src/domain/**`, `src/db/**`, `src/stores/**`.
- Без новых UI библиотек.
- Offline-first.
- Графики не обязательны. Если добавляешь — максимум 1 простой.

IMPLEMENTATION REQUIREMENTS:
A) Domain:
- Создай `src/domain/WeeklyReviewBuilder.ts`:
  - `buildWeeklyReview({ weekAnchorDate }) -> WeeklyReview`
- Тип `WeeklyReview`:
  - `weekRange: { start: 'yyyy-mm-dd', end: 'yyyy-mm-dd' }`
  - `workoutsDone: number`
  - `workoutsPlanned: number`
  - `totalMinutes?: number`
  - `streak: { current: number, shieldsLeft: number }`
  - `improved: string[]` (2–5)
  - `nextWeek: string[]` (1–2)
  - `notes?: string[]` (optional)
- Логика инсайтов (простая и детерминированная):
  - “Consistency”: если workoutsDone >= planned → “Отличная стабильность”
  - “Minimum accounted”: если были is_minimum → “Даже минимум сохранил ритм”
  - “Energy pattern”: если много low-energy → рекомендация “планируй 1 лёгкий день”
  - “Exercise momentum”: если есть Progression targets (2.3) → показать 1–2 “+1” достижения/планы
  - Если данных мало → graceful fallback (без пустых блоков)

B) DB / Repos:
- Добавь/используй методы:
  - `sessionRepo.getSessionsInRange(startDate, endDate)`
  - `streakRepo.getOrCreateLocalStreak()`
  - `profileRepo.getProfile()`
  - (optional) `progressionRepo.getRecentTargets(...)` если 2.3 уже сделан
- Все даты считать как date-only (`yyyy-mm-dd`) без времени.

C) UI:
- `app/(tabs)/progress.tsx`:
  - загрузка профиля + streak + weekly review
  - states: loading / empty / error
  - вывод в виде карточек/секций как в wireframe:
    - “Неделя: …”
    - “✅ Тренировки: x / y”
    - “🔥 Стрик: … 🛡️ …”
    - “🏋️ Улучшилось:” list
    - “🎯 Следующая неделя:” list
  - кнопка/линк “Обновить” (refresh)

D) Store (опционально):
- Можно без store (прямо в screen), но если делаешь:
  - `useProgressStore` с `loadWeeklyReview(weekAnchor)` + `refresh()`

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (10–14 пунктов)

ACCEPTANCE CRITERIA:
- Progress tab открывается без краша на пустой базе (показывает friendly empty state).
- На базе с сессиями за неделю:
  - корректно считает done / planned (planned = profile.days_per_week)
  - показывает текущий streak + shields
  - выдаёт 2–5 понятных инсайтов и 1–2 next steps
  - минимум-сессии учитываются (не ломают статистику)
- Даты недели считаются корректно (anchor Monday), range отображается понятно.
- Всё работает оффлайн на iOS/Android, без новых зависимостей.