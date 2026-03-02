# TASKS — MVP Roadmap + Definition of Done (token-efficient)

Цель: выпуск MVP, который даёт конкурентное преимущество за счёт простоты:
**Today (3 выбора) → Autopilot → 1-tap лог → Anti-drop → Weekly review**

---

## Global Definition of Done (для любой задачи)
- Работает **оффлайн** (без auth/бэкенда)
- Нет лишних экранов/форм (1 экран = 1 решение)
- Ошибки/пустые состояния обработаны (no crash)
- Данные сохраняются в SQLite (где применимо)
- Минимум зависимостей, чистые типы TS

---

## Sprint 0 — Project Setup (скелет)
### TASK 0.1 — Repo baseline
- [ ] Expo + Expo Router настроены
- [ ] Zustand подключён
- [ ] expo-sqlite подключён
- [ ] Структура папок: `src/domain`, `src/db`, `src/stores`, `src/ui`, `docs`
**DoD:** проект запускается на iOS/Android симуляторе

### TASK 0.2 — Docs pack (context)
- [ ] `wireframe.md` (готов)
- [ ] `docs/APP_CONTEXT.md`
- [ ] `docs/DOMAIN_RULES.md`
- [ ] `docs/DATA_MODEL.md`
- [ ] `docs/ROUTES.md`
- [ ] `docs/STATE_STORES.md`
- [ ] `CLAUDE.md`
**DoD:** Claude/Windsurf может понимать проект без длинных сообщений

---

## Sprint 1 — Core Flow (Today → Start → Workout Player)
### TASK 1.1 — SQLite schema + migrations
- [ ] Таблицы из `DATA_MODEL.md` (минимум: user_profile, exercise, workout_template, workout_template_items, session, set_log, streak)
- [ ] Миграции через `PRAGMA user_version`
- [ ] `seed.ts` для упражнений/шаблонов
**DoD:** на чистой установке создаётся БД + сиды

### TASK 1.2 — Onboarding flow (60 секунд)
- [ ] Экраны: welcome → goal → place → schedule
- [ ] Сохранение `user_profile`
- [ ] Авто-redirect: если нет профиля → onboarding
**DoD:** пользователь проходит онбординг и попадает на Today

### TASK 1.3 — Today screen (3 выбора + карточка)
- [ ] Pill selectors: duration/energy/place
- [ ] Link “Есть дискомфорт?” → PainCheckSheet
- [ ] Карточка тренировки (preview)
- [ ] CTA Start → создаёт session и открывает Workout Player
**DoD:** смена 3 параметров меняет preview; Start всегда работает

### TASK 1.4 — Workout Player (Autopilot базовый)
- [ ] Показывает упражнение/подход/цель
- [ ] Кнопки: ✓ / легче / тяжелее
- [ ] Таймер отдыха (авто после ✓ — optional)
- [ ] Переходы: подходи → след упражнение → завершение
**DoD:** можно пройти тренировку от начала до конца без ошибок

---

## Sprint 2 — Competitive Edge (Anti-drop + Replace)
### TASK 2.1 — 1-tap logging → SQLite
- [ ] На каждый сет создаётся запись в `set_log`
- [ ] Action = done/easier/harder
- [ ] Ведение cursor внутри сессии
**DoD:** история сессии воспроизводима из БД

### TASK 2.2 — Replace Exercise (1 тап)
- [ ] Bottom sheet: 3 замены + “ещё варианты”
- [ ] Замена учитывает place/equipment/painFlags
- [ ] Выбор заменяет упражнение в текущей сессии (MVP: session-scoped)
**DoD:** замена не ломает шаги и корректно логируется

### TASK 2.3 — Anti-drop Engine (Minimum + Shields)
- [ ] Минимум-режим в меню (⋯): сокращает тренировку/засчитывает
- [ ] Streak + shields (2/нед)
- [ ] Логика “пропуск тренировки по плану” тратит shield
**DoD:** пропуски не убивают пользователя; “минимум” засчитывается

---

## Sprint 3 — Weekly Review (30 секунд) + Polishing
### TASK 3.1 — Weekly Review (Progress tab)
- [ ] Показать: тренировки сделано/план, стрик, 2–5 инсайтов “улучшилось”
- [ ] 1–2 “что делать на след. неделе”
- [ ] Минимум отображается корректно
**DoD:** экран понятен без графиков и объяснений

### TASK 3.2 — Completion screen (закрепление)
- [ ] Обычное завершение + “минимум”
- [ ] CTA “Сохранить и выйти” возвращает на Today
**DoD:** user всегда понимает, что тренировка засчиталась

### TASK 3.3 — Settings (режимы/профиль)
- [ ] Редактирование цели/места/дней
- [ ] Toggle “пост/low energy”
- [ ] (опционально) equipment profile
**DoD:** изменения влияют на Today preview

---

## Stretch (после MVP, только если всё выше done)
- ProgressionEngine “+1” для ключевых упражнений
- Лёгкий “History”
- Уведомления (не спам)
- Экспорт/импорт (локальный)

---

## Manual Test Checklist (минимум)
1) Чистая установка → onboarding → Today
2) Today: меняю 10/20/40 и энергию → карточка обновляется
3) Start → открывается workout session
4) ✓/легче/тяжелее: курсор двигается, логи пишутся
5) Replace exercise → заменяет и продолжается корректно
6) Minimum mode → завершение → засчиталось
7) Progress tab → weekly review без ошибок
8) Перезапуск приложения → данные на месте