import { describe, expect, it } from 'vitest';
import { applyReview, initialSchedule, isDue, type Question } from './scheduler';

const base: Question = {
  id: 'q1', subject: 'English', tags: ['vocabulary'], stem: 's', correctAnswer: 'a',
  myAnswer: 'b', explanation: 'e', source: 'mock', wrongReason: 'concept',
  intervalIndex: 0, nextReviewDate: '2026-12-21', reviewCount: 0,
  status: 'reviewing', createdAt: '2026-12-20',
};

describe('scheduler', () => {
  it('schedules a new mistake for tomorrow', () => {
    expect(initialSchedule('2026-12-20').nextReviewDate).toBe('2026-12-21');
  });
  it('remembered advances 1 -> 3 -> 7 days', () => {
    const a = applyReview(base, 'remembered', '2026-12-21');
    expect(a.intervalIndex).toBe(1);
    expect(a.nextReviewDate).toBe('2026-12-24');
    const b = applyReview(a, 'remembered', '2026-12-24');
    expect(b.nextReviewDate).toBe('2026-12-31');
  });
  it('fuzzy retries tomorrow at the same interval', () => {
    const a = applyReview({ ...base, intervalIndex: 2 }, 'fuzzy', '2026-12-21');
    expect(a.intervalIndex).toBe(2);
    expect(a.nextReviewDate).toBe('2026-12-22');
  });
  it('forgot restarts the cycle', () => {
    const a = applyReview({ ...base, intervalIndex: 3 }, 'forgot', '2026-12-21');
    expect(a.intervalIndex).toBe(0);
    expect(a.nextReviewDate).toBe('2026-12-22');
  });
  it('remembering at 30 days masters the question with a monthly spot check', () => {
    const a = applyReview({ ...base, intervalIndex: 4 }, 'remembered', '2026-12-21');
    expect(a.status).toBe('mastered');
    expect(a.nextReviewDate).toBe('2027-01-20');
  });
  it('due includes overdue questions', () => {
    expect(isDue(base, '2026-12-25')).toBe(true);
    expect(isDue(base, '2026-12-20')).toBe(false);
  });
});
