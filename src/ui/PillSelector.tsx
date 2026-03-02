import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { colors, radius, shadows, spacing, typo } from './tokens';

type Option<T extends string | number> = {
  value: T;
  label: string;
};

type Props<T extends string | number> = {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (val: T) => void;
};

function PillItem<T extends string | number>({
  option,
  isActive,
  onPress,
}: {
  option: Option<T>;
  isActive: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const pressed = useSharedValue(0);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: withTiming(isActive ? 1 : 0, { duration: 200 }),
  }));

  return (
    <Pressable
      onPressIn={() => {
        scale.value = withSpring(0.93, { damping: 18, stiffness: 300 });
        pressed.value = withTiming(1, { duration: 80 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 18, stiffness: 300 });
        pressed.value = withTiming(0, { duration: 100 });
      }}
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      style={styles.pillTouchWrap}
    >
      <Animated.View style={[styles.glowWrap, glowStyle]} />
      <Animated.View
        style={[
          styles.pill,
          isActive && styles.pillActive,
          animStyle,
        ]}
      >
        <Text style={[styles.pillText, isActive && styles.pillTextActive]}>
          {option.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export function PillSelector<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {options.map((opt) => (
          <PillItem
            key={String(opt.value)}
            option={opt}
            isActive={opt.value === value}
            onPress={() => onChange(opt.value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    ...typo.label,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
  },
  pillTouchWrap: {
    flex: 1,
    position: 'relative',
  },
  glowWrap: {
    position: 'absolute',
    inset: -4,
    borderRadius: radius.lg,
    backgroundColor: colors.accentGlow,
    zIndex: 0,
  },
  pill: {
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.pillBg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 1,
  },
  pillActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
    ...shadows.accent,
  },
  pillText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.pillText,
    letterSpacing: 0.2,
  },
  pillTextActive: {
    color: colors.pillActiveText,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
