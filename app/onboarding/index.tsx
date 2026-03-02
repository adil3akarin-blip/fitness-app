import { PressableScale } from '@/src/ui/PressableScale';
import { colors, radius, shadows, spacing } from '@/src/ui/tokens';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Background decoration */}
      <View style={styles.bgGlow} />

      {/* Logo */}
      <Animated.View entering={ZoomIn.duration(500).delay(100)} style={styles.logoWrap}>
        <View style={styles.logoOuter}>
          <View style={styles.logoInner}>
            <Text style={styles.logoText}>F</Text>
          </View>
        </View>
        <Animated.Text entering={FadeInDown.duration(300).delay(350)} style={styles.logoLabel}>
          FITNESS
        </Animated.Text>
      </Animated.View>

      {/* Copy */}
      <Animated.View entering={FadeInDown.duration(450).delay(400)} style={styles.copy}>
        <Text style={styles.title}>Тренируйся.{'\n'}Расти.</Text>
        <Text style={styles.subtitle}>
          Открыл → выбрал → сделал.{'\n'}Без лишних решений, только прогресс.
        </Text>
      </Animated.View>

      {/* Feature chips */}
      <Animated.View entering={FadeInDown.duration(400).delay(550)} style={styles.chips}>
        {['⚡ Autopilot', '📍 Дом или Зал', '🔥 Стрик'].map((chip, i) => (
          <View key={i} style={styles.chip}>
            <Text style={styles.chipText}>{chip}</Text>
          </View>
        ))}
      </Animated.View>

      {/* Actions */}
      <Animated.View
        entering={FadeInUp.duration(450).delay(680)}
        style={[styles.actions, { paddingBottom: insets.bottom + spacing.lg }]}
      >
        <PressableScale onPress={() => router.replace('/onboarding/goal')} haptic="medium">
          <View style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Начать  →</Text>
          </View>
        </PressableScale>

        <PressableScale onPress={() => router.replace('/(tabs)/today')} haptic="light">
          <View style={styles.ghostBtn}>
            <Text style={styles.ghostBtnText}>Пропустить</Text>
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
    justifyContent: 'space-between',
    paddingBottom: 0,
  },
  bgGlow: {
    position: 'absolute',
    top: -100,
    left: -60,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: colors.accentGlow,
    opacity: 0.4,
  },
  logoWrap: {
    alignItems: 'center',
    paddingTop: spacing.xxl,
    gap: spacing.sm,
  },
  logoOuter: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.accentGlowStrong,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.accent,
  },
  logoInner: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 38,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: -1,
  },
  logoLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.accentDim,
    letterSpacing: 4,
  },
  copy: {
    gap: spacing.md,
    paddingTop: spacing.xxl,
  },
  title: {
    fontSize: 44,
    fontWeight: '900',
    color: colors.textPrimary,
    letterSpacing: -1.5,
    lineHeight: 50,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.textSecondary,
    lineHeight: 24,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  chip: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  actions: {
    gap: spacing.sm,
    paddingTop: spacing.lg,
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
    fontSize: 17,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 0.5,
  },
  ghostBtn: {
    height: 48,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textMuted,
  },
});
