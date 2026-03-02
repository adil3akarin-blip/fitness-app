import { useProfileStore } from '@/src/stores/useProfileStore';
import { PressableScale } from '@/src/ui/PressableScale';
import { colors, radius, shadows, spacing } from '@/src/ui/tokens';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Goal = 'strength' | 'hypertrophy' | 'tone';

const GOALS: { value: Goal; label: string; desc: string; icon: string }[] = [
  { value: 'strength', label: 'Сила', desc: 'Поднимать больше, становиться сильнее', icon: '💪' },
  { value: 'hypertrophy', label: 'Мышцы', desc: 'Объём, рост, гипертрофия', icon: '🏋️' },
  { value: 'tone', label: 'Тонус', desc: 'Форма, похудение, выносливость', icon: '⚡' },
];

export default function GoalScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<Goal | null>(null);

  const handleNext = () => {
    if (!selected) return;
    useProfileStore.setState({ _onboardGoal: selected } as never);
    router.replace('/onboarding/place');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.lg }]}>
      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: '33%' }]} />
      </View>

      <Animated.View entering={FadeInDown.duration(350).delay(80)} style={styles.header}>
        <Text style={styles.stepLabel}>ШАГ 1 ИЗ 3</Text>
        <Text style={styles.title}>Что тебе важнее{'\n'}сейчас?</Text>
      </Animated.View>

      <View style={styles.options}>
        {GOALS.map((g, i) => (
          <Animated.View key={g.value} entering={FadeInDown.duration(350).delay(180 + i * 70)}>
            <PressableScale onPress={() => setSelected(g.value)} haptic="light">
              <View style={[styles.option, selected === g.value && styles.optionActive]}>
                <Text style={styles.optionIcon}>{g.icon}</Text>
                <View style={styles.optionText}>
                  <Text style={[styles.optionLabel, selected === g.value && styles.optionLabelActive]}>
                    {g.label}
                  </Text>
                  <Text style={styles.optionDesc}>{g.desc}</Text>
                </View>
                <View style={[styles.radio, selected === g.value && styles.radioActive]}>
                  {selected === g.value && <View style={styles.radioDot} />}
                </View>
              </View>
            </PressableScale>
          </Animated.View>
        ))}
      </View>

      <Animated.View
        entering={FadeInUp.duration(350).delay(500)}
        style={[styles.bottom, { paddingBottom: insets.bottom + spacing.lg }]}
      >
        <PressableScale onPress={handleNext} haptic="medium" disabled={!selected}>
          <View style={[styles.primaryBtn, !selected && styles.primaryBtnDisabled]}>
            <Text style={styles.primaryBtnText}>Далее  →</Text>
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
  options: {
    gap: spacing.sm,
    flex: 1,
  },
  option: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  optionActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
    ...shadows.accent,
  },
  optionIcon: {
    fontSize: 28,
    width: 36,
    textAlign: 'center',
  },
  optionText: {
    flex: 1,
    gap: 3,
  },
  optionLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  optionLabelActive: {
    color: colors.accent,
  },
  optionDesc: {
    fontSize: 13,
    fontWeight: '400',
    color: colors.textMuted,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: colors.accent,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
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
