// ReVisit scheduling engine.
// A new mistake is revisited after 1, 3, 7, 14 and 30 days.
// "Remembered" advances to the next interval, "fuzzy" retries tomorrow
// at the same interval, and "forgot" restarts the whole cycle.

export const INTERVALS = [1, 3, 7, 14, 30] as const;

export type WrongReason = 'concept' | 'careless' | 'reading' | 'calculation';
export type ReviewResult = 'remembered' | 'fuzzy' | 'forgot';

export interface Question {
  id: string;
  subject: string;
  tags: string[];
  stem: string;
  correctAnswer: string;
  myAnswer: string;
  explanation: string;
  source: string;
  wrongReason: WrongReason;
  intervalIndex: number; // 0..4 -> INTERVALS
  nextReviewDate: string; // YYYY-MM-DD
  reviewCount: number;
  status: 'reviewing' | 'mastered';
  createdAt: string;
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function todayISO(now = new Date()): string {
  return toISODate(now);
}

/** First review is tomorrow (the 1-day interval). */
export function initialSchedule(createdISO: string): Pick<Question, 'intervalIndex' | 'nextReviewDate' | 'reviewCount' | 'status'> {
  return { intervalIndex: 0, nextReviewDate: addDays(createdISO, INTERVALS[0]), reviewCount: 0, status: 'reviewing' };
}

/** Apply one review result and return the updated question (pure). */
export function applyReview(q: Question, result: ReviewResult, today: string): Question {
  const base = { ...q, reviewCount: q.reviewCount + 1 };
  if (result === 'forgot') {
    return { ...base, intervalIndex: 0, nextReviewDate: addDays(today, INTERVALS[0]), status: 'reviewing' };
  }
  if (result === 'fuzzy') {
    return { ...base, nextReviewDate: addDays(today, 1), status: 'reviewing' };
  }
  // remembered
  if (q.intervalIndex >= INTERVALS.length - 1) {
    // Mastered questions return once a month for a spot check.
    return { ...base, status: 'mastered', nextReviewDate: addDays(today, 30) };
  }
  const next = q.intervalIndex + 1;
  return { ...base, intervalIndex: next, nextReviewDate: addDays(today, INTERVALS[next]), status: 'reviewing' };
}

export function isDue(q: Question, today: string): boolean {
  return q.nextReviewDate <= today;
}

/** Rough memory-retention estimate for the forgetting-curve chart. */
export function retention(daysSinceReview: number, intervalIndex: number): number {
  const strength = INTERVALS[Math.min(intervalIndex, INTERVALS.length - 1)] * 1.6;
  return Math.max(0.05, Math.exp(-daysSinceReview / strength));
}
