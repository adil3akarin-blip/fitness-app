import { useWorkoutSessionStore } from '@/src/stores/useWorkoutSessionStore';
import { CompletionScreen } from '@/src/ui/CompletionScreen';
import { PressableScale } from '@/src/ui/PressableScale';
import { RestTimerBar } from '@/src/ui/RestTimerBar';
import { colors, radius, spacing } from '@/src/ui/tokens';
import { WorkoutPlayerStep } from '@/src/ui/WorkoutPlayerStep';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function WorkoutScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const status = useWorkoutSessionStore((s) => s.status);
  const steps = useWorkoutSessionStore((s) => s.steps);
  const cursor = useWorkoutSessionStore((s) => s.cursor);
  const errorMsg = useWorkoutSessionStore((s) => s.errorMsg);
  const restSeconds = useWorkoutSessionStore((s) => s.restSeconds);
  const restRemaining = useWorkoutSessionStore((s) => s.restRemaining);
  const startedAt = useWorkoutSessionStore((s) => s.startedAt);

  const loadSession = useWorkoutSessionStore((s) => s.loadSession);
  const logSet = useWorkoutSessionStore((s) => s.logSet);
  const skipRest = useWorkoutSessionStore((s) => s.skipRest);
  const tickRest = useWorkoutSessionStore((s) => s.tickRest);
  const finishSession = useWorkoutSessionStore((s) => s.finishSession);
  const reset = useWorkoutSessionStore((s) => s.reset);

  const totalSetsCount = useWorkoutSessionStore((s) => s.totalSetsCount);
  const completedSetsCount = useWorkoutSessionStore((s) => s.completedSetsCount);

  useEffect(() => {
    if (sessionId) {
      loadSession(sessionId);
    }
    return () => {
      reset();
    };
  }, [sessionId]);

  const handleAction = useCallback(async (action: 'done' | 'easier' | 'harder') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logSet(action);
  }, [logSet]);

  const handleSaveAndExit = useCallback(async () => {
    await finishSession();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/(tabs)/today');
  }, [finishSession, router]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const currentStep = steps[cursor.exerciseIndex] ?? null;
  const durationMin = startedAt ? Math.round((Date.now() - startedAt) / 60000) : 0;
  const total = totalSetsCount();
  const completed = completedSetsCount();
  const progressPct = total > 0 ? (completed / total) : 0;

  // ── Error ──
  if (status === 'error') {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorText}>{errorMsg ?? 'Ошибка загрузки сессии'}</Text>
        <PressableScale onPress={handleBack} haptic="light">
          <View style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Назад</Text>
          </View>
        </PressableScale>
      </View>
    );
  }

  // ── Loading ──
  if (status === 'loading' || status === 'idle') {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.accent} size="large" />
        <Text style={styles.loadingText}>Загружаем тренировку…</Text>
      </View>
    );
  }

  // ── Completed ──
  if (status === 'completed') {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <CompletionScreen
          setsCompleted={completed}
          totalSets={total}
          durationMin={durationMin}
          onSaveAndExit={handleSaveAndExit}
        />
      </View>
    );
  }

  // ── Active / Resting ──
  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} hitSlop={16} style={styles.headerBackBtn}>
          <Text style={styles.headerBackText}>←</Text>
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>AUTOPILOT</Text>
          <View style={styles.headerProgressPill}>
            <View
              style={[
                styles.headerProgressFill,
                { width: `${progressPct * 100}%` as `${number}%` },
              ]}
            />
          </View>
        </View>

        <View style={styles.headerRight}>
          <Text style={styles.headerCount}>{completed}/{total}</Text>
          {/* TODO: ⋯ menu — Sprint 2 (Minimum mode, skip exercise) */}
        </View>
      </View>

      {/* Main body */}
      <View style={styles.body}>
        {status === 'resting' ? (
          <Animated.View entering={FadeIn.duration(200)} style={styles.restingBody}>
            <View style={styles.restingChip}>
              <Text style={styles.restingChipText}>ОТДЫХ</Text>
            </View>
            <Text style={styles.restingNextLabel}>Следующее упражнение:</Text>
            <Text style={styles.restingNextName}>
              {steps[cursor.exerciseIndex]?.exerciseName ?? ''}
            </Text>
          </Animated.View>
        ) : currentStep ? (
          <WorkoutPlayerStep
            step={currentStep}
            cursor={cursor}
            totalExercises={steps.length}
            onDone={() => handleAction('done')}
            onEasier={() => handleAction('easier')}
            onHarder={() => handleAction('harder')}
          />
        ) : null}
      </View>

      {/* Rest timer */}
      {status === 'resting' && (
        <RestTimerBar
          totalSeconds={restSeconds}
          remaining={restRemaining}
          onTick={tickRest}
          onSkip={skipRest}
        />
      )}
    </View>
  );
}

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
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  errorIcon: {
    fontSize: 40,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.error,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMuted,
  },
  backBtn: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerBackText: {
    fontSize: 18,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  headerCenter: {
    flex: 1,
    gap: spacing.xs,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.accentDim,
    letterSpacing: 2.5,
  },
  headerProgressPill: {
    width: '80%',
    height: 4,
    backgroundColor: colors.surfaceHigh,
    borderRadius: 2,
    overflow: 'hidden',
  },
  headerProgressFill: {
    height: 4,
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
  headerRight: {
    width: 36,
    alignItems: 'center',
  },
  headerCount: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  restingBody: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  restingChip: {
    backgroundColor: colors.accent2Soft,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.accent2,
  },
  restingChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.accent2,
    letterSpacing: 2,
  },
  restingNextLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  restingNextName: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.4,
    textAlign: 'center',
  },
});
