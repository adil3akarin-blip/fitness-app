Ниже — архитектура приложения + user map (journey map) под твою идею “всё простое — гениально” и реализацию на React Native Expo.

1) Продуктовая идея в 1 строку

“Открыл → выбрал 3 параметра → сделал тренировку → прогресс +1 без лишних решений.”

Ключ: минимум трения + автопрогрессия + анти-срыв система.

2) User Map (персоны и контексты)
Персоны

Busy Beginner (новичок, мало времени, быстро теряет мотивацию)

Returner (возвращается после перерыва, боится “снова сорвусь”)

Gym Regular (ходит в зал, хочет прогресс, но без Excel-логов)

Fasting/Low-energy (Рамадан/недосып/стресс — нужен режим “бережно”)

Контексты (состояния дня)

10 минут / 20 минут / 40 минут

энергия низкая / средняя / высокая

дом / зал

болит: спина/колени/плечи (опционально)

3) Journey Map (путь пользователя)
A) First-time (первый вход)

Цель: начать без анкеты на 20 вопросов
Действия: выбрать цель → место → дни/нед → “Сегодня”
Проблемы: перегруз выбора, страх сложности
Решение: онбординг на 60 сек + сразу “Start workout”
Метрики: activation (первая тренировка < 5 минут после установки)

B) Daily use (каждый день)

Цель: “что делать сегодня?”
Действия: 3 выбора (время/энергия/место) → готовая тренировка → автопилот
Проблемы: лень логировать, нет времени
Решение: лог в 1 тап + “минимум засчитывается”
Метрики: D1/D7 retention, completion rate, average time-to-start

C) When life happens (срыв/пропуск)

Цель: вернуться без стыда
Действия: пропуск → приложение предлагает “минимум” на 5–10 минут
Проблемы: “всё, стрик умер”
Решение: 2 “страховки” стрика/нед + мягкое возвращение
Метрики: comeback rate после 2+ пропусков

D) Weekly review (закрепление)

Цель: увидеть рост и смысл
Действия: 30-сек отчет: “что выросло / что делать дальше”
Проблемы: графики без выводов
Решение: 3 инсайта + “план следующей недели”
Метрики: weekly active users, adherence, progression events

4) Информационная архитектура (экраны)
Главные экраны (MVP)

Today (сердце продукта)

выбор: время/энергия/место (+ optionally pain-check)

карточка “Тренировка дня”

кнопка Start

Workout Player (Autopilot)

шаги: упражнение → подход → отдых → следующее

кнопки: ✓ done / легче / тяжелее

Replace exercise (1 тап)

Progress

“Неделя в 30 секунд”

PR/объём/частота

Library / Settings

оборудование (дом/зал)

режим “Пост/Рамадан/low energy”

уведомления

Expo Router (пример структуры)
app/
  (tabs)/
    today.tsx
    progress.tsx
    settings.tsx
  workout/
    [sessionId].tsx
  onboarding/
    index.tsx
    goal.tsx
    place.tsx
    schedule.tsx
5) Архитектура модулей (как строить код)
Принцип: Offline-first + простые доменные сервисы

Слои:

UI (screens + components)

State (zustand stores)

Domain (алгоритмы подбора/прогрессии/замены)

Data (SQLite репозитории + миграции)

Telemetry (аналитика событий)

Модули домена (самое важное)

WorkoutPicker — из (time, energy, place, goal) выбирает тренировку

ProgressionEngine — правило “+1” (повторы/вес/подход)

SubstitutionEngine — замена упражнений по мышце/оборудованию/безопасности

AntiDropEngine — “минимум засчитывается” + “2 страховки”

6) Данные и база (SQLite)
Минимальная схема таблиц (хватит для MVP)

user_profile (goal, daysPerWeek, place, flags like fastingMode)

exercise (id, name, pattern, muscleGroup, equipment, contraindicationsTags)

workout_template (id, title, goalTag, placeTag, durationTag, levelTag)

workout_template_items (templateId, exerciseId, setsPlan, repsRange, restSec)

session (id, date, templateId, durationMin, energy, place, completed, isMinimum)

set_log (sessionId, exerciseId, setIndex, reps, weight, rpe, isDone, modTag)

streak (current, shieldsLeftThisWeek, lastCompletedDate)

Почему так:

легко мигрировать

просто считать прогресс и “неделю в 30 секунд”

всё локально, без аккаунта на старте

7) State Management (просто и надёжно)

useProfileStore — профиль и режимы

useTodayStore — выбор параметров и текущая карточка

useWorkoutSessionStore — только текущая тренировка (быстрые действия)

useHistoryStore — история/прогресс (можно грузить из SQLite лениво)

Ключ: текущая тренировка — в store, всё остальное — в SQLite.

8) “Сердце” продукта: алгоритмы (простые правила)
WorkoutPicker (пример логики)

вход: (goal, place, duration, energy, painFlags, equipment)

фильтруем templates по place + duration

если energy низкая → выбираем “бережные/короче/меньше сетов”

если painFlags → исключаем contraindicated упражнения

выдаём 1 вариант + кнопка “другой вариант” (не список из 20)

ProgressionEngine “+1”

если прошлый раз все подходы ✓ → +1 rep в ключевых упражнениях

если отметил “тяжело” → оставить / уменьшить

если “легко” → +вес (если есть) иначе +повторы

AntiDropEngine

минимум: “1 круг” или “5 минут”

streak не ломается сразу: 2 shields/нед

9) MVP план (чтобы быстро выйти и уже обгонять конкурентов)
Sprint 1 (ядро)

Onboarding 60 сек

Today (3 выбора) → Start

Workout Player (автопилот)

Лог “✓ / легче / тяжелее”

SQLite сохранение sessions + set_log

Sprint 2 (то, что даёт преимущество)

Replace exercise (1 тап)

AntiDrop (minimum + shields)

Weekly Review “30 секунд”

Sprint 3 (полировка)

Режим “пост/low energy”

Оборудование “мой зал/мой дом”

Уведомления

10) События аналитики (чтобы понимать удержание)

onboarding_completed

workout_started

set_logged

exercise_replaced

workout_completed (+ isMinimum)

streak_shield_used

weekly_review_opened