ROLE: Ты senior RN Expo инженер. Делай просто, быстро, без лишних зависимостей.

CONTEXT FILES (source of truth):
- wireframe.md
- INSTRUCTIONS/APP_CONTEXT.md
- INSTRUCTIONS/ROUTES.md
- INSTRUCTIONS/STATE_STORES.md
- INSTRUCTIONS/DATA_MODEL.md
- INSTRUCTIONS/CLAUDE.md

TASK (TASK 1.2):
Реализуй Onboarding flow (60 секунд):
- Welcome → Goal → Place → Schedule
- Сохранение user_profile в SQLite
- Авто-redirect: если профиля нет → onboarding, если есть → tabs (Today)

SCOPE:
- Можно создавать/менять файлы только в `app/onboarding/**`, `app/_layout.tsx` (или минимальная точка навигации), `src/stores/**`, `src/db/**` (только репозиторий профиля, если нужен).
- Без новых библиотек UI.
- Offline-first, без auth/бэкенда.
- Никаких длинных форм и лишних вопросов (строго как в wireframe.md).

EXPECTED FILES / STRUCTURE:
Routes:
- `app/onboarding/index.tsx`  (Welcome)
- `app/onboarding/goal.tsx`
- `app/onboarding/place.tsx`
- `app/onboarding/schedule.tsx`
Redirect logic:
- В `app/_layout.tsx` (или где корректно для Expo Router) добавить guard:
  - если `profile == null` и `isHydrated == true` → replace('/onboarding')
  - если `profile != null` → показывать tabs
Store:
- `src/stores/useProfileStore.ts`
  - state: `profile | null`, `isHydrated`
  - actions: `loadProfile()`, `updateProfile(patch)`, `createProfile(initial)`
DB:
- репозиторий профиля:
  - `src/db/repos/profileRepo.ts` (getProfile, upsertProfile)

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (5–10 пунктов)

ACCEPTANCE CRITERIA:
- На чистой установке: приложение открывается → onboarding welcome.
- Прохожу 3 шага (goal/place/schedule) → сохраняется `user_profile` в SQLite → попадаю на `/(tabs)/today`.
- Перезапускаю приложение → onboarding не показывается (если профиль есть).
- Если удалить профиль из БД (или симулировать отсутствием) → снова показывается onboarding.
- Никаких крашей при быстрых кликах/возвратах.
- Код совместим с Expo (без Node-only API), работает на iOS/Android.

NOTES:
- Используй `router.replace()` вместо push для переходов, чтобы юзер не возвращался “назад” в onboarding.
- UI простой: заголовок + варианты кнопками + primary CTA “Далее/Готово”.
- Текст и структура экранов — строго по wireframe.md.