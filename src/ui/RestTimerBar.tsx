import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { colors, radius, shadows, spacing } from './tokens';

type Props = {
  totalSeconds: number;
  remaining: number;
  onTick: () => void;
  onSkip: () => void;
};

export function RestTimerBar({ totalSeconds, remaining, onTick, onSkip }: Props) {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progress = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    const pct = totalSeconds > 0 ? 1 - remaining / totalSeconds : 1;
    progress.value = withTiming(pct, { duration: 950 });
    // Pulse on each tick
    scale.value = withSpring(1.04, { damping: 12, stiffness: 200 }, () => {
      scale.value = withSpring(1, { damping: 14, stiffness: 180 });
    });
  }, [remaining, totalSeconds]);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      onTick();
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as `${number}%`,
  }));

  const timeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const timeStr = mins > 0
    ? `${mins}:${secs.toString().padStart(2, '0')}`
    : `${secs}`;

  const isAlmostDone = remaining <= 5 && remaining > 0;

  return (
    <Animated.View entering={FadeInDown.duration(280).springify()} style={styles.container}>
      {/* Progress bar */}
      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, barStyle]} />
      </View>

      <View style={styles.row}>
        <View style={styles.timerInfo}>
          <Text style={styles.restLabel}>ОТДЫХ</Text>
          <Animated.Text
            style={[styles.time, isAlmostDone && styles.timeAlert, timeStyle]}
          >
            {timeStr}
            <Text style={styles.timeUnit}>{mins > 0 ? '' : 'с'}</Text>
          </Animated.Text>
        </View>

        <PressableScale onPress={onSkip} haptic="light">
          <View style={styles.skipBtn}>
            <Text style={styles.skipBtnText}>Пропустить  →</Text>
          </View>
        </PressableScale>
      </View>

      {/* TODO: Заменить упражнение — Sprint 2 */}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  barTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  barFill: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accent2,
    ...shadows.accent2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timerInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  restLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 2,
  },
  time: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.accent2,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.5,
  },
  timeAlert: {
    color: colors.accent,
  },
  timeUnit: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0,
  },
  skipBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  skipBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.3,
  },
});
