import { track } from '@/src/analytics/analytics';
import { createSession } from '@/src/db/repos/sessionRepo';
import { useProfileStore } from '@/src/stores/useProfileStore';
import { useTodayStore } from '@/src/stores/useTodayStore';
import { PainCheckSheet } from '@/src/ui/PainCheckSheet';
import { PillSelector } from '@/src/ui/PillSelector';
import { PressableScale } from '@/src/ui/PressableScale';
import { colors, radius, shadows, spacing } from '@/src/ui/tokens';
import { WorkoutCard } from '@/src/ui/WorkoutCard';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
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

// ─── Streak Chip with pulse animation ────────────────────────────────────────

function StreakChip({ current, shields }: { current: number; shields: number }) {
  const scale = useSharedValue(1);
  const glow = useSharedValue(0);
  const hasFired = useRef(false);

  useEffect(() => {
    if (current > 0 && !hasFired.current) {
      hasFired.current = true;
      scale.value = withSequence(
        withSpring(1.15, { damping: 8, stiffness: 300 }),
        withSpring(1, { damping: 12, stiffness: 200 }),
      );
      if (current >= 7) {
        glow.value = withRepeat(
          withSequence(withTiming(1, { duration: 800 }), withTiming(0.4, { duration: 800 })),
          -1,
          true,
        );
      }
    }
  }, [current]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    shadowOpacity: current >= 7 ? 0.15 + glow.value * 0.25 : 0,
  }));

  const isHot = current >= 7;

  return (
    <Animated.View style={[styles.streakChip, isHot && styles.streakChipHot, animStyle]}>
      <Text style={styles.streakFire}>🔥</Text>
      <Text style={[styles.streakNum, isHot && styles.streakNumHot]}>{current}</Text>
      {shields > 0 && (
        <Text style={styles.streakShield}>🛡</Text>
      )}
    </Animated.View>
  );
}

// ─── Continue Banner ──────────────────────────────────────────────────────────

function ContinueBanner({ onPress }: { onPress: () => void }) {
  return (
    <Animated.View entering={FadeInDown.duration(300).delay(80)} style={styles.continueBanner}>
      <View style={styles.continueBannerLeft}>
        <Text style={styles.continueBannerIcon}>⚡</Text>
        <View style={styles.continueBannerText}>
          <Text style={styles.continueBannerTitle}>Незавершённая тренировка</Text>
          <Text style={styles.continueBannerSub}>Продолжи с того места, где остановился</Text>
        </View>
      </View>
      <Pressable
        style={styles.continueBannerBtn}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); onPress(); }}
        accessibilityRole="button"
        accessibilityLabel="Продолжить тренировку"
      >
        <Text style={styles.continueBannerBtnText}>Продолжить →</Text>
      </Pressable>
    </Animated.View>
  );
}

// ─── Done-today hero state ────────────────────────────────────────────────────

function TodayDoneHero() {
  return (
    <Animated.View entering={FadeInDown.duration(350).delay(100)} style={styles.doneHero}>
      <Text style={styles.doneHeroEmoji}>✅</Text>
      <Text style={styles.doneHeroTitle}>Сегодня сделано!</Text>
      <Text style={styles.doneHeroSub}>Тренировка засчитана. Стрик растёт.</Text>
    </Animated.View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function TodayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [painSheetVisible, setPainSheetVisible] = useState(false);
  const [starting, setStarting] = useState(false);

  const profile = useProfileStore((s) => s.profile);
  const isHydrated = useProfileStore((s) => s.isHydrated);

  const selection = useTodayStore((s) => s.selection);
  const preview = useTodayStore((s) => s.preview);
  const isLoading = useTodayStore((s) => s.isLoading);
  const streak = useTodayStore((s) => s.streak);
  const activeSessionId = useTodayStore((s) => s.activeSessionId);
  const todayCompleted = useTodayStore((s) => s.todayCompleted);
  const setDuration = useTodayStore((s) => s.setDuration);
  const setEnergy = useTodayStore((s) => s.setEnergy);
  const setPlace = useTodayStore((s) => s.setPlace);
  const setPainFlags = useTodayStore((s) => s.setPainFlags);
  const refreshPreview = useTodayStore((s) => s.refreshPreview);
  const pickAlternative = useTodayStore((s) => s.pickAlternative);
  const refreshStreak = useTodayStore((s) => s.refreshStreak);
  const checkActiveSession = useTodayStore((s) => s.checkActiveSession);
  const checkTodayCompleted = useTodayStore((s) => s.checkTodayCompleted);

  // Sync profile defaults into selection once hydrated
  const profileSynced = useRef(false);
  useEffect(() => {
    if (!isHydrated || !profile || profileSynced.current) return;
    profileSynced.current = true;
    const defaultPlace = profile.default_place === 'gym' ? 'gym' : 'home';
    if (defaultPlace !== selection.place) setPlace(defaultPlace);
    // fasting mode → default low energy (only if user hasn't changed it)
    if (profile.fasting_mode === 1 && selection.energy === 'med') setEnergy('low');
  }, [isHydrated, profile]);

  useEffect(() => {
    refreshPreview();
    refreshStreak();
    checkActiveSession();
    checkTodayCompleted();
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
      track('workout_started', {
        templateId: preview.templateId,
        place: selection.place,
        energy: selection.energy,
        duration: selection.duration,
      });
      router.push({ pathname: '/workout/[sessionId]', params: { sessionId } });
    } catch (e) {
      console.error('[today] start failed', e);
    } finally {
      setStarting(false);
    }
  }, [preview, starting, selection]);

  const handleContinue = useCallback(() => {
    if (!activeSessionId) return;
    router.push({ pathname: '/workout/[sessionId]', params: { sessionId: activeSessionId } });
  }, [activeSessionId, router]);

  const now = new Date();
  const dayName = now.toLocaleDateString('ru-RU', { weekday: 'long' });
  const dayNum = now.getDate();
  const monthName = now.toLocaleDateString('ru-RU', { month: 'long' });
  const hasPain = selection.painFlags.length > 0;

  // Welcome-back: streak is 0 means returning user or new; use subtle copy
  const showWelcomeBack = !todayCompleted && streak !== null && streak.current === 0;
  const currentStreak = streak?.current ?? 0;
  const shieldsLeft = streak?.shields_left ?? 0;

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
            {showWelcomeBack ? (
              <>
                <Text style={styles.headerDay}>Рады снова видеть тебя 👋</Text>
                <Text style={styles.headerDate}>{dayNum} {monthName}</Text>
              </>
            ) : todayCompleted ? (
              <>
                <Text style={styles.headerDay}>{dayName}</Text>
                <Text style={[styles.headerDate, styles.headerDateDone]}>Сегодня сделано ✅</Text>
              </>
            ) : (
              <>
                <Text style={styles.headerDay}>{dayName}</Text>
                <Text style={styles.headerDate}>{dayNum} {monthName}</Text>
              </>
            )}
          </View>
          <StreakChip current={currentStreak} shields={shieldsLeft} />
        </Animated.View>

        {/* Continue banner — highest priority when active session exists */}
        {activeSessionId && !todayCompleted && (
          <ContinueBanner onPress={handleContinue} />
        )}

        {/* Done-today hero — shown above selectors when already trained */}
        {todayCompleted && <TodayDoneHero />}

        {/* Section: Configure */}
        <Animated.View entering={FadeInDown.duration(300).delay(100)} style={styles.section}>
          <Text style={styles.sectionLabel}>
            {todayCompleted ? 'СДЕЛАТЬ ЕЩЁ ОДНУ' : 'НАСТРОЙ ТРЕНИРОВКУ'}
          </Text>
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

        {/* Workout Card — hidden when active session exists (banner takes priority) */}
        {!activeSessionId && (
          <>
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
          </>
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
  headerDateDone: {
    color: colors.accent,
  },
  // ── Streak chip ──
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
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 10,
  },
  streakChipHot: {
    borderColor: colors.borderAccent,
    backgroundColor: colors.accentSoft,
  },
  streakFire: {
    fontSize: 16,
  },
  streakNum: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  streakNumHot: {
    color: colors.accent,
  },
  streakShield: {
    fontSize: 12,
    opacity: 0.7,
  },
  // ── Continue banner ──
  continueBanner: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.accent2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    ...shadows.accent2,
  },
  continueBannerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  continueBannerIcon: {
    fontSize: 22,
  },
  continueBannerText: {
    flex: 1,
    gap: 2,
  },
  continueBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.1,
  },
  continueBannerSub: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
  continueBannerBtn: {
    backgroundColor: colors.accent2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  continueBannerBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 0.2,
  },
  // ── Done hero ──
  doneHero: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
    ...shadows.accent,
  },
  doneHeroEmoji: {
    fontSize: 36,
  },
  doneHeroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: -0.4,
  },
  doneHeroSub: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.accentDim,
    textAlign: 'center',
  },
  // ── Selectors ──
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
  // ── Pain link ──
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
  // ── Loading / empty ──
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
