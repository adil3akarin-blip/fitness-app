import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { colors, radius, shadows, spacing } from './tokens';

type Props = {
  setsCompleted: number;
  totalSets: number;
  durationMin?: number;
  isMinimum?: boolean;
  onSaveAndExit: () => void;
};

export function CompletionScreen({
  setsCompleted,
  totalSets,
  durationMin,
  isMinimum,
  onSaveAndExit,
}: Props) {
  const completionPct = totalSets > 0 ? Math.round((setsCompleted / totalSets) * 100) : 100;

  return (
    <View style={styles.container}>
      {/* Hero badge */}
      <Animated.View entering={ZoomIn.duration(500).delay(100)} style={styles.heroBadge}>
        <View style={styles.heroBadgeInner}>
          <Text style={styles.heroEmoji}>{isMinimum ? '⚡' : '✓'}</Text>
        </View>
      </Animated.View>

      {/* Title block */}
      <Animated.View entering={FadeInDown.duration(350).delay(300)} style={styles.titleBlock}>
        <Text style={styles.tag}>{isMinimum ? 'MINIMUM MODE' : 'ТРЕНИРОВКА ЗАВЕРШЕНА'}</Text>
        <Text style={styles.title}>
          {isMinimum ? 'Это засчитано.' : 'Готово'}
        </Text>
        <Text style={styles.subtitle}>
          {isMinimum
            ? 'Ты в игре. Стрик сохранён.'
            : 'Сегодня ты сохранил стрик.'}
        </Text>
      </Animated.View>

      {/* Stats grid */}
      <Animated.View entering={FadeInDown.duration(350).delay(450)} style={styles.statsGrid}>
        <View style={[styles.statCard, styles.statCardAccent]}>
          <Text style={styles.statBigNum}>{completionPct}%</Text>
          <Text style={styles.statCardLabel}>выполнено</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statBigNum}>{setsCompleted}</Text>
          <Text style={styles.statCardLabel}>подходов</Text>
        </View>
        {durationMin != null && durationMin > 0 && (
          <View style={styles.statCard}>
            <Text style={styles.statBigNum}>{durationMin}</Text>
            <Text style={styles.statCardLabel}>минут</Text>
          </View>
        )}
      </Animated.View>

      {/* CTA */}
      <Animated.View entering={FadeInUp.duration(350).delay(580)} style={styles.actions}>
        <PressableScale onPress={onSaveAndExit} haptic="medium">
          <View style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Сохранить и выйти</Text>
          </View>
        </PressableScale>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  heroBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.accent,
  },
  heroBadgeInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: {
    fontSize: 36,
    color: colors.textInverse,
    fontWeight: '900',
  },
  titleBlock: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  tag: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 2.5,
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 40,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -1,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '400',
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    width: '100%',
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  statCardAccent: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.borderAccent,
    ...shadows.accent,
  },
  statBigNum: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  statCardLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  actions: {
    width: '100%',
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    height: 60,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.accent,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 0.5,
  },
});
