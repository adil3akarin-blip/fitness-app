## 1.6 Reliability & Quality Core (без UI/UX ограничений)
**Зачем:** после 1.1–1.5 у тебя есть база/репо/домен, но без “инженерного каркаса” проект быстро начнёт ломаться: гонки инициализации, тихие ошибки SQLite, нестабильные edge cases, сложно дебажить, Claude будет часто “угадывать”.

**Фокус 1.6:** стабильный bootstrap, единый контракт ошибок/результатов, диагностика, и базовые тесты домена/репо.

---

### Зависимости
- 1.1 (initDb + migrations + seed)
- 1.5 (repos + domain types + WorkoutPicker)

---

### Вход (source of truth)
- `docs/APP_CONTEXT.md`
- `docs/DOMAIN_RULES.md`
- `docs/DATA_MODEL.md`
- `CLAUDE.md`

---

### Что делаем (состав)
#### A) Bootstrap (инициализация приложения)
- **Единая точка старта**: `bootstrapApp()`
- Гарантия: `initDb()` вызывается **ровно один раз**, даже если несколько компонентов запросили данные
- Пайплайн:
  1) initDb() (migrations)
  2) seedIfEmpty() (если нужно)
  3) hydrate stores (loadProfile, warm caches)
  4) ready flag (AppReady)

#### B) Result/Error contract (единый формат ошибок)
Чтобы UI и домен не кидали “рандомные Error”, а возвращали понятные коды:
- `Result<T>` = `{ ok: true, value: T } | { ok: false, error: AppError }`
- `AppError`:
  - `code` (например: `DB_NOT_READY`, `NOT_FOUND`, `EMPTY_DB`, `MIGRATION_FAILED`)
  - `message`
  - `meta` (опционально)

#### C) Logging/Diagnostics (для дебага)
- `logger.ts` с уровнями `debug/info/warn/error`
- Опционально: запись критичных ошибок в локальную таблицу `app_logs` (не обязательно, но полезно)
- Функции:
  - `logDbError(err, context)`
  - `time(label, fn)` для измерения времени seed/picker

#### D) Тесты домена (минимум, без UI)
Цель: детерминированность и отсутствие регрессий:
- Тесты на `WorkoutPicker` (fallback цепочка)
- Тесты на `templatesRepo.getTemplateWithItems`
- Тесты на `sessionRepo.createSession` (возвращает id, пишет в БД)

> Если в проекте уже настроен Jest (часто Expo шаблоном) — используем. Если нет — добавляем только минимальную конфигурацию, без лишних либ.

---

### Выход (файлы)
**Core:**
- `src/core/bootstrap.ts` — `bootstrapApp()`
- `src/core/result.ts` — `Result<T>`, helper `ok()/fail()`
- `src/core/errors.ts` — `AppError`, error codes
- `src/core/logger.ts` — простой логгер

**DB optional:**
- `src/db/repos/logRepo.ts` (если решишь хранить app_logs)
- (опционально) `src/db/migrations.ts` дополнить try/catch → AppError(MIGRATION_FAILED)

**Tests:**
- `src/domain/__tests__/WorkoutPicker.test.ts`
- `src/db/repos/__tests__/templatesRepo.test.ts`
- `src/db/repos/__tests__/sessionRepo.test.ts`
- `src/testing/fixtures.ts` (мини-набор тестовых шаблонов/упражнений)

---

### DoD (готово когда)
- `bootstrapApp()` гарантирует **single-flight** инициализацию (без дублей initDb/seed)
- Репозитории возвращают `Result<T>` (или AppError) вместо silent-fail
- Ошибки миграций/seed/picker логируются с контекстом
- Есть тесты, которые проверяют:
  - WorkoutPicker fallback работает (exact → any energy → both place → closest duration)
  - templatesRepo возвращает items с exercise names
  - sessionRepo создаёт session и возвращает sessionId
- При “пустой БД” (нет templates) — репо возвращает `EMPTY_DB`, а не краш

---

### Manual Test Checklist (быстро)
1) Cold start на чистой установке → bootstrap проходит без ошибок
2) Повторный запуск → initDb/seed не выполняются заново (или выполняются безопасно)
3) Искусственно сломать миграцию (временный SQL синтакс) → получить MIGRATION_FAILED + лог
4) Удалить templates → picker возвращает EMPTY_DB, приложение не падает
5) Запустить тесты → зелёные

---