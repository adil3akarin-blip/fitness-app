import { useWorkoutSessionStore } from '@/src/stores/useWorkoutSessionStore';
import { colors, radius, spacing, typo } from '@/src/ui/tokens';
import React, { useEffect } from 'react';
import {
    ActivityIndicator,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export function ReplaceExerciseSheet() {
  const {
    replaceOpen,
    replaceCandidates,
    replaceOffset,
    isLoadingReplace,
    replaceTargetExerciseId,
    loadReplacements,
    applyReplacement,
    closeReplace,
    steps,
    cursor,
  } = useWorkoutSessionStore();

  useEffect(() => {
    if (replaceOpen && replaceTargetExerciseId) {
      loadReplacements(0);
    }
  }, [replaceOpen, replaceTargetExerciseId]);

  const currentExerciseName =
    steps[cursor.exerciseIndex]?.exerciseName ?? 'упражнение';

  const hasMore = replaceCandidates.length === 3;

  return (
    <Modal
      visible={replaceOpen}
      transparent
      animationType="slide"
      onRequestClose={closeReplace}
    >
      <Pressable style={styles.backdrop} onPress={closeReplace} />
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.handle} />
          <Text style={styles.title}>Заменить на:</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {currentExerciseName}
          </Text>
        </View>

        {/* Content */}
        {isLoadingReplace ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.accent} size="small" />
          </View>
        ) : replaceCandidates.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Нет подходящих замен</Text>
            <Text style={styles.emptyHint}>
              Попробуйте снять ограничения по болям или выберите другое упражнение
            </Text>
          </View>
        ) : (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {replaceCandidates.map((candidate) => (
              <Pressable
                key={candidate.exerciseId}
                style={({ pressed }) => [styles.candidateRow, pressed && styles.candidatePressed]}
                onPress={() =>
                  applyReplacement(
                    replaceTargetExerciseId!,
                    candidate.exerciseId,
                    candidate.exerciseName,
                  )
                }
              >
                <View style={styles.candidateInfo}>
                  <Text style={styles.candidateName}>{candidate.exerciseName}</Text>
                  <Text style={styles.candidateMeta}>
                    {candidate.pattern} · {candidate.muscleGroup}
                  </Text>
                </View>
                <View style={styles.selectBtn}>
                  <Text style={styles.selectBtnText}>Выбрать</Text>
                </View>
              </Pressable>
            ))}

            {hasMore && (
              <Pressable
                style={({ pressed }) => [styles.moreBtn, pressed && styles.moreBtnPressed]}
                onPress={() => loadReplacements(replaceOffset + 3)}
              >
                <Text style={styles.moreBtnText}>Ещё варианты</Text>
              </Pressable>
            )}
          </ScrollView>
        )}

        {/* Cancel */}
        <Pressable style={styles.cancelBtn} onPress={closeReplace}>
          <Text style={styles.cancelText}>Закрыть</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingBottom: spacing.xxl,
    maxHeight: '75%',
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.textMuted,
    borderRadius: 2,
    marginBottom: spacing.lg,
  },
  title: {
    ...typo.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typo.caption,
    color: colors.textSecondary,
  },
  loadingBox: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyText: {
    ...typo.bodyBold,
  },
  emptyHint: {
    ...typo.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  list: {
    maxHeight: 320,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  candidateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  candidatePressed: {
    opacity: 0.7,
    borderColor: colors.accent,
  },
  candidateInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  candidateName: {
    ...typo.bodyBold,
  },
  candidateMeta: {
    ...typo.caption,
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  selectBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  selectBtnText: {
    ...typo.caption,
    color: colors.bg,
    fontWeight: '700',
  },
  moreBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.xs,
  },
  moreBtnPressed: {
    opacity: 0.6,
  },
  moreBtnText: {
    ...typo.body,
    color: colors.accent2,
    fontWeight: '600',
  },
  cancelBtn: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cancelText: {
    ...typo.body,
    color: colors.textSecondary,
  },
});
