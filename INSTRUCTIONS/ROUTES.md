# ROUTES — Expo Router navigation map (MVP)

## Навигация
- Bottom Tabs: Today / Progress / Settings
- Stack/Modal поверх Tabs:
  - Onboarding flow
  - Workout session player

---

## Routes (Expo Router)

### Tabs group
- `app/(tabs)/today.tsx`
  - Purpose: главный экран “что делать сегодня”
  - Inputs: profile (goal/place/days), todaySelection(time/energy/place/painFlags)
  - Outputs (events):
    - `workout_started(sessionId)`
    - `pain_flags_changed`
    - `today_selection_changed`

- `app/(tabs)/progress.tsx`
  - Purpose: “неделя в 30 секунд”
  - Inputs: sessions history + streak
  - Outputs:
    - `weekly_review_opened`
    - (optional) navigate to history later

- `app/(tabs)/settings.tsx`
  - Purpose: профиль + режимы + оборудование
  - Inputs/Outputs:
    - update profile (goal/place/days)
    - toggle fasting/low-energy mode
    - equipment profile changes

---

### Onboarding stack
- `app/onboarding/index.tsx` (Welcome)
- `app/onboarding/goal.tsx`
- `app/onboarding/place.tsx`
- `app/onboarding/schedule.tsx`
  - End: navigate to `/(tabs)/today`

Rules:
- On first launch (no profile) → redirect to onboarding
- Onboarding 60 секунд, минимум вопросов

---

### Workout session stack
- `app/workout/[sessionId].tsx`
  - Purpose: Autopilot player для активной сессии
  - Inputs:
    - sessionId (route param)
    - session state (current step, logs)
  - Outputs:
    - `set_logged(action)`
    - `exercise_replaced`
    - `workout_completed(isMinimum)`
    - `workout_abandoned`

Optional modal/sheet patterns:
- PainCheckSheet: from Today
- ReplaceExerciseSheet: from Workout Player
- MenuSheet: from Workout Player (minimum/skip/finish)

---

## Navigation rules (UX)
- Today → Start всегда создаёт session и открывает `/workout/:sessionId`
- Back из Workout Player:
  - если сессия не завершена → спросить “выйти/продолжить” (минимально)
- Completion → CTA: “Сохранить и выйти” → возвращает в Today