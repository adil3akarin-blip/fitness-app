ROLE: Ты senior RN Expo инженер. Фокус: надёжность, recovery, идемпотентность, качество данных. Без новых зависимостей.

CONTEXT FILES (source of truth):
- docs/APP_CONTEXT.md
- docs/DOMAIN_RULES.md
- docs/DATA_MODEL.md
- docs/ROUTES.md
- docs/STATE_STORES.md
- docs/TASKS.md
- CLAUDE.md

TASK (2.4 Data Quality + Recovery):
Сделай “железобетонную” устойчивость приложения:
1) Восстановление активной сессии (resume) по `sessionId` и/или “последней незавершённой” сессии.
2) Восстановление cursor (текущее упражнение/подход) из `set_log` так, чтобы после перезапуска продолжать с места остановки.
3) Защита от дублей: повторные клики, повторные finishSession, повторные createSession — должны быть идемпотентными или корректно блокироваться.
4) Политика незавершённых сессий:
   - если есть незавершённая сессия на сегодня → Today предлагает “Продолжить”
   - если старая незавершённая (например >1 дня) → помечать abandoned (не ломая стрик)
5) Улучшение репозиториев: типизированные ошибки (NOT_FOUND, DB_NOT_READY, EMPTY_DB), без silent fails.

SCOPE:
- Можно менять/создавать файлы в `src/db/**`, `src/stores/**`, `src/domain/**` и минимум в `app/**` (только для “Continue” entry и обработки ошибок).
- Не добавляй новые зависимости.
- Offline-first, без auth.

IMPLEMENTATION REQUIREMENTS:
A) DB / Repos
1) `sessionRepo`:
   - `getSession(sessionId)`
   - `getLatestActiveSession()` (completed=0 AND abandoned=0 ORDER BY created_at DESC LIMIT 1)
   - `markAbandoned(sessionId)` (new field OR reuse status)
   - `markCompleted(sessionId)` (idempotent: если уже completed=1 → ok)
   - `createSession(...)`:
     - если в этот день уже есть active session для same template/params → вернуть существующий sessionId (idempotent create)
2) Schema / Migration (если нужно):
   - Добавь в `session` поля (если их нет):
     - `abandoned INTEGER DEFAULT 0`
     - `updated_at TEXT`
   - Индексы:
     - (completed, abandoned, date)
3) `setLogRepo`:
   - `getLogsForSession(sessionId)` (ordered)
   - `insertSetLog` защищён от дублей:
     - Вариант: уникальный ключ (session_id, exercise_id, set_index, created_at?) — сложно
     - Проще: idempotent guard в store: не писать два лога за один и тот же cursor при double-tap
4) `streakRepo`:
   - `applyWorkoutCompleted` идемпотентен (если last_completed_date==today → no-op)

B) Domain
1) `SessionCursorEngine` (новый файл `src/domain/SessionCursorEngine.ts`):
   - `computeCursorFromLogs(steps, logs) -> { exerciseIndex, setIndex }`
   - Логика:
     - для каждого exerciseId считать сколько сетов уже залогировано
     - найти первый exercise, где loggedSets < setsPlan
     - setIndex = loggedSets + 1
     - если все закрыты → cursor at end + status completed-ready
2) Policy engine:
   - `shouldAbandonSession(sessionDate, nowDate)`:
     - если sessionDate < nowDate (не сегодня) и completed=0 → mark abandoned

C) Stores integration
1) `useWorkoutSessionStore.startSession/loadSession`:
   - на загрузке `sessionId`:
     - загрузить steps (template+items)
     - загрузить logs
     - cursor = computeCursorFromLogs(...)
2) `useWorkoutSessionStore.logSet(action)`:
   - добавить guard от double-tap:
     - держать `lastLogKey` (exerciseId+setIndex) и ignore если повтор за N ms
     - или optimistic lock `isLogging` boolean
3) `useTodayStore`:
   - при открытии Today:
     - спросить `sessionRepo.getLatestActiveSession()`
     - если session.date == today → показать state “Продолжить тренировку”
     - CTA: Continue → router.push(`/workout/${sessionId}`)

D) Errors
- Репозитории должны возвращать `Result<T>` / AppError (если уже внедрено в 1.6) либо хотя бы централизованный error mapper.

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (12–16 пунктов)

ACCEPTANCE CRITERIA:
- Начал тренировку, залогировал 3–4 сета, закрыл приложение → открыл снова → продолжает с правильного упражнения/подхода.
- Double-tap по ✓ не создаёт 2 записи в set_log для одного и того же cursor.
- Повторный вызов finishSession не увеличивает стрик дважды и не ломает данные.
- Today видит активную сессию на сегодня и предлагает Continue.
- Старая незавершённая сессия (вчера) помечается abandoned и не мешает Today.
- Всё работает оффлайн на iOS/Android, без новых зависимостей.