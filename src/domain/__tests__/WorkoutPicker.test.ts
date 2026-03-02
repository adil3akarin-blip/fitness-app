import { pickWorkout } from '../WorkoutPicker';
import * as templateRepo from '@/src/db/repos/templateRepo';
import { FIXTURE_TEMPLATES, FIXTURE_ITEMS } from '@/src/testing/fixtures';

// Mock the DB layer — tests run without SQLite
jest.mock('@/src/db/repos/templateRepo');

const mockFindTemplates = templateRepo.findTemplates as jest.MockedFunction<typeof templateRepo.findTemplates>;
const mockGetTemplateItems = templateRepo.getTemplateItems as jest.MockedFunction<typeof templateRepo.getTemplateItems>;

// Mock logger to suppress console output in tests
jest.mock('@/src/core/logger', () => ({
  logger: { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() },
  logDbError: jest.fn(),
  time: async (_label: string, fn: () => Promise<unknown>) => fn(),
}));

describe('WorkoutPicker.pickWorkout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTemplateItems.mockResolvedValue(FIXTURE_ITEMS.filter((i) => i.template_id === 'fix_home_20_med'));
  });

  it('returns ok with preview on exact match', async () => {
    mockFindTemplates.mockResolvedValue([FIXTURE_TEMPLATES[0]]);

    const result = await pickWorkout({ place: 'home', duration: 20, energy: 'med', painFlags: [] });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.templateId).toBe('fix_home_20_med');
      expect(result.value.itemsCount).toBe(3);
      expect(result.value.exercises).toHaveLength(3);
    }
  });

  it('falls back to any-energy when exact energy has no match', async () => {
    mockFindTemplates
      .mockResolvedValueOnce([])                          // exact: place+dur+energy — empty
      .mockResolvedValueOnce([FIXTURE_TEMPLATES[0]]);    // fallback: place+dur — has result

    const result = await pickWorkout({ place: 'home', duration: 20, energy: 'low', painFlags: [] });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.templateId).toBe('fix_home_20_med');
    }
  });

  it('falls back to nearest duration when no match for requested duration', async () => {
    mockFindTemplates
      .mockResolvedValueOnce([])   // home+10+med
      .mockResolvedValueOnce([])   // home+10 (any energy)
      .mockResolvedValueOnce([FIXTURE_TEMPLATES[0]]);  // home+20 (nearest duration)

    const result = await pickWorkout({ place: 'home', duration: 10, energy: 'med', painFlags: [] });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.templateId).toBe('fix_home_20_med');
    }
  });

  it('returns EMPTY_DB when no templates found at all', async () => {
    mockFindTemplates.mockResolvedValue([]);

    const result = await pickWorkout({ place: 'home', duration: 20, energy: 'med', painFlags: [] });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('EMPTY_DB');
    }
  });

  it('skips templateId when skipTemplateId provided (alternative pick)', async () => {
    mockFindTemplates.mockResolvedValue([FIXTURE_TEMPLATES[0], FIXTURE_TEMPLATES[3]]);
    mockGetTemplateItems.mockResolvedValue(FIXTURE_ITEMS.filter((i) => i.template_id === 'fix_home_40_med'));

    const result = await pickWorkout({
      place: 'home',
      duration: 20,
      energy: 'med',
      painFlags: [],
      skipTemplateId: 'fix_home_20_med',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.templateId).toBe('fix_home_40_med');
    }
  });

  it('filters out exercises with matching pain contraindications', async () => {
    mockFindTemplates.mockResolvedValue([FIXTURE_TEMPLATES[0]]);
    // All 3 items: push_up (shoulder_sensitive), bw_squat (knee_sensitive), plank (none)
    mockGetTemplateItems.mockResolvedValue(FIXTURE_ITEMS);

    const result = await pickWorkout({
      place: 'home',
      duration: 20,
      energy: 'med',
      painFlags: ['shoulders'], // should filter ex_push_up
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      const names = result.value.exercises.map((e) => e.name);
      expect(names).not.toContain('Отжимания');
      expect(names).toContain('Приседания');
      expect(names).toContain('Планка');
    }
  });

  it('filters by goal when goal param provided, but falls back if no match', async () => {
    // Only strength template exists, but we request hypertrophy
    mockFindTemplates.mockResolvedValue([FIXTURE_TEMPLATES[1]]); // strength

    const result = await pickWorkout({
      place: 'home',
      duration: 20,
      energy: 'high',
      painFlags: [],
      goal: 'hypertrophy',
    });

    // Should still return strength template (goal fallback)
    expect(result.ok).toBe(true);
  });
});
