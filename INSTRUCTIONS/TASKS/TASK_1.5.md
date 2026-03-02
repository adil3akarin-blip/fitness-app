ROLE: Ты senior RN Expo инженер и архитектор. Фокус на качестве, расширяемости и чистой архитектуре.

CONTEXT FILES (source of truth):
- docs/APP_CONTEXT.md
- docs/DOMAIN_RULES.md
- docs/DATA_MODEL.md
- docs/ROUTES.md
- docs/STATE_STORES.md
- docs/TASKS.md
- wireframe.md
- CLAUDE.md

TASK (TASK 1.5):
Сделай “ядро данных + домен” так, чтобы Today (TASK 1.3) и Workout Player (TASK 1.4) работали на реальных репозиториях и доменных функциях, а не на заглушках.

Что нужно:
1) Репозитории SQLite (read/write) для:
   - profile (user_profile)
   - templates (workout_template + workout_template_items + exercise)
   - sessions (session)
   - set logs (set_log)
   - streak (streak) — можно базово (get/update)
2) Доменный слой:
   - `WorkoutPicker` возвращает 1 template по (goal/place/duration/energy/painFlags) с fallback’ами
   - базовая обработка painFlags: хотя бы фильтрация по contraindication_tags (если реализуемо быстро), иначе TODO но с готовыми интерфейсами
3) Типы/модели:
   - единые TS типы для Profile, Template, TemplateItem, Exercise, Session, SetLog
4) Инициализация:
   - `initDb()` вызывается один раз при старте (если ещё не сделано), дальше stores/repos используют одну точку доступа

SCOPE:
- Можно создавать/менять только `src/db/**` и `src/domain/**` (и один минимальный файл для bootstrap, если реально нужно).
- Не добавляй новые зависимости.
- Код должен быть совместим с Expo (без Node-only API).
- Разрешено писать более “инженерно” и гибко: кеширование, чистые интерфейсы репозиториев, нормальные ошибки — без UI/UX ограничений.

EXPECTED FILES (минимум):
- `src/domain/types.ts` (или папка `src/domain/types/*`)
- `src/domain/WorkoutPicker.ts`
- `src/db/client.ts` (если ещё нет)
- `src/db/initDb.ts` (если ещё нет)
- `src/db/repos/profileRepo.ts`
- `src/db/repos/templatesRepo.ts`
- `src/db/repos/sessionRepo.ts`
- `src/db/repos/setLogRepo.ts`
- `src/db/repos/streakRepo.ts`
- `src/db/index.ts` (re-exports)

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (5–10 пунктов)
4) Если где-то есть TODO — пометь явно, но рабочий функционал должен быть готов

ACCEPTANCE CRITERIA:
- `WorkoutPicker` может вернуть template для любого валидного набора параметров:
  - duration: 10/20/40
  - place: home/gym
  - energy: low/med/high
  - учитывает goal из profile (если goal не передан напрямую)
  - имеет fallback (например, если нет exact match → energy:any → place:both → closest duration)
- `templatesRepo.getTemplateWithItems(templateId)` возвращает items с именами упражнений (join через exercise).
- `sessionRepo.createSession(...)` создаёт запись в `session` и возвращает `sessionId`.
- `setLogRepo.insertSetLog(...)` пишет логи корректно.
- Повторный запуск не ломает данные (идемпотентно, совместимо с миграциями).
- Если база пустая (нет templates/exercises) — репозитории возвращают понятную ошибку/empty, без краша.

NOTES:
- Где возможно — используй транзакции для write операций.
- Добавь маленькие комментарии и аккуратные ошибки (Error with code/message), чтобы UI мог показать empty/error state.