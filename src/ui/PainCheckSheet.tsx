import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { PressableScale } from './PressableScale';
import { colors, radius, shadows, spacing } from './tokens';

type Props = {
  visible: boolean;
  initialFlags: string[];
  onApply: (flags: string[]) => void;
  onClose: () => void;
};

const FLAGS = [
  { key: 'back', label: 'Спина', icon: '🫀', desc: 'Исключим упражнения на поясницу' },
  { key: 'knees', label: 'Колени', icon: '🦵', desc: 'Уберём глубокие приседания' },
  { key: 'shoulders', label: 'Плечи', icon: '💪', desc: 'Снизим нагрузку на плечевой сустав' },
] as const;

export function PainCheckSheet({ visible, initialFlags, onApply, onClose }: Props) {
  const [selected, setSelected] = useState<string[]>(initialFlags);

  const toggle = (key: string) => {
    Haptics.selectionAsync();
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const handleAllOk = () => {
    Haptics.selectionAsync();
    setSelected([]);
  };

  const handleApply = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onApply(selected);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View />
      </Pressable>

      <View style={styles.sheet}>
        <View style={styles.handle} />

        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTag}>БЕЗОПАСНОСТЬ</Text>
          <Text style={styles.title}>Есть дискомфорт?</Text>
          <Text style={styles.subtitle}>Выбери зоны — подберём безопасные упражнения</Text>
        </View>

        <View style={styles.options}>
          {FLAGS.map((f) => {
            const isActive = selected.includes(f.key);
            return (
              <PressableScale key={f.key} onPress={() => toggle(f.key)} haptic="light">
                <View style={[styles.option, isActive && styles.optionActive]}>
                  <Text style={styles.optionIcon}>{f.icon}</Text>
                  <View style={styles.optionBody}>
                    <Text style={[styles.optionLabel, isActive && styles.optionLabelActive]}>
                      {f.label}
                    </Text>
                    {isActive && (
                      <Text style={styles.optionDesc}>{f.desc}</Text>
                    )}
                  </View>
                  <View style={[styles.toggle, isActive && styles.toggleActive]}>
                    {isActive && <View style={styles.toggleDot} />}
                  </View>
                </View>
              </PressableScale>
            );
          })}

          <PressableScale onPress={handleAllOk} haptic="light">
            <View style={[styles.option, styles.okOption, selected.length === 0 && styles.okOptionActive]}>
              <Text style={styles.optionIcon}>✅</Text>
              <Text style={[styles.optionLabel, selected.length === 0 && styles.okLabelActive]}>
                Всё ок, полная программа
              </Text>
              {selected.length === 0 && (
                <View style={styles.checkmarkBadge}>
                  <Text style={styles.checkmarkText}>✓</Text>
                </View>
              )}
            </View>
          </PressableScale>
        </View>

        <PressableScale onPress={handleApply} haptic="medium">
          <View style={styles.applyBtn}>
            <Text style={styles.applyBtnText}>Применить</Text>
          </View>
        </PressableScale>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl + spacing.md,
    gap: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
  },
  sheetHeader: {
    gap: spacing.xs,
  },
  sheetTag: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.textMuted,
    lineHeight: 20,
  },
  options: {
    gap: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.bg,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  optionActive: {
    borderColor: colors.error,
    backgroundColor: colors.errorSoft,
  },
  okOption: {
    borderColor: colors.border,
  },
  okOptionActive: {
    borderColor: colors.borderAccent,
    backgroundColor: colors.accentSoft,
  },
  optionIcon: {
    fontSize: 24,
    width: 32,
    textAlign: 'center',
  },
  optionBody: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  optionLabelActive: {
    color: colors.error,
  },
  okLabelActive: {
    color: colors.accent,
  },
  optionDesc: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.error,
    opacity: 0.8,
  },
  toggle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleActive: {
    borderColor: colors.error,
    backgroundColor: colors.error,
  },
  toggleDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.textPrimary,
  },
  checkmarkBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.accent,
  },
  checkmarkText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textInverse,
  },
  applyBtn: {
    backgroundColor: colors.accent,
    height: 56,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.accent,
  },
  applyBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textInverse,
    letterSpacing: 0.5,
  },
});
