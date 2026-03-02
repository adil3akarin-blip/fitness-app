import type { Cursor, WorkoutStep } from '@/src/stores/useWorkoutSessionStore';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, SlideInLeft } from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { colors, radius, shadows, spacing } from './tokens';

type Props = {
  step: WorkoutStep;
  cursor: Cursor;
  totalExercises: number;
  onDone: () => void;
  onEasier: () => void;
  onHarder: () => void;
};

export function WorkoutPlayerStep({
  step,
  cursor,
  totalExercises,
  onDone,
  onEasier,
  onHarder,
}: Props) {
  return (
    <Animated.View
      key={`${cursor.exerciseIndex}-${cursor.setIndex}`}
      entering={SlideInLeft.duration(280).springify()}
      style={styles.container}
    >
      {/* Step breadcrumb */}
      <Animated.View entering={FadeInDown.duration(200).delay(50)} style={styles.breadcrumb}>
        <View style={styles.breadcrumbChip}>
          <Text style={styles.breadcrumbText}>
            УПРАЖНЕНИЕ  {cursor.exerciseIndex + 1}/{totalExercises}
          </Text>
        </View>
        {step.isPrimary && (
          <View style={styles.primaryChip}>
            <Text style={styles.primaryChipText}>★ KEY</Text>
          </View>
        )}
      </Animated.View>

      {/* Exercise name — hero */}
      <Animated.Text
        entering={FadeInDown.duration(280).delay(80)}
        style={styles.exerciseName}
      >
        {step.exerciseName}
      </Animated.Text>

      {/* Set + target row */}
      <Animated.View entering={FadeInDown.duration(280).delay(140)} style={styles.metaRow}>
        <View style={styles.setCard}>
          <Text style={styles.setNum}>{cursor.setIndex + 1}</Text>
          <Text style={styles.setOf}>/ {step.setsPlan}</Text>
          <Text style={styles.setLabel}>подход</Text>
        </View>

        <View style={styles.targetCard}>
          <Text style={styles.targetLabel}>ЦЕЛЬ</Text>
          <Text style={styles.targetValue}>{step.repsMin}–{step.repsMax}</Text>
          <Text style={styles.targetUnit}>повторов</Text>
        </View>
      </Animated.View>

      {/* Action buttons */}
      <Animated.View entering={FadeInUp.duration(300).delay(180)} style={styles.actions}>
        <PressableScale onPress={onDone} haptic="medium" style={styles.actionWrap}>
          <View style={styles.doneBtn}>
            <Text style={styles.doneBtnText}>✓  СДЕЛАЛ</Text>
          </View>
        </PressableScale>

        <View style={styles.secondaryRow}>
          <PressableScale onPress={onEasier} haptic="light" style={styles.secondaryWrap}>
            <View style={styles.easierBtn}>
              <Text style={styles.easierBtnText}>↔</Text>
              <Text style={styles.secondaryLabel}>Легче</Text>
            </View>
          </PressableScale>

          <PressableScale onPress={onHarder} haptic="light" style={styles.secondaryWrap}>
            <View style={styles.harderBtn}>
              <Text style={styles.harderBtnText}>↗</Text>
              <Text style={styles.harderLabel}>Тяжелее</Text>
            </View>
          </PressableScale>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.md,
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  breadcrumbChip: {
    backgroundColor: colors.surfaceHigh,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  breadcrumbText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 1.5,
  },
  primaryChip: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderAccent,
  },
  primaryChipText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: 1,
  },
  exerciseName: {
    fontSize: 34,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.8,
    lineHeight: 40,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  setCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  setNum: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 38,
  },
  setOf: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textMuted,
    lineHeight: 38,
    alignSelf: 'flex-end',
  },
  setLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    alignSelf: 'flex-end',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  targetCard: {
    flex: 1,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderAccent,
    ...shadows.accent,
    gap: 2,
  },
  targetLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.accentDim,
    letterSpacing: 2,
  },
  targetValue: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  targetUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.accentDim,
    letterSpacing: 0.3,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  actionWrap: {
    width: '100%',
  },
  doneBtn: {
    backgroundColor: colors.accent,
    height: 64,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.accent,
  },
  doneBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 2.5,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryWrap: {
    flex: 1,
  },
  easierBtn: {
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  easierBtnText: {
    fontSize: 18,
    color: colors.accent2,
  },
  harderBtn: {
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  harderBtnText: {
    fontSize: 18,
    color: colors.warning,
  },
  secondaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
  harderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
});
