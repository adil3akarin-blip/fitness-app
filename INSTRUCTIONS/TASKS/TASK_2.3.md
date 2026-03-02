ROLE: Ты senior RN Expo инженер и домен-архитектор. Реализуй ProgressionEngine (“+1”) просто, безопасно и детерминированно.

CONTEXT FILES (source of truth):
- docs/APP_CONTEXT.md
- docs/DOMAIN_RULES.md (ProgressionEngine rules)
- docs/DATA_MODEL.md (tables: session, set_log, workout_template_items)
- docs/ROUTES.md
- docs/STATE_STORES.md
- docs/TASKS.md
- CLAUDE.md

TASK (2.3 ProgressionEngine — “+1” базово):
Добавь базовую систему прогрессии, которая после завершения тренировки формирует 1–3 “следующих улучшения” (next targets) и применяет их к будущим тренировкам.

Требования:
1) Прогрессия должна работать даже если пользователь не вводит веса/повторы (только actions ✓/легче/тяжелее).
2) Применять изменения только к **ключевым упражнениям** (is_primary=1) и максимум 1–3 за тренировку.
3) Не усложнять: сначала **+1 повтор** в пределах reps_min..reps_max, затем (опционально) +вес если weight есть.
4) На low energy или если много “easier” — прогрессию не делать или делать мягко.

SCOPE:
- Можно менять/создавать файлы в `src/domain/**`, `src/db/**`, `src/stores/**`.
- Не добавляй новые зависимости.
- Никакого UI не требуется (но можно вернуть подсказки для Weekly Review).
- Хранение прогрессии должно быть устойчивым и совместимым с offline-first.

PERSISTENCE (выбери один вариант и реализуй):
Вариант A (рекомендуется): новая таблица `exercise_targets`
- id (TEXT PK)
- exercise_id (TEXT)
- reps_target (INTEGER, NULL)
- weight_target (REAL, NULL)
- updated_at (TEXT ISO)
- source_session_id (TEXT, NULL)

и/или `template_item_overrides` (если хочешь привязать к template):
- id (TEXT PK)
- template_id (TEXT)
- exercise_id (TEXT)
- reps_min_override (INTEGER, NULL)
- reps_max_override (INTEGER, NULL)
- sets_override (INTEGER, NULL)
- updated_at (TEXT ISO)

Минимально достаточно `exercise_targets`, чтобы Today/WorkoutPicker могли подставлять новые targets при сборке steps.

IMPLEMENTATION REQUIREMENTS:
A) Domain:
- Создай `src/domain/ProgressionEngine.ts`:
  - `analyzeSessionPerformance({ sessionId, steps, setLogs }) -> PerformanceSummary`
  - `computeProgression({ performance, energy, maxChanges=3 }) -> ProgressionPlan`
  - Plan содержит:
    - `changes: Array<{ exerciseId, deltaReps?: number, deltaWeight?: number, reason: string }>`
    - `insights: string[]` (для Weekly Review)
- Логика:
  - Для каждого exercise:
    - success = доля `done` среди сетов
    - easierCount / harderCount
  - Кандидаты: is_primary = 1, success высокий (например >= 0.8), easierCount == 0
  - Если harderCount > 0 и success высокий → можно тоже прогрессировать (мягко)
  - Если energy == low → не прогрессировать или ограничиться 1 изменением
  - Если есть reps/weight — используй их, иначе только deltaReps (+1)
  - Никогда не увеличивай выше reps_max + 1 без логики (лучше clamp)
B) DB:
- Добавь миграцию для выбранных таблиц прогрессии.
- Repo:
  - `progressionRepo.upsertExerciseTarget(exerciseId, repsTarget?, weightTarget?, sourceSessionId)`
  - `progressionRepo.getTargetsForExercises(exerciseIds[])`
C) Integration:
- В `useWorkoutSessionStore.finishSession()` после `markCompleted`:
  - загрузить setLogs текущей сессии
  - построить PerformanceSummary
  - вычислить ProgressionPlan
  - применить plan через repo (upsert targets)
  - вернуть/сохранить `plan.insights` (для Progress/Completion screen later)
- В `templatesRepo.getTemplateWithItems()` или на этапе сборки steps:
  - подтягивать `exercise_targets` и отображать актуальные reps_target (или корректировать reps_min/max) в steps

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (10–14 пунктов)
4) Явно обозначь TODO, если weight прогрессия не реализована в MVP, но reps должна работать.

ACCEPTANCE CRITERIA:
- После завершения тренировки создаётся ProgressionPlan с 1–3 изменениями (или 0, если условия не выполнены).
- Изменения записываются в SQLite (exercise_targets или overrides).
- Следующая тренировка подхватывает targets и показывает/использует обновлённые reps targets.
- Если в сессии были “easier” по ключевым упражнениям — прогрессия по ним не делается.
- При energy=low прогрессия либо отключена, либо ограничена (макс 1).
- Повторный вызов finishSession для той же даты/сессии не плодит дубли (upsert + idempotent).

NOTES:
- Делай date-only расчёты где нужно (yyyy-mm-dd).
- Держи домен детерминированным и тестируемым. По возможности добавь 1–2 теста на ProgressionEngine.