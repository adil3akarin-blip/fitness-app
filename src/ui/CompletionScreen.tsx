import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { colors, radius, shadows, spacing, typo } from './tokens';

type Props = {
  // Legacy stats props (still used for the stats row)
  setsCompleted: number;
  totalSets: number;
  durationMin?: number;
  // New summary props (TASK 3.2)
  variant?: 'normal' | 'minimum';
  subtitle?: string;
  highlights?: string[];
  onSaveAndExit: () => void;
  onViewWeek?: () => void;
};

export function CompletionScreen({
  setsCompleted,
  totalSets,
  durationMin,
  variant = 'normal',
  subtitle,
  highlights = [],
  onSaveAndExit,
  onViewWeek,
}: Props) {
  const isMinimum = variant === 'minimum';
  const completionPct = totalSets > 0 ? Math.round((setsCompleted / totalSets) * 100) : 100;

  const displaySubtitle =
    subtitle ?? (isMinimum ? 'Минимум засчитан. Стрик сохранён.' : 'Сегодня ты сохранил стрик.');

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero badge */}
      <Animated.View entering={ZoomIn.duration(500).delay(100)} style={styles.heroBadge}>
        <View style={[styles.heroBadgeInner, isMinimum && styles.heroBadgeMinimum]}>
          <Text style={styles.heroEmoji}>{isMinimum ? '⚡' : '✓'}</Text>
        </View>
      </Animated.View>

      {/* Title block */}
      <Animated.View entering={FadeInDown.duration(350).delay(300)} style={styles.titleBlock}>
        <Text style={styles.tag}>{isMinimum ? 'MINIMUM MODE' : 'ТРЕНИРОВКА ЗАВЕРШЕНА'}</Text>
        <Text style={styles.title}>{isMinimum ? 'Это засчитано.' : 'Готово'}</Text>
        <Text style={styles.subtitle}>{displaySubtitle}</Text>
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

      {/* Highlights */}
      {highlights.length > 0 && (
        <Animated.View entering={FadeInDown.duration(350).delay(520)} style={styles.highlights}>
          {highlights.map((h, i) => (
            <View key={i} style={styles.highlightRow}>
              <View style={styles.highlightDot} />
              <Text style={styles.highlightText}>{h}</Text>
            </View>
          ))}
        </Animated.View>
      )}

      {/* CTAs */}
      <Animated.View entering={FadeInUp.duration(350).delay(620)} style={styles.actions}>
        <PressableScale onPress={onSaveAndExit} haptic="medium">
          <View style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Сохранить и выйти</Text>
          </View>
        </PressableScale>

        {onViewWeek && (
          <PressableScale onPress={onViewWeek} haptic="light">
            <View style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Посмотреть неделю →</Text>
            </View>
          </PressableScale>
        )}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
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
  heroBadgeMinimum: {
    backgroundColor: colors.accent2,
    ...shadows.accent2,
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
  highlights: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  highlightDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
    flexShrink: 0,
  },
  highlightText: {
    ...typo.body,
    color: colors.textSecondary,
    flex: 1,
  },
  actions: {
    width: '100%',
    gap: spacing.sm,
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
  secondaryBtn: {
    height: 52,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.accent2,
    letterSpacing: 0.2,
  },
});
