## 1.7 Content System & Coverage Guard (без UI/UX ограничений)
**Зачем:** после 1.1–1.6 код стабилен, но самое “хрупкое” место — **контент** (exercises/templates/items). Если шаблоны неполные/кривые, `WorkoutPicker` будет часто возвращать пустоту, а ты потеряешь UX и время на дебаг.  
**Фокус 1.7:** сделать контент **data-driven**, валидируемым и “неубиваемым” при обновлениях.

---

### Зависимости
- 1.1 (DB + seed)
- 1.5 (repos + types + WorkoutPicker)
- 1.6 (Result/Error + bootstrap + logging)

---

### Вход (source of truth)
- `docs/DATA_MODEL.md`
- `docs/DOMAIN_RULES.md`

---

### Что делаем (состав)

#### A) Перенос seed-контента в “Content Pack”
Контент хранится **как данные**, а не как ручные SQL-строки:
- `src/content/exercises.json` (или `.ts`)
- `src/content/templates.json`
- `src/content/templateItems.json` (или items внутри templates)

**Требования:**
- стабильные `id` (string)
- теги: `pattern`, `muscle_group`, `equipment_tags`, `contraindication_tags`
- template metadata: `goal_tag`, `place_tag`, `duration_tag`, `energy_tag`, `level_tag`

---

#### B) Content Validator (строгая валидация + понятные ошибки)
Скрипт/модуль, который проверяет:
- уникальность `id` (exercises/templates/items)
- что каждый `template_item.exercise_id` существует
- что `reps_min <= reps_max`, `sets_plan > 0`, `rest_sec` в разумном диапазоне
- что `equipment_tags`/`contraindication_tags` — известные значения (enum)
- что есть хотя бы N templates на каждый duration/place (минимальный coverage)

Результат:
- `Result<void>` / список `AppError` с code типа `CONTENT_INVALID`

---

#### C) Coverage Checker (чтобы “Today всегда возвращал тренировку”)
Проверить, что для комбинаций есть покрытие:
- duration: 10/20/40
- place: home/gym
- energy: low/med/high (или any)
- goal: strength/hypertrophy/tone

Минимум для MVP:
- для каждого (duration, place, goal) есть хотя бы 1 template
- energy может fallback’иться (через picker rules), но coverage отчёт должен показывать дырки

---

#### D) Seed refactor: seed из Content Pack + контент-версия
Seed должен читаться из `src/content/*`, а не быть “зашитым”.
Добавить “версию контента” (отдельно от миграций), чтобы:
- сиды могли обновляться при апдейте приложения
- при этом **не затирать пользовательские данные**

Рекомендуемый вариант:
- таблица `content_meta`:
  - `id` = 'local'
  - `content_version` (INTEGER)
  - `seeded_at` (TEXT ISO)
- `seedIfNeeded(targetVersion)`:
  - если `content_version < targetVersion` → применить “upsert seed” для exercise/templates/items
  - не трогать `session`, `set_log`, `streak`, `user_profile`

---

#### E) Substitution Map (подготовка к 2.1)
Без UI: подготовить data-driven основу замен:
- `src/content/substitutions.json`:
  - exerciseId → [replacementIds...]
или правило-поиска по pattern/muscle/equipment (минимум интерфейс)
Цель: в Sprint 2 Replace Exercise будет “из коробки”.

---

### Выход (файлы)
- `src/content/exercises.json`
- `src/content/templates.json`
- `src/content/substitutions.json` (optional, но желательно)
- `src/content/index.ts` (экспорт)
- `src/content/validateContent.ts` (валидатор)
- `src/content/coverageReport.ts` (проверка покрытия)
- `src/db/seed.ts` (переписан: seed из content pack)
- `src/db/repos/contentMetaRepo.ts` (content_version)
- (optional) `scripts/content-validate.ts` + npm script `"content:check"`

---

### DoD (готово когда)
- Seed берёт данные из `src/content/*`
- При запуске (через bootstrap/seedIfNeeded) контент корректно upsert’ится и обновляется по версии
- Валидатор ловит ошибки контента до запуска приложения (или при dev-старте)
- Coverage checker показывает отчёт и гарантирует, что `WorkoutPicker` почти всегда может вернуть template (с fallback)
- Никакие пользовательские данные (sessions/logs/streak/profile) не стираются при обновлении контента

---

### Manual Test Checklist
1) Запуск на чистой установке → seed создал exercises/templates/items
2) Увеличить `targetContentVersion` → seed обновил шаблоны (upsert), user данные сохранились
3) Сломать контент (неверный exercise_id) → валидатор возвращает `CONTENT_INVALID`, лог с контекстом
4) Удалить часть templates → coverage report показывает дырки, picker получает `EMPTY_DB` или fallback
5) Today выбирает тренировку для 10/20/40 и home/gym (через picker)

---