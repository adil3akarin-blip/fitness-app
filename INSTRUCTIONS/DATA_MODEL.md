# DATA_MODEL — SQLite schema (MVP)

Принцип: **offline-first**, без аккаунтов. Всё локально.

## Таблицы

### 1) user_profile
- id (TEXT, PK) — 'local'
- goal (TEXT) — 'strength' | 'hypertrophy' | 'tone'
- default_place (TEXT) — 'home' | 'gym' | 'both'
- days_per_week (INTEGER) — 2..5
- fasting_mode (INTEGER) — 0/1
- created_at (TEXT ISO)

Index: (id)

---

### 2) exercise
- id (TEXT, PK)
- name (TEXT)
- pattern (TEXT) — push|pull|squat|hinge|core|carry
- muscle_group (TEXT) — chest|back|legs|shoulders|arms|core|full
- equipment_tags (TEXT JSON) — ["dumbbell","barbell","machine","bodyweight"]
- contraindication_tags (TEXT JSON) — ["back_sensitive","knee_sensitive","shoulder_sensitive"]
- level (TEXT) — beginner|intermediate

Index: (pattern), (muscle_group)

---

### 3) workout_template
- id (TEXT, PK)
- title (TEXT)
- goal_tag (TEXT)
- place_tag (TEXT) — home|gym|both
- duration_tag (INTEGER) — 10|20|40
- energy_tag (TEXT) — low|med|high|any
- level_tag (TEXT) — beginner|intermediate|any

Index: (place_tag, duration_tag), (goal_tag)

---

### 4) workout_template_items
- id (TEXT, PK)
- template_id (TEXT, FK -> workout_template.id)
- exercise_id (TEXT, FK -> exercise.id)
- order_index (INTEGER)
- sets_plan (INTEGER)
- reps_min (INTEGER)
- reps_max (INTEGER)
- rest_sec (INTEGER)
- is_primary (INTEGER) — 0/1

Index: (template_id), (template_id, order_index)

---

### 5) session
- id (TEXT, PK)
- date (TEXT ISO yyyy-mm-dd)
- template_id (TEXT, FK)
- duration_min (INTEGER)
- place (TEXT) — home|gym
- energy (TEXT) — low|med|high
- pain_flags (TEXT JSON) — ["back"] etc
- completed (INTEGER) — 0/1
- is_minimum (INTEGER) — 0/1
- created_at (TEXT ISO)

Index: (date), (template_id)

---

### 6) set_log
- id (TEXT, PK)
- session_id (TEXT, FK -> session.id)
- exercise_id (TEXT, FK -> exercise.id)
- set_index (INTEGER)
- action (TEXT) — done|easier|harder
- reps (INTEGER, NULL) — optional
- weight (REAL, NULL) — optional
- rpe (REAL, NULL) — optional
- created_at (TEXT ISO)

Index: (session_id), (exercise_id)

---

### 7) streak
- id (TEXT, PK) — 'local'
- current (INTEGER)
- shields_left (INTEGER) — 0..2
- week_anchor (TEXT ISO yyyy-mm-dd) — дата начала недели для обновления shields
- last_completed_date (TEXT ISO yyyy-mm-dd, NULL)

Index: (id)

---

## Миграции
- Все изменения схемы — через миграции (версия схемы в `PRAGMA user_version`)
- Миграции идемпотентны
- Seed данных (exercises/templates) отделить от миграций: `seed.ts`

## Notes
- JSON поля — храним строкой (TEXT), парсим в домене
- Минимизируем JOIN в UI — используем репозитории/кэши