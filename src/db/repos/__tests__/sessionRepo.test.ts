import { createSession, getSession, markCompleted, getTodaySessions } from '../sessionRepo';
import * as client from '@/src/db/client';

jest.mock('@/src/db/client');

const mockRun = client.run as jest.MockedFunction<typeof client.run>;
const mockQueryFirst = client.queryFirst as jest.MockedFunction<typeof client.queryFirst>;
const mockQuery = client.query as jest.MockedFunction<typeof client.query>;

const MOCK_SESSION_ROW = {
  id: 'ses_test_abc',
  date: new Date().toISOString().slice(0, 10),
  template_id: 'fix_home_20_med',
  duration_min: null,
  place: 'home',
  energy: 'med',
  pain_flags: '[]',
  completed: 0,
  is_minimum: 0,
  created_at: new Date().toISOString(),
};

describe('sessionRepo', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('createSession', () => {
    it('inserts a new session and returns a string id', async () => {
      mockRun.mockResolvedValue({ lastInsertRowId: 1, changes: 1 } as never);

      const id = await createSession({
        templateId: 'fix_home_20_med',
        place: 'home',
        energy: 'med',
        painFlags: [],
      });

      expect(typeof id).toBe('string');
      expect(id).toMatch(/^ses_/);
      expect(mockRun).toHaveBeenCalledTimes(1);

      // Verify SQL contains required fields
      const [sql, params] = mockRun.mock.calls[0];
      expect(sql).toContain('INSERT INTO session');
      expect(params).toContain('fix_home_20_med');
      expect(params).toContain('home');
      expect(params).toContain('med');
    });

    it('serialises painFlags as JSON string', async () => {
      mockRun.mockResolvedValue({ lastInsertRowId: 1, changes: 1 } as never);

      await createSession({
        templateId: 'fix_home_20_med',
        place: 'home',
        energy: 'med',
        painFlags: ['back', 'knees'],
      });

      const params = mockRun.mock.calls[0][1] as unknown[];
      expect(params).toContain(JSON.stringify(['back', 'knees']));
    });
  });

  describe('getSession', () => {
    it('returns session row when found', async () => {
      mockQueryFirst.mockResolvedValue(MOCK_SESSION_ROW);

      const result = await getSession('ses_test_abc');

      expect(result).not.toBeNull();
      expect(result?.id).toBe('ses_test_abc');
      expect(result?.template_id).toBe('fix_home_20_med');
      expect(result?.completed).toBe(0);
    });

    it('returns null when session not found', async () => {
      mockQueryFirst.mockResolvedValue(null);

      const result = await getSession('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('markCompleted', () => {
    it('updates completed flag and duration_min', async () => {
      mockRun.mockResolvedValue({ lastInsertRowId: 0, changes: 1 } as never);

      await markCompleted('ses_test_abc', 25);

      expect(mockRun).toHaveBeenCalledTimes(1);
      const [sql, params] = mockRun.mock.calls[0];
      expect(sql).toContain('UPDATE session');
      expect(params).toContain(25);
      expect(params).toContain('ses_test_abc');
    });

    it('marks completed without duration when not provided', async () => {
      mockRun.mockResolvedValue({ lastInsertRowId: 0, changes: 1 } as never);

      await markCompleted('ses_test_abc');

      expect(mockRun).toHaveBeenCalledTimes(1);
      const [sql] = mockRun.mock.calls[0];
      expect(sql).not.toContain('duration_min');
    });
  });

  describe('getTodaySessions', () => {
    it('returns array of sessions for today', async () => {
      mockQuery.mockResolvedValue([MOCK_SESSION_ROW]);

      const result = await getTodaySessions();

      expect(result).toHaveLength(1);
      expect(mockQuery).toHaveBeenCalledTimes(1);
      const [, params] = mockQuery.mock.calls[0];
      // Should be querying by today's date
      expect(params?.[0]).toBe(new Date().toISOString().slice(0, 10));
    });

    it('returns empty array when no sessions today', async () => {
      mockQuery.mockResolvedValue([]);

      const result = await getTodaySessions();

      expect(result).toHaveLength(0);
    });
  });
});
