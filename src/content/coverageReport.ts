import type { Duration, Energy, Place, Goal } from '@/src/domain/types';
import { TEMPLATES } from './templates';

export type CoverageCell = {
  place: Place;
  duration: Duration;
  goal: Goal;
  energies: Energy[];
  hasAnyFallback: boolean;
};

export type CoverageReport = {
  cells: CoverageCell[];
  gaps: string[];
  totalTemplates: number;
  coveragePercent: number;
};

const PLACES: Place[] = ['home', 'gym'];
const DURATIONS: Duration[] = [10, 20, 40];
const GOALS: Goal[] = ['strength', 'hypertrophy', 'tone'];
const ENERGIES: Energy[] = ['low', 'med', 'high'];

/** Check picker coverage for all (place, duration, goal) combos */
export function generateCoverageReport(): CoverageReport {
  const cells: CoverageCell[] = [];
  const gaps: string[] = [];
  let coveredCount = 0;
  const totalCells = PLACES.length * DURATIONS.length * GOALS.length;

  for (const place of PLACES) {
    for (const duration of DURATIONS) {
      for (const goal of GOALS) {
        const matchingTemplates = TEMPLATES.filter(
          (t) =>
            (t.place_tag === place || t.place_tag === 'both') &&
            t.duration_tag === duration &&
            (t.goal_tag === goal || t.goal_tag === 'any'),
        );

        const energiesCovered = ENERGIES.filter((e) =>
          matchingTemplates.some((t) => t.energy_tag === e || t.energy_tag === 'any'),
        );

        const hasAnyFallback = matchingTemplates.length > 0;

        if (!hasAnyFallback) {
          gaps.push(`NO_COVERAGE: place=${place} duration=${duration} goal=${goal}`);
        } else {
          coveredCount++;
        }

        cells.push({ place, duration, goal, energies: energiesCovered, hasAnyFallback });
      }
    }
  }

  return {
    cells,
    gaps,
    totalTemplates: TEMPLATES.length,
    coveragePercent: Math.round((coveredCount / totalCells) * 100),
  };
}

/** Print a human-readable report to console */
export function printCoverageReport(): void {
  const report = generateCoverageReport();
  console.log(`\n═══ Content Coverage Report ═══`);
  console.log(`Templates: ${report.totalTemplates}`);
  console.log(`Coverage: ${report.coveragePercent}% (${report.cells.filter((c) => c.hasAnyFallback).length}/${report.cells.length} combos)\n`);

  if (report.gaps.length > 0) {
    console.warn('⚠ Gaps detected:');
    report.gaps.forEach((g) => console.warn(' ·', g));
  } else {
    console.log('✓ All (place × duration × goal) combinations covered');
  }
  console.log('════════════════════════════════\n');
}
