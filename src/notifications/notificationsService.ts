/**
 * TASK 4.2 — Notifications Service
 *
 * SETUP REQUIRED: Run `npx expo install expo-notifications` to enable scheduling.
 * Until then, schedule/cancel are no-ops (permissions + persistence still work).
 *
 * Usage:
 *   const granted = await requestPermissions();
 *   await scheduleWorkoutReminder({ enabled: true, hour: 9, minute: 0, days: [1,3,5] });
 *   await cancelWorkoutReminder();
 */

import { logger } from '@/src/core/logger';
import { queryFirst, run } from '@/src/db/client';

// ─── Types ────────────────────────────────────────────────────────────────────

export type NotificationSchedule = {
  enabled: boolean;
  hour: number;   // 0–23
  minute: number; // 0–59
  days: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
};

// ─── Notification copy pool ───────────────────────────────────────────────────

const REMINDER_MESSAGES = [
  { title: 'Время тренировки 💪', body: 'Даже 10 минут засчитываются. Поехали?' },
  { title: 'Стрик ждёт тебя 🔥', body: 'Пропуск сегодня — но минимум тоже считается.' },
  { title: 'Твоя тренировка готова ⚡', body: 'Всё настроено. Нужен только ты.' },
  { title: 'Не ломай серию 🎯', body: 'Один подход лучше, чем ни одного.' },
];

function pickMessage(): { title: string; body: string } {
  return REMINDER_MESSAGES[Math.floor(Math.random() * REMINDER_MESSAGES.length)];
}

// ─── Persistence (stored in user_profile.notification_schedule) ──────────────

export async function saveSchedule(schedule: NotificationSchedule): Promise<void> {
  await run(
    `UPDATE user_profile SET notification_schedule = ? WHERE id = 'local'`,
    [JSON.stringify(schedule)],
  );
}

export async function loadSchedule(): Promise<NotificationSchedule | null> {
  const row = await queryFirst<{ notification_schedule: string | null }>(
    `SELECT notification_schedule FROM user_profile WHERE id = 'local'`,
  );
  if (!row?.notification_schedule) return null;
  try {
    return JSON.parse(row.notification_schedule) as NotificationSchedule;
  } catch {
    return null;
  }
}

// ─── Permissions ─────────────────────────────────────────────────────────────

/**
 * Request push notification permissions.
 * Returns true if granted, false if denied or expo-notifications not installed.
 */
export async function requestPermissions(): Promise<boolean> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Notifications = require('expo-notifications');
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch (e) {
    logger.warn('notifications', 'expo-notifications not installed; run: npx expo install expo-notifications');
    return false;
  }
}

// ─── Schedule ─────────────────────────────────────────────────────────────────

const NOTIFICATION_ID_PREFIX = 'workout_reminder_';

/**
 * Schedule weekly workout reminders for each enabled day.
 * Persists the schedule to SQLite regardless of whether expo-notifications is installed.
 */
export async function scheduleWorkoutReminder(schedule: NotificationSchedule): Promise<void> {
  await saveSchedule(schedule);

  if (!schedule.enabled || schedule.days.length === 0) {
    await cancelWorkoutReminder();
    return;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Notifications = require('expo-notifications');

    // Cancel existing reminders first
    for (const day of [0, 1, 2, 3, 4, 5, 6]) {
      try {
        await Notifications.cancelScheduledNotificationAsync(`${NOTIFICATION_ID_PREFIX}${day}`);
      } catch { /* ignore */ }
    }

    // Schedule one notification per enabled day of the week
    for (const day of schedule.days) {
      const msg = pickMessage();
      await Notifications.scheduleNotificationAsync({
        identifier: `${NOTIFICATION_ID_PREFIX}${day}`,
        content: {
          title: msg.title,
          body: msg.body,
          sound: true,
        },
        trigger: {
          weekday: day === 0 ? 1 : day + 1, // expo uses 1=Sun..7=Sat
          hour: schedule.hour,
          minute: schedule.minute,
          repeats: true,
        },
      });
    }

    logger.info('notifications', `Scheduled reminders for days: ${schedule.days.join(',')}`);
  } catch (e) {
    logger.warn('notifications', 'Scheduling skipped (expo-notifications not installed)', e);
  }
}

/**
 * Cancel all scheduled workout reminders.
 */
export async function cancelWorkoutReminder(): Promise<void> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Notifications = require('expo-notifications');
    for (const day of [0, 1, 2, 3, 4, 5, 6]) {
      try {
        await Notifications.cancelScheduledNotificationAsync(`${NOTIFICATION_ID_PREFIX}${day}`);
      } catch { /* ignore */ }
    }
    logger.info('notifications', 'All reminders cancelled');
  } catch (e) {
    logger.warn('notifications', 'Cancel skipped (expo-notifications not installed)', e);
  }
}

/**
 * Get the currently persisted schedule (from SQLite).
 */
export async function getSchedule(): Promise<NotificationSchedule | null> {
  return loadSchedule();
}
