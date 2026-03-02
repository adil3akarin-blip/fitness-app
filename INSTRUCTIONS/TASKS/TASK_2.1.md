ROLE: Ты senior RN Expo инженер. Реализуй Replace Exercise устойчиво, data-driven, без новых зависимостей.

CONTEXT FILES (source of truth):
- APP_CONTEXT.md
- DOMAIN_RULES.md (SubstitutionEngine rules)
- DATA_MODEL.md
- ROUTES.md
- STATE_STORES.md
- wireframe.md
- TASKS.md
- CLAUDE.md

TASK (2.1 Replace Exercise — 1 tap):
Добавь замену упражнения во время активной сессии:
- В Workout Player должен быть action “Заменить упражнение”
- Открывается sheet/modal со списком до 3 вариантов замен + кнопка “Ещё варианты”
- Выбор замены:
  1) обновляет текущий `steps[]` в `useWorkoutSessionStore`
  2) сохраняет это изменение так, чтобы при повторном открытии sessionId замена сохранялась
  3) учитывает constraints: place, equipment (если есть), painFlags (минимум: исключать противопоказанные по тегам)

SCOPE:
- Можно менять/создавать файлы в `app/workout/**`, `src/stores/**`, `src/domain/**`, `src/db/**`, `src/ui/**`.
- Не добавляй новые UI библиотеки. Используй `Modal`/`Pressable`/`View` и т.п.
- Offline-first, без auth.
- Если нет полноценного equipment profile — сделай интерфейс и fallback поведение.

IMPLEMENTATION REQUIREMENTS (важно):
1) Domain:
   - Создай `src/domain/SubstitutionEngine.ts`:
     - `getReplacements({ exerciseId, stepsContext, constraints }) -> Exercise[] (max 3, plus cursor for “more”)`
     - Алгоритм:
       - приоритет: substitutions map (если есть) → иначе поиск по pattern/muscle_group/equipment_tags
       - исключать варианты с contraindication_tags, конфликтующими с painFlags
2) Persistence:
   - Добавь хранение замен в БД.
   - Вариант A (рекомендуется, простой и надёжный):
     - новая таблица `session_exercise_override`
       - id (TEXT PK)
       - session_id (TEXT)
       - original_exercise_id (TEXT)
       - new_exercise_id (TEXT)
       - created_at (TEXT ISO)
     - repo: `sessionOverrideRepo`
   - При загрузке сессии (TASK 1.4) применяй overrides к steps.
3) UI:
   - Создай `src/ui/ReplaceExerciseSheet.tsx` (Modal/Bottom sheet style):
     - Header: “Заменить на:”
     - List: 3 items максимум, у каждого [Выбрать]
     - Secondary: “Ещё варианты”
   - В `workout/[sessionId].tsx` добавь кнопку/линк “Заменить упражнение” и открытие sheet.
4) Store:
   - В `useWorkoutSessionStore` добавь:
     - `openReplace() / closeReplace()` (или state `replaceOpen`)
     - `loadReplacements()` (calls SubstitutionEngine)
     - `applyReplacement(originalId, replacementId)`:
       - обновляет steps в памяти
       - пишет override в БД
       - обновляет replacements список/закрывает sheet
5) Edge cases:
   - Если replacements пустой → показать “Нет подходящих замен” + “Закрыть”
   - Если override уже есть → показывать актуальные варианты относительно нового упражнения (или запретить повторную замену в MVP, но явно)

OUTPUT FORMAT (обязательно):
1) Короткий план (5–10 строк)
2) Patch-style изменения по файлам (создать/изменить)
3) В конце: manual test checklist (8–12 пунктов)

ACCEPTANCE CRITERIA:
- В Workout Player можно открыть Replace sheet и выбрать замену.
- После замены текущая сессия продолжается без поломок cursor/логов.
- Перезапуск приложения → открытие того же sessionId сохраняет замену (override применяется).
- При painFlags варианты с contraindication исключаются (минимум: back/knee/shoulder).
- Максимум 3 варианта + “Ещё варианты” (можно простое “следующие 3”).
- Никаких новых зависимостей, всё работает оффлайн на iOS/Android.

NOTES:
- Если миграции уже сделаны (TASK 1.1), добавь новую миграцию для `session_exercise_override`.
- Старайся, чтобы домен был детерминированным и тестируемым (по возможности добавь 1–2 теста на SubstitutionEngine).