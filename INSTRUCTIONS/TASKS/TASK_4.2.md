## TASK 4.2 — Notifications System (Expo Notifications + Scheduled Reminders)

### Зачем
Архитектура явно упоминает уведомления как часть Settings и MVP. Без напоминаний D1→D7 retention падает — пользователь просто забывает. Expo уже в стеке, `expo-notifications` совместим без новых зависимостей (входит в Expo SDK).

### Зависимости
- TASK 3.3 (settings screen) ✅
- TASK 1.2 (onboarding, profile) ✅
- `expo-notifications` (уже в Expo SDK 54)

---

### Что делаем

#### A) NotificationsService (`src/notifications/notificationsService.ts`)
```ts
export type NotificationSchedule = {
  enabled: boolean;
  hour: number;   // 0–23
  minute: number;
  days: number[]; // 0=вс, 1=пн, ..., 6=сб
};

export async function requestPermissions(): Promise<boolean>
export async function scheduleWorkoutReminder(schedule: NotificationSchedule): Promise<void>
export async function cancelWorkoutReminder(): Promise<void>
export async function getSchedule(): Promise<NotificationSchedule | null>
```

- Использует `expo-notifications` `scheduleNotificationAsync` с `CalendarTriggerInput` (repeat weekly per day)
- Хранит schedule в SQLite (`user_profile.notification_schedule TEXT` — schema v7)
- Текст уведомлений: вариативный (3–4 варианта, случайный выбор при планировании)
  - "Твоя тренировка ждёт — даже 10 минут засчитываются 💪"
  - "Время для тренировки. Стрик не сломан — пока 🔥"
  - "Сегодня лёгкий день? Минимум тоже засчитывается ⚡"

#### B) Schema v7 migration
```sql
ALTER TABLE user_profile ADD COLUMN notification_schedule TEXT;
```

#### C) Settings screen — секция "Напоминания"
Добавить в `settings.tsx` после Equipment:
```
─── Напоминания ────────────────────────
  [Toggle] Напоминание о тренировке
  Время: [08:00] ←→ TimePicker (простой barrel/drum picker)
  Дни: Пн Вт Ср Чт Пт Сб Вс (multiselect chips)
```
- При включении → запрос разрешения → schedule
- При выключении → cancel
- Haptics на toggle

#### D) Onboarding hook
- В `app/onboarding/schedule.tsx` — после выбора дней предложить включить напоминание: "Напомнить в удобное время?" (опционально, можно пропустить)

---

### Выход (файлы)
- `src/notifications/notificationsService.ts`
- `src/db/schema.ts` — SCHEMA_V7
- `src/db/migrations.ts` — v7 entry
- `src/db/repos/profileRepo.ts` — `setNotificationSchedule`, читать в `getProfile`
- `app/(tabs)/settings.tsx` — секция "Напоминания" с toggle + time + days

---

### DoD
- Разрешение запрашивается корректно (не дважды)
- При включении уведомлений — расписание создаётся в системе
- При выключении — уведомления отменяются
- При удалении/переустановке — без краша
- 0 TS errors

---

### Manual Test Checklist
1. Settings → включить напоминание → запрос разрешения
2. Выставить время 9:00 Пн/Ср/Пт → проверить через `expo-notifications` debug
3. Выключить → уведомления отменяются
4. Перезапуск приложения → настройки сохранились
5. Onboarding → предложение напоминания на последнем шаге
