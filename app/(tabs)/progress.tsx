import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, typo } from '@/src/ui/tokens';

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.lg }]}>
      <Text style={styles.title}>Прогресс</Text>
      <Text style={styles.subtitle}>Неделя в 30 секунд</Text>
      {/* TODO: WeeklyReview — future task */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
  },
  title: {
    ...typo.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typo.body,
  },
});
