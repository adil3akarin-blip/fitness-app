import { track } from '@/src/analytics/analytics';
import { todayISO } from '@/src/domain/AntiDropEngine';
import { buildWeeklyReview, type WeeklyReview } from '@/src/domain/WeeklyReviewBuilder';
import { useHistoryStore } from '@/src/stores/useHistoryStore';
import { MiniBarChart } from '@/src/ui/MiniBarChart';
import { colors, radius, shadows, spacing, typo } from '@/src/ui/tokens';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function formatDateRange(start: string, end: string): string {
  const fmt = (d: string) => {
    const [, m, day] = d.split('-');
    const months = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    return `${parseInt(day)} ${months[parseInt(m) - 1]}`;
  };
  return `${fmt(start)} — ${fmt(end)}`;
}

function ShieldDots({ count }: { count: number }) {
  return (
    <View style={styles.shieldRow}>
      {[0, 1].map((i) => (
        <Text key={i} style={[styles.shieldDot, i < count ? styles.shieldActive : styles.shieldEmpty]}>
          🛡
        </Text>
      ))}
    </View>
  );
}

function WorkoutDotsBar({ done, planned }: { done: number; planned: number }) {
  const total = Math.max(done, planned, 1);
  return (
    <View style={styles.dotsBar}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.dotBarItem,
            i < done ? styles.dotBarDone : styles.dotBarEmpty,
          ]}
        />
      ))}
    </View>
  );
}

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'week' | 'history'>('week');
  const [review, setReview] = useState<WeeklyReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useHistoryStore((s) => s.loadHistory);
  const exerciseHistory = useHistoryStore((s) => s.exerciseHistory);
  const historyLoading = useHistoryStore((s) => s.isLoading);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const weekStart = todayISO();
      const result = await buildWeeklyReview({ weekAnchorDate: weekStart });
      setReview(result);
      track('weekly_review_opened', { weekStart });
    } catch (e) {
      setError('Не удалось загрузить данные недели');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (activeTab === 'history') loadHistory();
  }, [activeTab, loadHistory]);

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.accent} size="large" />
        <Text style={styles.loadingText}>Собираем итоги…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.refreshBtn} onPress={load}>
          <Text style={styles.refreshBtnText}>Повторить</Text>
        </Pressable>
      </View>
    );
  }

  if (!review) return null;

  const { weekRange, workoutsDone, workoutsPlanned, totalMinutes, streak, improved, nextWeek } = review;
  const consistencyPct = workoutsPlanned > 0 ? Math.round((workoutsDone / workoutsPlanned) * 100) : 0;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.screenLabel}>ПРОГРЕСС</Text>
          <Text style={styles.screenTitle}>Твои данные</Text>
        </View>
        <Pressable style={styles.refreshBtn} onPress={activeTab === 'week' ? load : loadHistory}>
          <Text style={styles.refreshBtnText}>↻</Text>
        </Pressable>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        <Pressable
          style={[styles.tab, activeTab === 'week' && styles.tabActive]}
          onPress={() => setActiveTab('week')}
        >
          <Text style={[styles.tabText, activeTab === 'week' && styles.tabTextActive]}>Неделя</Text>
        </Pressable>
        <Pressable
          style={[styles.tab, activeTab === 'history' && styles.tabActive]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>История упр.</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Week tab ── */}
        {activeTab === 'week' && (<>
        <Animated.View entering={FadeInDown.duration(300).delay(60)} style={styles.weekRangeRow}>
          <Text style={styles.weekRangeLabel}>📅  </Text>
          <Text style={styles.weekRangeText}>{formatDateRange(weekRange.start, weekRange.end)}</Text>
        </Animated.View>

        {/* Workouts card */}
        <Animated.View entering={FadeInDown.duration(300).delay(120)} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>✅</Text>
            <Text style={styles.cardTitle}>Тренировки</Text>
            <Text style={styles.cardBadge}>{workoutsDone} / {workoutsPlanned}</Text>
          </View>
          <WorkoutDotsBar done={workoutsDone} planned={workoutsPlanned} />
          <View style={styles.cardFooterRow}>
            <Text style={styles.cardFooterText}>{consistencyPct}% плана</Text>
            {totalMinutes != null && totalMinutes > 0 && (
              <Text style={styles.cardFooterText}>{totalMinutes} мин суммарно</Text>
            )}
          </View>
        </Animated.View>

        {/* Streak card */}
        <Animated.View entering={FadeInDown.duration(300).delay(180)} style={[styles.card, styles.cardAccent]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardIcon}>🔥</Text>
            <Text style={[styles.cardTitle, styles.cardTitleDark]}>Стрик</Text>
          </View>
          <View style={styles.streakRow}>
            <Text style={styles.streakNum}>{streak.current}</Text>
            <Text style={styles.streakUnit}>дней подряд</Text>
            <ShieldDots count={streak.shieldsLeft} />
          </View>
        </Animated.View>

        {/* Improved */}
        {improved.length > 0 && (
          <Animated.View entering={FadeInDown.duration(300).delay(240)} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>🏋️</Text>
              <Text style={styles.cardTitle}>Улучшилось</Text>
            </View>
            {improved.map((item, i) => (
              <View key={i} style={styles.insightRow}>
                <View style={styles.insightDot} />
                <Text style={styles.insightText}>{item}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Next week */}
        {nextWeek.length > 0 && (
          <Animated.View entering={FadeInDown.duration(300).delay(300)} style={[styles.card, styles.cardNextWeek]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardIcon}>🎯</Text>
              <Text style={styles.cardTitle}>Следующая неделя</Text>
            </View>
            {nextWeek.map((item, i) => (
              <View key={i} style={styles.insightRow}>
                <View style={[styles.insightDot, styles.insightDotCyan]} />
                <Text style={styles.insightText}>{item}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Empty state */}
        {workoutsDone === 0 && (
          <Animated.View entering={FadeInDown.duration(300).delay(360)} style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>💪</Text>
            <Text style={styles.emptyTitle}>Ещё нет тренировок на этой неделе</Text>
            <Text style={styles.emptyHint}>Начни первую — и здесь появятся твои данные</Text>
          </Animated.View>
        )}
        </>)}

        {/* ── History tab ── */}
        {activeTab === 'history' && (<>
          {historyLoading ? (
            <View style={{ paddingVertical: spacing.xxl, alignItems: 'center' }}>
              <ActivityIndicator color={colors.accent} size="large" />
            </View>
          ) : exerciseHistory.length === 0 ? (
            <Animated.View entering={FadeInDown.duration(300)} style={styles.historyEmpty}>
              <Text style={{ fontSize: 40 }}>🏋️</Text>
              <Text style={styles.historyEmptyText}>Нет данных по упражнениям</Text>
              <Text style={styles.historyEmptyHint}>Заверши тренировку — и здесь появится история</Text>
            </Animated.View>
          ) : (
            exerciseHistory.map((ex, i) => {
              const trendIcon = ex.trend === 'up' ? '↑' : ex.trend === 'down' ? '↓' : '→';
              const trendColor = ex.trend === 'up' ? colors.accent : ex.trend === 'down' ? colors.error : colors.textMuted;
              const values = ex.entries.map((e) => e.avgReps);
              return (
                <Animated.View
                  key={ex.exerciseId}
                  entering={FadeInDown.duration(280).delay(i * 50)}
                  style={styles.historyCard}
                >
                  <View style={styles.historyCardHeader}>
                    <Text style={styles.historyExerciseName} numberOfLines={1}>{ex.exerciseName}</Text>
                    <View style={[styles.historyTrendBadge, { borderColor: trendColor }]}>
                      <Text style={[styles.historyTrendText, { color: trendColor }]}>{trendIcon}</Text>
                    </View>
                  </View>
                  {values.length > 1 && (
                    <MiniBarChart values={values} height={28} />
                  )}
                  {ex.currentTarget != null && (
                    <Text style={styles.historyTarget}>Цель: {ex.currentTarget} повт</Text>
                  )}
                </Animated.View>
              );
            })
          )}
        </>)}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  loadingText: {
    ...typo.body,
    color: colors.textMuted,
  },
  errorText: {
    ...typo.body,
    color: colors.error,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  screenLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.textMuted,
    letterSpacing: 2.5,
    marginBottom: 2,
  },
  screenTitle: {
    ...typo.h2,
    color: colors.textPrimary,
  },
  refreshBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  refreshBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.accent2,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  weekRangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  weekRangeLabel: {
    fontSize: 15,
  },
  weekRangeText: {
    ...typo.bodyBold,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardAccent: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.borderAccent,
    ...shadows.accent,
  },
  cardNextWeek: {
    borderColor: colors.accent2,
    backgroundColor: colors.accent2Soft,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardIcon: {
    fontSize: 18,
  },
  cardTitle: {
    ...typo.h2,
    color: colors.textPrimary,
    flex: 1,
  },
  cardTitleDark: {
    color: colors.textInverse,
  },
  cardBadge: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.accent,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  cardFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -spacing.xs,
  },
  cardFooterText: {
    ...typo.caption,
    color: colors.textMuted,
  },
  dotsBar: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dotBarItem: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  dotBarDone: {
    backgroundColor: colors.accent,
  },
  dotBarEmpty: {
    backgroundColor: colors.surfaceHigh,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  streakNum: {
    fontSize: 40,
    fontWeight: '900',
    color: colors.textInverse,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  streakUnit: {
    ...typo.body,
    color: colors.textInverse,
    flex: 1,
  },
  shieldRow: {
    flexDirection: 'row',
    gap: 4,
  },
  shieldDot: {
    fontSize: 18,
  },
  shieldActive: {
    opacity: 1,
  },
  shieldEmpty: {
    opacity: 0.25,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  insightDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
    marginTop: 8,
    flexShrink: 0,
  },
  insightDotCyan: {
    backgroundColor: colors.accent2,
  },
  insightText: {
    ...typo.body,
    color: colors.textSecondary,
    flex: 1,
  },
  emptyCard: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyTitle: {
    ...typo.bodyBold,
    textAlign: 'center',
  },
  emptyHint: {
    ...typo.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  // ── Tab bar ──
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tabActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 0.2,
  },
  tabTextActive: {
    color: colors.accent,
    fontWeight: '700',
  },
  // ── History tab ──
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  historyCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyExerciseName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    letterSpacing: -0.2,
  },
  historyTrendBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceHigh,
  },
  historyTrendText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
  },
  historyTarget: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
  },
  historyEmpty: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  historyEmptyText: {
    ...typo.bodyBold,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  historyEmptyHint: {
    ...typo.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
