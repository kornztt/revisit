import { addDays, initialSchedule, type Question } from '../lib/scheduler';

// 12 sample mistakes so a first-time visitor can try the full loop
// without typing anything. Due dates are relative to "today" so the
// Today queue is never empty on a first visit.
export function seedQuestions(today: string): Question[] {
  const rows: Array<[string, string, string, string, string, string, Question['wrongReason'], number]> = [
    ['Postgrad English', 'vocabulary', 'The committee decided to ___ the meeting until next week. (A) put off (B) put up (C) put on (D) put out', 'A — put off (postpone)', 'C — put on', '"Put off" means postpone; "put on" means wear or stage.', 'concept', 0],
    ['Postgrad English', 'grammar', 'Hardly ___ the station when the train left. (A) he had reached (B) had he reached (C) he reached (D) did he reached', 'B — had he reached', 'A — he had reached', 'Negative adverbials (hardly/scarcely) trigger subject–auxiliary inversion.', 'concept', 1],
    ['Postgrad English', 'reading', 'In the passage, "a double-edged sword" most nearly means…', 'something with both benefits and drawbacks', 'a weapon used in war', 'The author uses it metaphorically for technology that helps and harms.', 'reading', 2],
    ['Postgrad English', 'vocabulary', 'Choose the synonym of "inevitable": (A) avoidable (B) unavoidable (C) invisible (D) invaluable', 'B — unavoidable', 'D — invaluable', 'Inevitable = certain to happen; invaluable = extremely valuable.', 'careless', 0],
    ['Postgrad English', 'translation', 'Translate: 这项政策旨在缩小城乡差距。', 'The policy aims to narrow the urban–rural gap.', 'The policy wants to make city and countryside smaller difference.', 'Use "aim to" and the fixed phrase "narrow the gap".', 'concept', 3],
    ['Postgrad English', 'grammar', 'The number of students who ___ the exam ___ increasing. (A) pass / is (B) passes / are (C) pass / are (D) passes / is', 'A — pass / is', 'C — pass / are', '"The number of" takes a singular verb; the relative clause verb agrees with "students".', 'concept', 1],
    ['Advanced Math', 'limits', 'lim (x→0) sin(3x)/x = ?', '3', '1', 'Use sin(3x)/(3x) → 1, so the limit is 3.', 'calculation', 0],
    ['Advanced Math', 'derivatives', 'Derivative of ln(x²+1)?', '2x/(x²+1)', '1/(x²+1)', 'Chain rule: outer 1/(x²+1), inner derivative 2x.', 'careless', 2],
    ['Advanced Math', 'integrals', '∫₀¹ x·eˣ dx = ?', '1', 'e − 1', 'Integration by parts: [x·eˣ]₀¹ − ∫₀¹ eˣ dx = e − (e−1) = 1.', 'calculation', 1],
    ['Advanced Math', 'series', 'Does Σ 1/(n·ln n) (n≥2) converge?', 'Diverges (integral test)', 'Converges (p-series)', '∫ dx/(x ln x) = ln(ln x) → ∞, so it diverges.', 'concept', 4],
    ['Advanced Math', 'linear algebra', 'Rank of [[1,2],[2,4]]?', '1', '2', 'Row 2 is twice row 1, so only one independent row.', 'reading', 0],
    ['Advanced Math', 'probability', 'Two fair coins: P(exactly one head)?', '1/2', '1/4', 'HT and TH out of 4 outcomes → 2/4 = 1/2.', 'calculation', 3],
  ];
  return rows.map(([subject, tag, stem, correctAnswer, myAnswer, explanation, wrongReason, intervalIndex], i) => {
    const created = addDays(today, -14);
    const q: Question = {
      id: `seed-${i + 1}`, subject, tags: [tag], stem, correctAnswer, myAnswer,
      explanation, source: 'Sample data', wrongReason,
      ...initialSchedule(created), intervalIndex,
      nextReviewDate: i < 6 ? today : addDays(today, i - 4),
      reviewCount: intervalIndex, createdAt: created,
    };
    return q;
  });
}
