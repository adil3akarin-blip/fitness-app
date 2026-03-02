import { createSession } from '@/src/db/repos/sessionRepo';
import { useTodayStore } from '@/src/stores/useTodayStore';
import { PainCheckSheet } from '@/src/ui/PainCheckSheet';
import { PillSelector } from '@/src/ui/PillSelector';
import { PressableScale } from '@/src/ui/PressableScale';
import { colors, radius, spacing } from '@/src/ui/tokens';
import { WorkoutCard } from '@/src/ui/WorkoutCard';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const DURATION_OPTS = [
  { value: 10 as const, label: '10 мин' },
  { value: 20 as const, label: '20 мин' },
  { value: 40 as const, label: '40 мин' },
];
const ENERGY_OPTS = [
  { value: 'low' as const, label: 'Низк' },
  { value: 'med' as const, label: 'Средн' },
  { value: 'high' as const, label: 'Высок' },
];
const PLACE_OPTS = [
  { value: 'home' as const, label: '🏠 Дом' },
  { value: 'gym' as const, label: '🏋️ Зал' },
];

export default function TodayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [painSheetVisible, setPainSheetVisible] = useState(false);
  const [starting, setStarting] = useState(false);

  const selection = useTodayStore((s) => s.selection);
  const preview = useTodayStore((s) => s.preview);
  const isLoading = useTodayStore((s) => s.isLoading);
  const setDuration = useTodayStore((s) => s.setDuration);
  const setEnergy = useTodayStore((s) => s.setEnergy);
  const setPlace = useTodayStore((s) => s.setPlace);
  const setPainFlags = useTodayStore((s) => s.setPainFlags);
  const refreshPreview = useTodayStore((s) => s.refreshPreview);
  const pickAlternative = useTodayStore((s) => s.pickAlternative);

  useEffect(() => {
    refreshPreview();
  }, []);

  const handleStart = useCallback(async () => {
    if (!preview || starting) return;
    setStarting(true);
    try {
      const sessionId = await createSession({
        templateId: preview.templateId,
        place: selection.place,
        energy: selection.energy,
        painFlags: selection.painFlags,
      });
      router.push({ pathname: '/workout/[sessionId]', params: { sessionId } });
    } catch (e) {
      console.error('[today] start failed', e);
    } finally {
      setStarting(false);
    }
  }, [preview, starting, selection]);

  const now = new Date();
  const dayName = now.toLocaleDateString('ru-RU', { weekday: 'long' });
  const dayNum = now.getDate();
  const monthName = now.toLocaleDateString('ru-RU', { month: 'long' });
  const hasPain = selection.painFlags.length > 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(280).delay(40)} style={styles.header}>
          <View>
            <Text style={styles.headerDay}>{dayName}</Text>
            <Text style={styles.headerDate}>{dayNum} {monthName}</Text>
          </View>
          <View style={styles.streakChip}>
            <Text style={styles.streakFire}>🔥</Text>
            <Text style={styles.streakNum}>0</Text>
          </View>
        </Animated.View>

        {/* Section: Configure */}
        <Animated.View entering={FadeInDown.duration(300).delay(100)} style={styles.section}>
          <Text style={styles.sectionLabel}>НАСТРОЙ ТРЕНИРОВКУ</Text>
          <View style={styles.selectors}>
            <PillSelector label="Время" options={DURATION_OPTS} value={selection.duration} onChange={setDuration} />
            <PillSelector label="Энергия" options={ENERGY_OPTS} value={selection.energy} onChange={setEnergy} />
            <PillSelector label="Место" options={PLACE_OPTS} value={selection.place} onChange={setPlace} />
          </View>
        </Animated.View>

        {/* Pain link */}
        <Animated.View entering={FadeInDown.duration(280).delay(160)}>
          <PressableScale onPress={() => setPainSheetVisible(true)} haptic="light">
            <View style={[styles.painLink, hasPain && styles.painLinkActive]}>
              <View style={styles.painLinkLeft}>
                <Text style={styles.painLinkIcon}>{hasPain ? '⚠️' : '🩺'}</Text>
                <Text style={[styles.painLinkText, hasPain && styles.painLinkTextActive]}>
                  {hasPain
                    ? `Дискомфорт: ${selection.painFlags.join(', ')}`
                    : 'Есть дискомфорт?'}
                </Text>
              </View>
              <Text style={styles.painLinkArrow}>›</Text>
            </View>
          </PressableScale>
        </Animated.View>

        {/* Workout Card */}
        <Animated.View entering={FadeInDown.duration(320).delay(220)}>
          <Text style={styles.sectionLabel}>ТРЕНИРОВКА ДНЯ</Text>
        </Animated.View>

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator color={colors.accent} size="large" />
            <Text style={styles.loadingText}>Подбираем тренировку…</Text>
          </View>
        ) : preview ? (
          <WorkoutCard
            preview={preview}
            onStart={handleStart}
            onAlternative={pickAlternative}
            loading={starting}
          />
        ) : (
          <Animated.View entering={FadeInDown.duration(300)} style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>Нет подходящих тренировок</Text>
            <Text style={styles.emptyDesc}>Попробуй изменить параметры или сбросить фильтры</Text>
            <PressableScale onPress={refreshPreview} haptic="light">
              <View style={styles.refreshBtn}>
                <Text style={styles.refreshBtnText}>↻  Обновить</Text>
              </View>
            </PressableScale>
          </Animated.View>
        )}
      </ScrollView>

      {/* Pain Sheet */}
      <PainCheckSheet
        visible={painSheetVisible}
        initialFlags={selection.painFlags}
        onApply={setPainFlags}
        onClose={() => setPainSheetVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
  headerDay: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 0.3,
    textTransform: 'capitalize',
  },
  headerDate: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.8,
    lineHeight: 32,
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 2,
  },
  streakFire: {
    fontSize: 16,
  },
  streakNum: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  section: {
    gap: spacing.md,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 2,
    marginBottom: spacing.xs,
  },
  selectors: {
    gap: spacing.md,
  },
  painLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  painLinkActive: {
    borderColor: colors.warning,
    backgroundColor: 'rgba(251, 191, 36, 0.06)',
  },
  painLinkLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  painLinkIcon: {
    fontSize: 16,
  },
  painLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  painLinkTextActive: {
    color: colors.warning,
    fontWeight: '600',
  },
  painLinkArrow: {
    fontSize: 20,
    color: colors.textMuted,
    fontWeight: '300',
  },
  loadingWrap: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMuted,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyIcon: {
    fontSize: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  emptyDesc: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  refreshBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  refreshBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 0.5,
  },
});
