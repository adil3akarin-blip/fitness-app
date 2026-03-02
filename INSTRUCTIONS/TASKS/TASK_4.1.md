## TASK 4.1 — Today Screen UX Polish: Live Streak, Continue Banner, Welcome-Back State

### Зачем
`today.tsx` — сердце продукта. Сейчас стрик-чип жёстко показывает `0` (не читает из стора), нет баннера "Продолжить тренировку" при незавершённой сессии, нет состояния "Привет, ты вернулся!" после пропуска. Это самые болезненные UX-дыры в daily-use flow.

### Зависимости
- TASK 2.2 (AntiDropEngine + streakRepo) ✅
- TASK 2.4 (checkActiveSession, SessionCursorEngine) ✅
- TASK 3.3 (useProfileStore с именем пользователя) ✅

---

### Что делаем

#### A) Живой стрик-чип
- `today.tsx` вызывает `refreshStreak()` при монтировании (сейчас не вызывает)
- `streakChip` читает из `useTodayStore(s => s.streak)`
- Анимация: при первой загрузке streak > 0 — micro-pulse на чип (Reanimated spring)
- При streak === 0 — chip показывает `0 🔥` спокойно (без акцента)
- При streak >= 7 — chip подсвечивается акцентным цветом (lime glow)

#### B) "Continue Workout" баннер
- `today.tsx` вызывает `checkActiveSession()` при монтировании
- Если `activeSessionId !== null` — показать баннер ВЫШЕ карточки тренировки:
  ```
  ┌──────────────────────────────────────┐
  │ ⚡ У тебя незавершённая тренировка   │
  │     [Продолжить →]                   │
  └──────────────────────────────────────┘
  ```
- Нажатие: `router.push('/workout/[sessionId]')` с `activeSessionId`
- Стиль: cyan border, subtle glow, FadeInDown анимация
- Когда баннер показан — карточку "Тренировка дня" скрывать или dimmed (не убирать полностью)

#### C) Welcome-back состояние
- Если streak === 0 AND last session > 3 дней назад → показать supportive message в header:
  `"Рады снова видеть тебя 👋"` вместо обычного дня
- Если сегодня уже есть completed сессия → hero состояние: `"Сегодня сделано ✅"` с малым streak chip
- Логика через `useTodayStore` + `sessionRepo.getSessionsInRange(today, today)`

#### D) Место/энергия из профиля по умолчанию
- При первом монтировании: если `profile.default_place` !== текущего selection.place → синхронизировать
- Fasting mode активен → энергия по умолчанию `'low'` (если пользователь не менял вручную)

---

### Выход (файлы)
- `app/(tabs)/today.tsx` — обновлён: streak, continue banner, welcome-back, profile defaults
- `src/stores/useTodayStore.ts` — добавить `todayCompleted: boolean`, `checkTodayCompleted()`
- `src/db/repos/sessionRepo.ts` — `getTodayCompletedSession()` (уже есть `getSessionsInRange`, адаптировать)

---

### DoD
- Стрик-чип показывает реальное значение из DB
- При незавершённой сессии — баннер виден, нажатие ведёт в тренировку
- После пропуска 3+ дней — мягкое приветствие
- Если сегодня уже тренировался — заголовок "Сделано" с зелёным акцентом
- Профиль place/fasting синхронизируется в selection при входе
- TypeScript 0 errors, все существующие тесты зелёные

---

### Manual Test Checklist
1. Запустить, стрик-чип показывает актуальное значение (не 0 при наличии стрика)
2. Начать тренировку, выйти на Today → баннер "Продолжить" виден
3. Нажать баннер → попадаешь в тренировку на том же шаге
4. Завершить тренировку → на Today показывается "Сегодня сделано"
5. Сменить default_place в Settings → открыть Today → selection обновился
6. Включить fasting mode → энергия по умолчанию low
