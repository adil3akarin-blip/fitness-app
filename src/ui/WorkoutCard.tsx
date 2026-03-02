import type { WorkoutPreview } from '@/src/domain/WorkoutPicker';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { colors, radius, shadows, spacing } from './tokens';

type Props = {
  preview: WorkoutPreview;
  onStart: () => void;
  onAlternative: () => void;
  loading?: boolean;
};

const MUSCLE_LABELS: Record<string, string> = {
  chest: 'Грудь',
  back: 'Спина',
  legs: 'Ноги',
  shoulders: 'Плечи',
  arms: 'Руки',
  core: 'Пресс',
  full: 'Всё тело',
};

export function WorkoutCard({ preview, onStart, onAlternative, loading }: Props) {
  const focusText = preview.focusMuscles
    .map((m) => MUSCLE_LABELS[m] ?? m)
    .slice(0, 3)
    .join(' · ');

  return (
    <Animated.View entering={FadeInDown.duration(350).springify()} style={styles.card}>
      {/* Accent top stripe */}
      <View style={styles.accentBar} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleWrap}>
          <Text style={styles.cardTitle}>{preview.title}</Text>
          <Text style={styles.focus}>{focusText}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeNum}>{preview.exercises.length}</Text>
          <Text style={styles.badgeLabel}>упр</Text>
        </View>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statChip}>
          <Text style={styles.statNum}>{preview.workMin}</Text>
          <Text style={styles.statUnit}>мин работы</Text>
        </View>
        <View style={styles.statChip}>
          <Text style={styles.statNum}>{preview.restMin}</Text>
          <Text style={styles.statUnit}>мин отдыха</Text>
        </View>
        <View style={[styles.statChip, styles.statChipAccent]}>
          <Text style={[styles.statNum, styles.statNumAccent]}>
            {preview.workMin + preview.restMin}
          </Text>
          <Text style={[styles.statUnit, styles.statUnitAccent]}>мин итого</Text>
        </View>
      </View>

      {/* Exercise list */}
      <View style={styles.exerciseList}>
        {preview.exercises.map((ex, i) => (
          <View key={i} style={styles.exerciseRow}>
            <View style={[styles.indexBadge, ex.isPrimary && styles.indexBadgePrimary]}>
              <Text style={[styles.indexNum, ex.isPrimary && styles.indexNumPrimary]}>
                {i + 1}
              </Text>
            </View>
            <Text style={styles.exerciseName} numberOfLines={1}>{ex.name}</Text>
            <Text style={styles.exerciseMeta}>{ex.setsPlam}×{ex.repsRange}</Text>
          </View>
        ))}
      </View>

      {/* Start CTA */}
      <PressableScale onPress={onStart} haptic="medium" disabled={loading}>
        <View style={[styles.startBtn, loading && styles.btnDisabled]}>
          <Text style={styles.startBtnText}>▶  START</Text>
        </View>
      </PressableScale>

      {/* Alternative */}
      <PressableScale onPress={onAlternative} haptic="light" disabled={loading}>
        <View style={styles.altBtn}>
          <Text style={styles.altBtnText}>↻  Другой вариант</Text>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    paddingBottom: spacing.lg,
    ...shadows.md,
  },
  accentBar: {
    height: 3,
    backgroundColor: colors.accent,
    marginBottom: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  titleWrap: {
    flex: 1,
    gap: spacing.xs,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  focus: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent2,
    letterSpacing: 0.5,
  },
  badge: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderAccent,
    marginLeft: spacing.sm,
  },
  badgeNum: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.accent,
    lineHeight: 22,
  },
  badgeLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.accentDim,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.lg,
  },
  statChip: {
    flex: 1,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statChipAccent: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.borderAccent,
  },
  statNum: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 20,
  },
  statNumAccent: {
    color: colors.accent,
  },
  statUnit: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 2,
    letterSpacing: 0.3,
  },
  statUnitAccent: {
    color: colors.accentDim,
  },
  exerciseList: {
    gap: spacing.xs + 1,
    paddingHorizontal: spacing.lg,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  indexBadge: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  indexBadgePrimary: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.borderAccent,
  },
  indexNum: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
  },
  indexNumPrimary: {
    color: colors.accent,
  },
  exerciseName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
    letterSpacing: 0.1,
  },
  exerciseMeta: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  startBtn: {
    backgroundColor: colors.accent,
    height: 56,
    marginHorizontal: spacing.lg,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.accent,
  },
  btnDisabled: {
    opacity: 0.4,
  },
  startBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 2,
  },
  altBtn: {
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  altBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.accent2,
    letterSpacing: 0.3,
  },
});
