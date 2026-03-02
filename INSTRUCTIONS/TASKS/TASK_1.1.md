ROLE: Ты senior RN Expo инженер и архитектор данных. Делай минимально, надёжно, offline-first.

CONTEXT FILES (source of truth):
- INSTRUCTIONS/DATA_MODEL.md
- INSTRUCTIONS/APP_CONTEXT.md
- INSTRUCTIONS/DOMAIN_RULES.md
- INSTRUCTIONS/CLAUDE.md
- package.json (проверь версии Expo/SQLite)

TASK (TASK 1.1):
Сделай SQLite слой: schema + migrations + seed для MVP.
Используем expo-sqlite (без ORM). Версионирование схемы через `PRAGMA user_version`.
Нужно создать таблицы и индексы согласно docs/DATA_MODEL.md и обеспечить идемпотентность.

SCOPE:
- Создавай/меняй только файлы в `src/db/**` (+ при необходимости один файл для вызова initDb в app entry, но минимально).
- Не добавляй новые зависимости.
- Все поля JSON храни как TEXT (строка JSON), парсинг оставь домену/репо.
- Не делай auth/облако/синхронизацию — только локальная база.
- Seed данных держи отдельно от миграций (seed не должен быть обязателен при каждом запуске).

FILES TO CREATE (ожидаемый минимум):
- `src/db/client.ts` — подключение к sqlite + helper для exec SQL/transactions
- `src/db/migrations.ts` — список миграций, applyMigrations(), работа с PRAGMA user_version
- `src/db/schema.sql` ИЛИ `src/db/schema.ts` (с SQL строками) — CREATE TABLE/INDEX
- `src/db/seed.ts` — сиды: exercises + workout_templates + template_items (минимум для демо)
- `src/db/initDb.ts` — initDb(): open → applyMigrations → (optional) seedIfEmpty
- `src/db/index.ts` — re-export initDb

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (5–10 пунктов)
4) Если где-то нужны TODO — пометь явно, но код должен запускаться

ACCEPTANCE CRITERIA:
- На чистой установке: `initDb()` создаёт БД, применяет миграции, создаёт таблицы/индексы.
- Повторный запуск `initDb()` не ломает данные и не пересоздаёт таблицы заново (идемпотентно).
- `PRAGMA user_version` корректно увеличивается по версиям миграций.
- Seed выполняется только если база пустая (например, если нет записей в `exercise` или `workout_template`).
- Есть минимальный seed: 10–20 упражнений + 6–10 templates (10/20/40 мин, home/gym, low/med/high) + items, чтобы Today мог показать preview.
- Код совместим с Expo SDK (без Node-only API), работает на iOS/Android.

NOTES:
- Используй транзакции для миграций.
- Индексы добавь как в DATA_MODEL.md.
- Добавь короткие комментарии в коде, но не расписывай лишнее.