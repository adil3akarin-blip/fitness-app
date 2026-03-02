import { findTemplates, getTemplate, getTemplateItems, getTemplateWithItems } from '../templateRepo';
import * as client from '@/src/db/client';
import { FIXTURE_TEMPLATES, FIXTURE_ITEMS } from '@/src/testing/fixtures';

jest.mock('@/src/db/client');

const mockQuery = client.query as jest.MockedFunction<typeof client.query>;
const mockQueryFirst = client.queryFirst as jest.MockedFunction<typeof client.queryFirst>;

describe('templateRepo', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('findTemplates', () => {
    it('returns matching templates for place + duration + energy', async () => {
      mockQuery.mockResolvedValue([FIXTURE_TEMPLATES[0]]);

      const result = await findTemplates('home', 20, 'med');

      expect(mockQuery).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('fix_home_20_med');
    });

    it('returns empty array when no templates match', async () => {
      mockQuery.mockResolvedValue([]);

      const result = await findTemplates('gym', 10, 'low');

      expect(result).toHaveLength(0);
    });

    it('queries without energy filter when energy not provided', async () => {
      mockQuery.mockResolvedValue(FIXTURE_TEMPLATES.slice(0, 2));

      const result = await findTemplates('home', 20);

      expect(result).toHaveLength(2);
      // Verify query was called — energy param absent means broader query
      expect(mockQuery).toHaveBeenCalledTimes(1);
    });
  });

  describe('getTemplate', () => {
    it('returns template row when found', async () => {
      mockQueryFirst.mockResolvedValue(FIXTURE_TEMPLATES[0]);

      const result = await getTemplate('fix_home_20_med');

      expect(result).not.toBeNull();
      expect(result?.id).toBe('fix_home_20_med');
    });

    it('returns null when template not found', async () => {
      mockQueryFirst.mockResolvedValue(null);

      const result = await getTemplate('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('getTemplateItems', () => {
    it('returns items with exercise details', async () => {
      mockQuery.mockResolvedValue(FIXTURE_ITEMS);

      const result = await getTemplateItems('fix_home_20_med');

      expect(result).toHaveLength(3);
      expect(result[0].exercise_name).toBe('Отжимания');
      expect(result[0].pattern).toBe('push');
      expect(result[1].exercise_name).toBe('Приседания');
    });

    it('returns empty array for unknown templateId', async () => {
      mockQuery.mockResolvedValue([]);

      const result = await getTemplateItems('unknown_id');

      expect(result).toHaveLength(0);
    });
  });

  describe('getTemplateWithItems', () => {
    it('returns null when template not found', async () => {
      mockQueryFirst.mockResolvedValue(null);

      const result = await getTemplateWithItems('nonexistent');

      expect(result).toBeNull();
    });

    it('returns template + items bundle when found', async () => {
      mockQueryFirst.mockResolvedValue(FIXTURE_TEMPLATES[0]);
      mockQuery.mockResolvedValue(FIXTURE_ITEMS);

      const result = await getTemplateWithItems('fix_home_20_med');

      expect(result).not.toBeNull();
      expect(result?.template.id).toBe('fix_home_20_med');
      expect(result?.items).toHaveLength(3);
    });
  });
});
