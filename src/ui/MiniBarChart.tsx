import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { colors, radius, spacing } from './tokens';

type Props = {
  values: number[];
  maxValue?: number;
  height?: number;
  activeColor?: string;
};

export function MiniBarChart({ values, maxValue, height = 32, activeColor = colors.accent }: Props) {
  if (values.length === 0) return null;

  const max = maxValue ?? Math.max(...values, 1);

  return (
    <View style={[styles.container, { height }]}>
      {values.map((v, i) => {
        const pct = Math.max(v / max, 0.08);
        return (
          <Animated.View
            key={i}
            entering={FadeInUp.duration(200).delay(i * 40)}
            style={[
              styles.bar,
              {
                height: pct * height,
                backgroundColor: i === values.length - 1 ? activeColor : colors.surfaceHigh,
                borderRadius: radius.sm / 2,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  bar: {
    flex: 1,
    minHeight: 3,
  },
});
