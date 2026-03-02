ROLE: Ты senior RN Expo инженер. Улучши Completion flow: качество данных + полезные итоги + корректное завершение сессии. Без новых зависимостей.

CONTEXT FILES (source of truth):
- wireframe.md (Completion Screen)
- docs/APP_CONTEXT.md
- docs/DOMAIN_RULES.md (AntiDrop/Progression hints)
- docs/DATA_MODEL.md (session, set_log, streak)
- docs/ROUTES.md
- docs/STATE_STORES.md
- docs/TASKS.md
- CLAUDE.md

TASK (3.2 Completion Polish):
Сделай “идеальное завершение тренировки”:
1) Экран/состояние Completion должен показывать:
   - “Готово ✅” (или “Готово ✅ (Минимум)”)
   - короткую строку подтверждения: “Сегодня ты сохранил стрик.”
   - 1–3 мини-итога:
     - пример: “Объём недели: 3/4”
     - пример: “+1 к <упражнение> (в следующий раз)” (если 2.3 ProgressionEngine есть)
2) При завершении сессии корректно сохранять данные:
   - `session.completed = 1`
   - `session.duration_min` (факт) — посчитать по времени начала/конца или по сумме таймеров (минимально: по Date.now() diff)
   - `session.created_at`/`updated_at` обновлять корректно
3) Должны быть два CTA:
   - Primary: “Сохранить и выйти” → `router.replace('/(tabs)/today')`
   - Secondary: “Посмотреть неделю” → `router.push('/(tabs)/progress')`

SCOPE:
- Можно менять/создавать файлы в `app/workout/**`, `src/ui/**`, `src/stores/**`, `src/db/**`, `src/domain/**`.
- Без новых UI библиотек.
- Offline-first, без auth.

IMPLEMENTATION REQUIREMENTS:
A) Data changes
1) session timing:
   - при создании session сохраняй `started_at` (если нет в схеме — добавь миграцию)
   - при finishSession сохраняй `ended_at` и `duration_min = round((ended-start)/60000)`
   - если не хочешь менять схему: хотя бы сохраняй `duration_min` и `updated_at`
2) session completion must be idempotent:
   - повторный вызов finishSession не должен:
     - повторно увеличивать стрик
     - повторно применять прогрессию
   - если `session.completed==1` → no-op

B) Completion summary building
- Создай доменную функцию `src/domain/CompletionSummaryBuilder.ts`:
  - `buildCompletionSummary({ sessionId, nowDate }) -> { title, subtitle, highlights[] }`
- Highlights:
  - “Объём недели: X / planned” (planned = profile.days_per_week, X = workoutsDone this week)
  - Если session.is_minimum=1 → “Минимум засчитан. Ты в игре.”
  - Если 2.3 сделан: взять 1–2 изменения из ProgressionPlan/targets и показать “+1 к ...”
  - Fallback если данных мало: 1 нейтральный highlight (например “Хорошая работа. Завтра будет легче начать.”)

C) UI
- `src/ui/CompletionScreen.tsx`:
  - принимает props: `variant: 'normal'|'minimum'`, `subtitle`, `highlights[]`, callbacks onExit/onViewWeek
- `app/workout/[sessionId].tsx`:
  - после завершения показывать CompletionScreen и передавать summary

D) Repo support
- `sessionRepo`:
  - `markCompleted(sessionId, { endedAt, durationMin, isMinimum })` (idempotent)
- `sessionRepo.getSessionsInRange()` (если нужно для “объём недели”)
- `profileRepo.getProfile()` + `streakRepo.getOrCreateLocalStreak()` (для subtitle)

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (10–14 пунктов)

ACCEPTANCE CRITERIA:
- После завершения тренировки отображается Completion с правильным вариантом (normal/minimum).
- `session.completed=1` и `duration_min` корректно сохраняются.
- “Сохранить и выйти” всегда возвращает на Today, “Посмотреть неделю” — на Progress.
- Повторное открытие завершённой сессии не увеличивает стрик и не применяет прогрессию заново (idempotent).
- Если данных мало — Completion всё равно выглядит нормально (fallback).
- Всё работает оффлайн на iOS/Android.