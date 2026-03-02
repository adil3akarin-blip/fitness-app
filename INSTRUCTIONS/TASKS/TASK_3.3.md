ROLE: Ты senior RN Expo инженер. Реализуй Settings как “центр управления профилем” и обеспечь, что изменения реально влияют на Today/Picker. Без новых зависимостей.

CONTEXT FILES (source of truth):
- wireframe.md (Settings)
- docs/APP_CONTEXT.md
- docs/DOMAIN_RULES.md (Picker rules, fasting/low-energy implications)
- docs/DATA_MODEL.md (user_profile)
- docs/ROUTES.md
- docs/STATE_STORES.md
- docs/TASKS.md
- CLAUDE.md

TASK (3.3 Settings — profile/modes/equipment):
Реализуй экран `app/(tabs)/settings.tsx` и полноценную связку ProfileStore ↔ SQLite ↔ Today.
Нужно:
1) Profile section:
   - Goal: strength|hypertrophy|tone
   - Place: home|gym|both
   - Days per week: 2..5
2) Modes section:
   - Toggle “Пост / Low energy mode” (`fasting_mode`)
3) Equipment section (MVP-friendly):
   - “Настроить дом”
   - “Настроить зал”
   (можно простая мультиселект-страница/модалка с equipment tags, без идеального UX)
4) Изменения должны:
   - сохраняться в SQLite
   - обновлять Zustand store
   - влиять на Today preview (WorkoutPicker должен использовать актуальные значения)

SCOPE:
- Можно менять/создавать файлы в `app/**`, `src/stores/**`, `src/db/**`, `src/domain/**`, `src/ui/**`.
- Без новых UI библиотек.
- Offline-first, без auth.

IMPLEMENTATION REQUIREMENTS:
A) Data model
- `user_profile` должен хранить:
  - goal
  - default_place
  - days_per_week
  - fasting_mode (0/1)
  - (optional) equipment_profile_home/equipment_profile_gym как JSON TEXT
Если этих полей нет — добавь миграцию (желательно минимально).

B) Repos
- `profileRepo`:
  - `getProfile()`
  - `upsertProfile(profilePatch)` (частичные обновления)
  - `setFastingMode(value)`
  - `setEquipmentProfile(place, tags[])` (если делаешь equipment)
C) Stores
- `useProfileStore`:
  - state: `profile`, `equipmentProfile`, `isHydrated`, `isSaving`
  - actions:
    - `loadProfile()`
    - `updateProfile(patch)` (optimistic update + persist)
    - `toggleFastingMode(value)`
    - `updateEquipment(place, tags[])`
- После сохранения профиля:
  - триггерить Today preview refresh (или Today сам реагирует на profile change)

D) Domain integration
- `WorkoutPicker` должен учитывать:
  - goal из profile (если не передан напрямую)
  - default_place / both
  - fasting_mode:
    - трактовать как “energy bias”: при fasting_mode=1 снижать агрессивность (например, отдавать предпочтение energy:any/low templates, или уменьшать объем в preview metadata)
  - equipment_profile (если есть): фильтр по exercise equipment tags или простой TODO с интерфейсом

E) UI
- `settings.tsx`:
  - секции как в wireframe:
    - Profile
    - Modes
    - Equipment
  - элементы управления:
    - segmented buttons / radio list / simple buttons
  - состояния:
    - loading (пока loadProfile)
    - saving indicator (optional)
  - “About/Reset” не нужно в MVP

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (10–14 пунктов)

ACCEPTANCE CRITERIA:
- Settings открывается, показывает текущие значения профиля.
- Изменяю Goal/Place/Days → сохраняется в SQLite, значения сохраняются после перезапуска.
- Toggle fasting_mode сохраняется и влияет на подбор/preview (хотя бы через bias/fallback rules).
- Today preview обновляется после изменения профиля (без ручного перезапуска).
- Если equipment реализован:
  - выбираю теги для home/gym → сохраняется JSON → используется/передаётся в picker (минимум интерфейс готов).
- Всё работает оффлайн на iOS/Android, без новых зависимостей.