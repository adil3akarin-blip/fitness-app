ROLE: Ты senior RN Expo инженер и домен-архитектор. Реализуй AntiDrop (Minimum + Shields) надёжно и детерминированно.

CONTEXT FILES (source of truth):
- docs/APP_CONTEXT.md
- docs/DOMAIN_RULES.md (AntiDropEngine rules)
- docs/DATA_MODEL.md (tables: session, streak, user_profile)
- docs/ROUTES.md
- docs/STATE_STORES.md
- docs/TASKS.md
- wireframe.md
- CLAUDE.md

TASK (2.2 AntiDrop — Minimum + Shields):
Добавь систему “не срываться”:
1) **Minimum mode**: пользователь может включить “Минимум на сегодня (5–10 минут)” во время сессии.
   - session.is_minimum = 1
   - minimum-сессия засчитывается как выполненная и влияет на стрик так же, как обычная.
2) **Shields**: 2 страховки в неделю, чтобы стрик не ломался при пропусках.
   - shields обновляются раз в неделю
   - если между `last_completed_date` и сегодняшней датой есть пропущенные дни, они могут быть “покрыты” shields
   - если shields не хватает → стрик сбрасывается (start from 1 при выполненной тренировке сегодня)

ВАЖНО: Реализация должна работать offline-first и не зависеть от push/cron. Допустимо считать “пропуски” лениво — при следующем открытии приложения или при следующей завершённой тренировке.

SCOPE:
- Можно менять/создавать файлы в `src/domain/**`, `src/db/**`, `src/stores/**`, `app/**`, `src/ui/**`.
- Не добавляй новые зависимости.
- Используй существующую таблицу `streak` из DATA_MODEL.md (current, shields_left, week_anchor, last_completed_date).
- Если нужно — добавь миграцию только если действительно не хватает полей (желательно без миграции).

IMPLEMENTATION REQUIREMENTS (важно):
A) Domain:
- Создай `src/domain/AntiDropEngine.ts`:
  - `computeStreakUpdate({ nowDate, lastCompletedDate, currentStreak, shieldsLeft })`
  - Логика:
    1) Если lastCompletedDate == today → ничего не менять (idempotent)
    2) Если lastCompletedDate == yesterday → currentStreak + 1
    3) Если gapDays > 1:
       - missingDays = gapDays - 1
       - если shieldsLeft >= missingDays:
           shieldsLeft -= missingDays
           currentStreak = currentStreak + 1   (за сегодняшнюю тренировку)
         иначе:
           currentStreak = 1
           shieldsLeft = max(0, shieldsLeft - missingDays) (или оставить 0; объясни в комментарии)
    4) Если currentStreak == 0 и тренировка сегодня выполнена → currentStreak = 1
  - Вернуть: `{ nextStreak, nextShieldsLeft, usedShields, nextLastCompletedDate }`
- Добавь `getWeekAnchor(now)` (ISO yyyy-mm-dd) с привязкой к началу недели (например Monday) для weekly reset shields.

B) DB:
- `streakRepo`:
  - `getOrCreateLocalStreak()` (создаёт запись 'local', если нет)
  - `resetWeeklyShieldsIfNeeded(now)`:
     - если week_anchor не совпадает с текущим anchor → shields_left=2, week_anchor обновить
  - `applyWorkoutCompleted(now)`:
     - внутри транзакции: resetWeeklyShieldsIfNeeded → computeStreakUpdate → update streak row
- `sessionRepo`:
  - добавить/обновить методы:
    - `setMinimum(sessionId, isMinimum)`
    - `markCompleted(sessionId, completed=1)` (если ещё нет)
- Убедись, что операции записи идут в транзакциях там, где нужно.

C) Store integration:
- `useWorkoutSessionStore`:
  - добавить action `toggleMinimumMode(on)`:
    - выставляет локальный флаг `isMinimum`
    - пишет `session.is_minimum` через repo
    - (опционально) может сократить steps (TODO), но минимум обязателен: **сам факт is_minimum**
  - `finishSession()`:
    - помечает session.completed=1
    - вызывает `streakRepo.applyWorkoutCompleted(today)`
- `useTodayStore` или `useProfileStore`:
  - загрузка `streak` (current + shields_left) для отображения в Today (как минимум — данные доступны в store)

D) UI changes (минимально, но должно работать):
- В `app/workout/[sessionId].tsx` (или menu sheet) добавь пункт:
  - “Включить минимум на сегодня”
- В Today header показывай:
  - “Стрик: X” и “Страховки: Y”
  (если у тебя уже есть заголовок — просто подключи данные)

EDGE CASES:
- Если streak row отсутствует → создаётся автоматически
- Если shields_left отрицательный → clamp to 0
- Повторный вызов `applyWorkoutCompleted` в тот же день не должен инкрементить стрик второй раз
- Неделя сменилась → shields reset до 2
- Все расчёты дат должны быть по “date-only” (yyyy-mm-dd), без времени (во избежание багов)

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (10–14 пунктов)
4) Если где-то TODO — пометь явно, но функционал AntiDrop должен быть рабочим

ACCEPTANCE CRITERIA:
- Minimum mode выставляет `session.is_minimum=1` и такая тренировка засчитывается для стрика.
- Streak:
  - вчера тренировка была, сегодня сделал → streak +1
  - пропустил 1 день, shields >=1, сделал сегодня → streak не сбрасывается, shields уменьшается
  - пропустил 3 дня, shields недостаточно, сделал сегодня → streak = 1
- Shields обновляются раз в неделю (anchor Monday).
- Повторный запуск приложения не ломает расчёты (idempotent).
- Всё работает оффлайн на iOS/Android.