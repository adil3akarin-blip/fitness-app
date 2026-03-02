ROLE: Ты senior RN Expo инженер и дизайнер. Делай Autopilot стабильным и визуально впечатляющим.

CONTEXT FILES (source of truth):
- wireframe.md
- docs/APP_CONTEXT.md
- docs/DOMAIN_RULES.md
- docs/ROUTES.md
- docs/STATE_STORES.md
- docs/DATA_MODEL.md
- CLAUDE.md

TASK (TASK 1.4):
Реализуй Workout Player (Autopilot):
- Экран `app/workout/[sessionId].tsx`
- Zustand store `useWorkoutSessionStore`
- UI по wireframe.md: упражнение/подход/цель + кнопки ✓ / легче / тяжелее
- Rest timer (простая реализация)
- Переходы по сетам/упражнениям до завершения
- Completion screen (можно как отдельный экран/состояние внутри того же)

SCOPE:
- Можно создавать/менять файлы в `app/**` и `src/**`.
- Offline-first, без auth.
- SQLite логирование: session и set_log (action done/easier/harder). Цифры опциональны.
- Replace Exercise и Minimum mode — оставь TODO-интерфейсы для Sprint 2.
- UI без ограничений: градиенты, анимации, богатая типографика приветствуются.

EXPECTED FILES (минимум):
- `app/workout/[sessionId].tsx`
- `src/stores/useWorkoutSessionStore.ts`
- `src/ui/WorkoutPlayerStep.tsx` (или inline, но лучше компонент)
- `src/ui/RestTimerBar.tsx`
- `src/ui/CompletionScreen.tsx`
- `src/db/repos/sessionRepo.ts` (getSession, markCompleted)
- `src/db/repos/setLogRepo.ts` (insertSetLog)
- `src/db/repos/templateRepo.ts` (getTemplateWithItems) или эквивалент, чтобы загрузить steps

REQUIRED BEHAVIOR:
1) При входе по sessionId:
   - загрузить session из SQLite
   - по session.template_id загрузить template_items + exercise names
   - собрать `steps[]` для проигрывателя
2) Кнопки:
   - ✓ / легче / тяжелее → создают запись в `set_log` (sessionId, exerciseId, setIndex, action, createdAt)
   - двигают cursor: сначала следующий set, потом следующее упражнение
3) Rest timer:
   - после нажатия ✓/легче/тяжелее показать таймер отдыха (restSec из текущего шага)
   - кнопки Start/Pause
   - по завершению таймера автоматически открыть следующий set (можно optional)
4) Завершение:
   - когда закончены все steps/sets → показать Completion screen
   - `finishSession()` отмечает session.completed=1, сохраняет duration_min (если есть)
   - после “Сохранить и выйти” → `router.replace('/(tabs)/today')`

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (5–10 пунктов)

ACCEPTANCE CRITERIA:
- Можно пройти сессию от начала до конца без краша.
- На каждом клике ✓/легче/тяжелее: cursor двигается корректно, запись в `set_log` создаётся.
- При перезапуске приложения и повторном входе в sessionId: состояние можно восстановить (минимум: показывать шаги и прошлые логи).
- Completion screen появляется корректно, “Сохранить и выйти” возвращает на Today.
- Если sessionId не найден → показать friendly error + кнопка “Назад”.

NOTES:
- Не пихай доменную логику в UI: cursor/advance в store.
- Таймер на `setInterval` + cleanup.
- TODO для ReplaceExerciseSheet и Minimum mode (Sprint 2).
- Дизайн без ограничений: мощные анимации, progress-ring, эффектные переходы.