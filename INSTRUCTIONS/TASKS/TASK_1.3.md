ROLE: Ты senior RN Expo инженер и дизайнер. Делай UX ясным, визуально богатым и эмоциональным.

CONTEXT FILES (source of truth):
- wireframe.md
- docs/APP_CONTEXT.md
- docs/DOMAIN_RULES.md
- docs/ROUTES.md
- docs/STATE_STORES.md
- docs/DATA_MODEL.md
- CLAUDE.md

TASK (TASK 1.3):
Реализуй экран Today: `app/(tabs)/today.tsx` строго по wireframe.md.
Нужно:
- 3 selector блока (duration 10/20/40, energy low/med/high, place home/gym)
- ссылка “Есть дискомфорт?” → PainCheckSheet (bottom sheet / modal)
- WorkoutCard preview (1 тренировка, без списков)
- кнопка Start → создаёт session и навигирует на `/workout/:sessionId`
- текстовая кнопка “Другой вариант” → переключает preview на другой template (в рамках тех же параметров)

SCOPE:
- Можно создавать/менять файлы в `app/**` и `src/**`.
- Offline-first, без auth.
- WorkoutPicker вынести в `src/domain/WorkoutPicker.ts`.
- Preview должен обновляться при изменении любого selector или painFlags.
- Pain flags должны влиять на preview.
- UI может использовать градиенты, анимации, любые компоненты.

EXPECTED FILES (минимум):
- `app/(tabs)/today.tsx` (экран)
- `src/ui/PillSelector.tsx` (или 3 простых компонента)
- `src/ui/WorkoutCard.tsx`
- `src/ui/PainCheckSheet.tsx` (можно как modal с `Modal` из RN)
- `src/stores/useTodayStore.ts`
- `src/domain/WorkoutPicker.ts`
- (опционально) `src/db/repos/templatesRepo.ts` для чтения templates/items из SQLite
- (если нужно для Start) `src/db/repos/sessionRepo.ts` с `createSession()` возвращающим sessionId

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (5–10 пунктов)

ACCEPTANCE CRITERIA:
- При изменении duration/energy/place preview обновляется (без лагов/крашей).
- PainCheckSheet открывается, сохраняет выбор, закрывается, preview обновляется.
- “Другой вариант” меняет preview на другой template (если есть).
- Start создаёт session (можно minimal: запись в `session` таблицу) и открывает `/workout/:sessionId`.
- Если templates ещё нет (пустая БД) — показать дружелюбное empty state + кнопка “Обновить”.

NOTES:
- Не пихай бизнес-логику в UI: picker и правила — в domain, чтение — в repo, UI только отображает.
- Используй `router.push({ pathname: '/workout/[sessionId]', params: { sessionId } })` или эквивалент для Expo Router.
- Дизайн без ограничений — приветствуются градиенты, богатая типографика, анимации.