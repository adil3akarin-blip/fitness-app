import { track } from '@/src/analytics/analytics';
import { useProfileStore } from '@/src/stores/useProfileStore';
import { PressableScale } from '@/src/ui/PressableScale';
import { colors, radius, shadows, spacing } from '@/src/ui/tokens';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const DAYS = [2, 3, 4, 5] as const;

const HINTS: Record<number, { text: string; icon: string }> = {
  2: { text: 'Отличный старт — лучше мало, чем ничего', icon: '🌱' },
  3: { text: 'Золотая середина — оптимально для результата', icon: '⚡' },
  4: { text: 'Серьёзный подход — прогресс гарантирован', icon: '🔥' },
  5: { text: 'Максимум — не забывай про восстановление', icon: '💎' },
};

export default function ScheduleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const createProfile = useProfileStore((s) => s.createProfile);

  const handleDone = async () => {
    if (!selected || saving) return;
    setSaving(true);

    const store = useProfileStore.getState() as Record<string, unknown>;
    const goal = (store._onboardGoal as 'strength' | 'hypertrophy' | 'tone') ?? 'tone';
    const place = (store._onboardPlace as 'home' | 'gym' | 'both') ?? 'home';

    try {
      await createProfile({
        goal,
        default_place: place,
        days_per_week: selected,
        fasting_mode: 0,
      });
      track('onboarding_completed', { goal, place, days_per_week: selected });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/(tabs)/today');
    } catch (e) {
      console.error('[onboarding] failed to save profile', e);
      setSaving(false);
    }
  };

  const hint = selected ? HINTS[selected] : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.lg }]}>
      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: '100%' }]} />
      </View>

      <Animated.View entering={FadeInDown.duration(350).delay(80)} style={styles.header}>
        <Text style={styles.stepLabel}>ШАГ 3 ИЗ 3  ·  ПОСЛЕДНИЙ</Text>
        <Text style={styles.title}>Сколько тренировок{'\n'}в неделю?</Text>
      </Animated.View>

      {/* Day grid */}
      <View style={styles.daysGrid}>
        {DAYS.map((d, i) => (
          <Animated.View
            key={d}
            entering={FadeInDown.duration(350).delay(200 + i * 60)}
            style={styles.dayWrap}
          >
            <PressableScale onPress={() => setSelected(d)} haptic="light">
              <View style={[styles.dayBtn, selected === d && styles.dayBtnActive]}>
                <Text style={[styles.dayNum, selected === d && styles.dayNumActive]}>{d}</Text>
                <Text style={[styles.dayLabel, selected === d && styles.dayLabelActive]}>
                  {d === 2 ? 'раза' : d === 5 ? 'раз' : 'раза'}
                </Text>
              </View>
            </PressableScale>
          </Animated.View>
        ))}
      </View>

      {/* Hint card */}
      {hint && (
        <Animated.View entering={FadeInDown.duration(280)} style={styles.hintCard}>
          <Text style={styles.hintIcon}>{hint.icon}</Text>
          <Text style={styles.hintText}>{hint.text}</Text>
        </Animated.View>
      )}

      <View style={{ flex: 1 }} />

      <Animated.View
        entering={FadeInUp.duration(350).delay(500)}
        style={[styles.bottom, { paddingBottom: insets.bottom + spacing.lg }]}
      >
        <PressableScale onPress={handleDone} haptic="medium" disabled={!selected || saving}>
          <View style={[styles.primaryBtn, (!selected || saving) && styles.primaryBtnDisabled]}>
            <Text style={styles.primaryBtnText}>
              {saving ? 'Сохраняю…' : 'Поехали  →'}
            </Text>
          </View>
        </PressableScale>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
  },
  progressTrack: {
    height: 3,
    backgroundColor: colors.surface,
    borderRadius: 2,
    marginBottom: spacing.xl,
    overflow: 'hidden',
  },
  progressFill: {
    height: 3,
    backgroundColor: colors.accent,
    borderRadius: 2,
    ...shadows.accent,
  },
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xl,
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.accentDim,
    letterSpacing: 2,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.8,
    lineHeight: 40,
  },
  daysGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dayWrap: {
    flex: 1,
  },
  dayBtn: {
    height: 88,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dayBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
    ...shadows.accent,
  },
  dayNum: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  dayNumActive: {
    color: colors.accent,
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  dayLabelActive: {
    color: colors.accentDim,
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  hintIcon: {
    fontSize: 24,
  },
  hintText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
    lineHeight: 20,
  },
  bottom: {
    paddingTop: spacing.md,
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    height: 60,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.accent,
  },
  primaryBtnDisabled: {
    opacity: 0.35,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 0.5,
  },
});
