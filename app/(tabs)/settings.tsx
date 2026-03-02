import { useAnalyticsDebug } from '@/src/analytics/useAnalyticsDebug';
import {
  cancelWorkoutReminder,
  getSchedule,
  requestPermissions,
  scheduleWorkoutReminder,
  type NotificationSchedule,
} from '@/src/notifications/notificationsService';
import { useProfileStore } from '@/src/stores/useProfileStore';
import { useTodayStore } from '@/src/stores/useTodayStore';
import { colors, radius, spacing, typo } from '@/src/ui/tokens';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ─── Constants ────────────────────────────────────────────────────────────────

const GOALS = [
  { value: 'strength', label: 'Сила' },
  { value: 'hypertrophy', label: 'Объём' },
  { value: 'tone', label: 'Тонус' },
] as const;

const PLACES = [
  { value: 'home', label: 'Дома' },
  { value: 'gym', label: 'Зал' },
  { value: 'both', label: 'Оба' },
] as const;

const DAYS_OPTIONS = [2, 3, 4, 5] as const;

const EQUIPMENT_TAGS = [
  'dumbbell', 'barbell', 'kettlebell', 'resistance_band',
  'pull_up_bar', 'bench', 'cable', 'machine', 'trx',
];

const EQUIPMENT_LABELS: Record<string, string> = {
  dumbbell: 'Гантели',
  barbell: 'Штанга',
  kettlebell: 'Гиря',
  resistance_band: 'Резина',
  pull_up_bar: 'Турник',
  bench: 'Скамья',
  cable: 'Кроссовер',
  machine: 'Тренажёры',
  trx: 'TRX',
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
  );
}

function SegmentedRow<T extends string>({
  options,
  value,
  onSelect,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onSelect: (v: T) => void;
}) {
  return (
    <View style={styles.segmentRow}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            style={[styles.segmentBtn, active && styles.segmentBtnActive]}
            onPress={() => {
              Haptics.selectionAsync();
              onSelect(opt.value);
            }}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
          >
            <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function EquipmentSheet({
  visible,
  place,
  selectedTags,
  onClose,
  onSave,
}: {
  visible: boolean;
  place: 'home' | 'gym';
  selectedTags: string[];
  onClose: () => void;
  onSave: (tags: string[]) => void;
}) {
  const [local, setLocal] = useState<string[]>(selectedTags);

  const toggle = (tag: string) => {
    Haptics.selectionAsync();
    setLocal((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.sheetBackdrop} onPress={onClose} />
      <View style={styles.sheetContainer}>
        <View style={styles.sheetHandle} />
        <Text style={styles.sheetTitle}>
          {place === 'home' ? '🏠 Оборудование дома' : '🏋️ Оборудование зала'}
        </Text>
        <View style={styles.tagGrid}>
          {EQUIPMENT_TAGS.map((tag) => {
            const active = local.includes(tag);
            return (
              <Pressable
                key={tag}
                style={[styles.tagChip, active && styles.tagChipActive]}
                onPress={() => toggle(tag)}
              >
                <Text style={[styles.tagText, active && styles.tagTextActive]}>
                  {EQUIPMENT_LABELS[tag] ?? tag}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          style={styles.sheetSaveBtn}
          onPress={() => { onSave(local); onClose(); }}
        >
          <Text style={styles.sheetSaveBtnText}>Сохранить</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const profile = useProfileStore((s) => s.profile);
  const isHydrated = useProfileStore((s) => s.isHydrated);
  const isSaving = useProfileStore((s) => s.isSaving);
  const updateProfile = useProfileStore((s) => s.updateProfile);
  const toggleFastingMode = useProfileStore((s) => s.toggleFastingMode);
  const updateEquipment = useProfileStore((s) => s.updateEquipment);

  const refreshPreview = useTodayStore((s) => s.refreshPreview);

  const [equipmentSheet, setEquipmentSheet] = useState<'home' | 'gym' | null>(null);
  const { events: debugEvents, refresh: refreshDebug } = useAnalyticsDebug();

  const [notifSchedule, setNotifSchedule] = useState<NotificationSchedule>({
    enabled: false,
    hour: 9,
    minute: 0,
    days: [1, 3, 5],
  });

  useEffect(() => {
    getSchedule().then((s) => { if (s) setNotifSchedule(s); });
  }, []);

  const handleNotifToggle = useCallback(async (value: boolean) => {
    Haptics.selectionAsync();
    if (value) {
      const granted = await requestPermissions();
      if (!granted) return;
    }
    const updated = { ...notifSchedule, enabled: value };
    setNotifSchedule(updated);
    if (value) {
      await scheduleWorkoutReminder(updated);
    } else {
      await cancelWorkoutReminder();
    }
  }, [notifSchedule]);

  const handleNotifDayToggle = useCallback(async (day: number) => {
    Haptics.selectionAsync();
    const days = notifSchedule.days.includes(day)
      ? notifSchedule.days.filter((d) => d !== day)
      : [...notifSchedule.days, day].sort();
    const updated = { ...notifSchedule, days };
    setNotifSchedule(updated);
    if (updated.enabled) await scheduleWorkoutReminder(updated);
  }, [notifSchedule]);

  const handleUpdate = useCallback(
    async (patch: Parameters<typeof updateProfile>[0]) => {
      await updateProfile(patch);
      refreshPreview();
    },
    [updateProfile, refreshPreview],
  );

  const handleFasting = useCallback(
    async (value: boolean) => {
      Haptics.selectionAsync();
      await toggleFastingMode(value);
      refreshPreview();
    },
    [toggleFastingMode, refreshPreview],
  );

  const handleEquipmentSave = useCallback(
    async (place: 'home' | 'gym', tags: string[]) => {
      await updateEquipment(place, tags);
    },
    [updateEquipment],
  );

  if (!isHydrated) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>Профиль не найден</Text>
      </View>
    );
  }

  const homeEquipment: string[] = (() => {
    try { return JSON.parse(profile.equipment_profile_home ?? '[]'); } catch { return []; }
  })();
  const gymEquipment: string[] = (() => {
    try { return JSON.parse(profile.equipment_profile_gym ?? '[]'); } catch { return []; }
  })();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.screenLabel}>НАСТРОЙКИ</Text>
          <Text style={styles.screenTitle}>Профиль</Text>
        </View>
        {isSaving && <ActivityIndicator color={colors.accent} size="small" />}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Profile ───────────────────────────────────────── */}
        <SectionHeader title="Цель" subtitle="Влияет на подбор тренировок" />
        <SegmentedRow
          options={GOALS}
          value={profile.goal}
          onSelect={(goal) => handleUpdate({ goal })}
        />

        <SectionHeader title="Место" subtitle="Дом, зал или оба" />
        <SegmentedRow
          options={PLACES}
          value={profile.default_place}
          onSelect={(default_place) => handleUpdate({ default_place })}
        />

        <SectionHeader title="Дней в неделю" subtitle="Плановый объём" />
        <View style={styles.segmentRow}>
          {DAYS_OPTIONS.map((d) => {
            const active = profile.days_per_week === d;
            return (
              <Pressable
                key={d}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                onPress={() => {
                  Haptics.selectionAsync();
                  handleUpdate({ days_per_week: d });
                }}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {d}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* ── Modes ─────────────────────────────────────────── */}
        <View style={styles.divider} />
        <SectionHeader title="Режимы" />

        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleLabel}>⚡ Пост / Low energy</Text>
            <Text style={styles.toggleDesc}>Подбирает более лёгкие тренировки</Text>
          </View>
          <Switch
            value={profile.fasting_mode === 1}
            onValueChange={handleFasting}
            trackColor={{ false: colors.surfaceHigh, true: colors.accentDim }}
            thumbColor={profile.fasting_mode === 1 ? colors.accent : colors.textMuted}
          />
        </View>

        {/* ── Equipment ─────────────────────────────────────── */}
        <View style={styles.divider} />
        <SectionHeader title="Оборудование" subtitle="Помогает точнее подобрать упражнения" />

        <Pressable
          style={styles.equipmentRow}
          onPress={() => setEquipmentSheet('home')}
        >
          <View style={styles.equipmentInfo}>
            <Text style={styles.equipmentLabel}>🏠 Дома</Text>
            <Text style={styles.equipmentValue} numberOfLines={1}>
              {homeEquipment.length > 0
                ? homeEquipment.map((t) => EQUIPMENT_LABELS[t] ?? t).join(', ')
                : 'Не указано'}
            </Text>
          </View>
          <Text style={styles.equipmentChevron}>›</Text>
        </Pressable>

        <Pressable
          style={styles.equipmentRow}
          onPress={() => setEquipmentSheet('gym')}
        >
          <View style={styles.equipmentInfo}>
            <Text style={styles.equipmentLabel}>🏋️ Зал</Text>
            <Text style={styles.equipmentValue} numberOfLines={1}>
              {gymEquipment.length > 0
                ? gymEquipment.map((t) => EQUIPMENT_LABELS[t] ?? t).join(', ')
                : 'Не указано'}
            </Text>
          </View>
          <Text style={styles.equipmentChevron}>›</Text>
        </Pressable>

        {/* ── Notifications ─────────────────────────────── */}
        <View style={styles.divider} />
        <SectionHeader title="Напоминания" subtitle="Не забыть про тренировку" />

        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleLabel}>🔔 Напоминание о тренировке</Text>
            <Text style={styles.toggleDesc}>
              {notifSchedule.enabled
                ? `${String(notifSchedule.hour).padStart(2, '0')}:${String(notifSchedule.minute).padStart(2, '0')} • ${notifSchedule.days.length} дн/нед`
                : 'Выключено'}
            </Text>
          </View>
          <Switch
            value={notifSchedule.enabled}
            onValueChange={handleNotifToggle}
            trackColor={{ false: colors.surfaceHigh, true: colors.accentDim }}
            thumbColor={notifSchedule.enabled ? colors.accent : colors.textMuted}
          />
        </View>

        {notifSchedule.enabled && (
          <>
            <View style={styles.notifDaysRow}>
              {(['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] as const).map((label, day) => {
                const active = notifSchedule.days.includes(day);
                return (
                  <Pressable
                    key={day}
                    style={[styles.notifDayChip, active && styles.notifDayChipActive]}
                    onPress={() => handleNotifDayToggle(day)}
                  >
                    <Text style={[styles.notifDayText, active && styles.notifDayTextActive]}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        {/* ── Dev: Analytics debug ──────────────────────── */}
        {__DEV__ && debugEvents.length > 0 && (
          <>
            <View style={styles.divider} />
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🛠 Events (dev)</Text>
              <Pressable onPress={refreshDebug} style={{ paddingHorizontal: spacing.sm }}>
                <Text style={{ color: colors.accent2, fontSize: 12 }}>↻</Text>
              </Pressable>
            </View>
            {debugEvents.slice(0, 10).map((evt) => (
              <View key={evt.id} style={styles.devEventRow}>
                <Text style={styles.devEventName}>{evt.name}</Text>
                <Text style={styles.devEventTime}>
                  {evt.created_at.slice(11, 19)}
                </Text>
              </View>
            ))}
          </>
        )}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>

      {/* Equipment sheets */}
      {equipmentSheet && (
        <EquipmentSheet
          visible
          place={equipmentSheet}
          selectedTags={equipmentSheet === 'home' ? homeEquipment : gymEquipment}
          onClose={() => setEquipmentSheet(null)}
          onSave={(tags) => handleEquipmentSave(equipmentSheet, tags)}
        />
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    ...typo.body,
    color: colors.error,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  screenLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 2.5,
    marginBottom: 2,
  },
  screenTitle: {
    ...typo.h2,
    color: colors.textPrimary,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  sectionHeader: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    ...typo.bodyBold,
    color: colors.textPrimary,
  },
  sectionSubtitle: {
    ...typo.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: colors.accent,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.textInverse,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  toggleInfo: {
    flex: 1,
    gap: 2,
  },
  toggleLabel: {
    ...typo.bodyBold,
    color: colors.textPrimary,
  },
  toggleDesc: {
    ...typo.caption,
    color: colors.textMuted,
  },
  equipmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  equipmentInfo: {
    flex: 1,
    gap: 2,
  },
  equipmentLabel: {
    ...typo.bodyBold,
    color: colors.textPrimary,
  },
  equipmentValue: {
    ...typo.caption,
    color: colors.textMuted,
  },
  equipmentChevron: {
    fontSize: 22,
    color: colors.textMuted,
    fontWeight: '300',
  },
  // Equipment sheet
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheetContainer: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    backgroundColor: colors.textMuted,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing.md,
  },
  sheetTitle: {
    ...typo.h2,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  tagGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tagChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  tagChipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tagTextActive: {
    color: colors.accent,
  },
  sheetSaveBtn: {
    backgroundColor: colors.accent,
    height: 56,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSaveBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textInverse,
  },
  notifDaysRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  notifDayChip: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDayChipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  notifDayText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
  notifDayTextActive: {
    color: colors.accent,
  },
  devEventRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  devEventName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent2,
    flex: 1,
  },
  devEventTime: {
    fontSize: 11,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
});
