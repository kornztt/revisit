import { useEffect, useMemo, useRef, useState } from 'react';
import {
  INTERVALS, addDays, applyReview, initialSchedule, isDue, retention, todayISO,
  type Question, type ReviewResult, type WrongReason,
} from './lib/scheduler';
import { loadState, saveState } from './lib/db';
import { seedQuestions } from './data/seed';

interface AppState {
  questions: Question[];
  examName: string;
  examDate: string;
  reviewLog: Record<string, number>; // date -> reviews done
}

type Tab = 'today' | 'bank' | 'calendar' | 'stats';

const REASONS: Record<WrongReason, string> = {
  concept: 'Concept gap', careless: 'Careless', reading: 'Misread', calculation: 'Calculation',
};

const emptyState = (): AppState => ({
  questions: [], examName: 'Postgrad entrance exam', examDate: '2027-12-25', reviewLog: {},
});

function encodeShare(qs: Question[]): string {
  const slim = qs.map(({ subject, tags, stem, correctAnswer, explanation }) =>
    ({ subject, tags, stem, correctAnswer, explanation }));
  return 'RV1.' + btoa(unescape(encodeURIComponent(JSON.stringify(slim))));
}

function decodeShare(code: string, today: string): Question[] {
  if (!code.trim().startsWith('RV1.')) throw new Error('Not a ReVisit share code');
  const rows = JSON.parse(decodeURIComponent(escape(atob(code.trim().slice(4))))) as
    Array<Pick<Question, 'subject' | 'tags' | 'stem' | 'correctAnswer' | 'explanation'>>;
  return rows.map((r, i) => ({
    id: `shared-${Date.now()}-${i}`, subject: r.subject || 'Shared', tags: r.tags || [],
    stem: r.stem, correctAnswer: r.correctAnswer, myAnswer: '', explanation: r.explanation || '',
    source: 'Class share code', wrongReason: 'concept' as WrongReason,
    ...initialSchedule(today), createdAt: today,
  }));
}

export default function App() {
  const today = todayISO();
  const [state, setState] = useState<AppState>(emptyState);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>('today');
  const [revealed, setRevealed] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('All');
  const [shareText, setShareText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    subject: 'Postgrad English', tag: '', stem: '', correctAnswer: '',
    myAnswer: '', explanation: '', source: '', wrongReason: 'concept' as WrongReason,
  });

  useEffect(() => {
    loadState<AppState>().then((saved) => {
      if (saved && saved.questions.length > 0) setState(saved);
      else setState({ ...emptyState(), questions: seedQuestions(today) });
      setLoaded(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (loaded) void saveState(state); }, [state, loaded]);

  const due = useMemo(
    () => state.questions.filter((q) => isDue(q, today))
      .sort((a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate)),
    [state.questions, today],
  );
  const mastered = state.questions.filter((q) => q.status === 'mastered').length;
  const subjects = useMemo(
    () => ['All', ...Array.from(new Set(state.questions.map((q) => q.subject)))],
    [state.questions],
  );
  const examDays = Math.max(0, Math.round(
    (new Date(`${state.examDate}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000,
  ));
  const streak = useMemo(() => {
    let n = 0; let cursor = today;
    if (!state.reviewLog[cursor]) cursor = addDays(cursor, -1);
    while (state.reviewLog[cursor]) { n += 1; cursor = addDays(cursor, -1); }
    return n;
  }, [state.reviewLog, today]);

  function review(q: Question, result: ReviewResult) {
    setState((s) => ({
      ...s,
      questions: s.questions.map((x) => (x.id === q.id ? applyReview(x, result, today) : x)),
      reviewLog: { ...s.reviewLog, [today]: (s.reviewLog[today] ?? 0) + 1 },
    }));
    setRevealed(null);
    setNotice(result === 'remembered' ? 'Nice — next revisit scheduled further out.'
      : result === 'fuzzy' ? 'Kept at the same interval — see it again tomorrow.'
        : 'Back to day 1. It will stick this time.');
  }

  function addQuestion() {
    if (!form.stem.trim() || !form.correctAnswer.trim()) {
      setNotice('A question and its correct answer are required.');
      return;
    }
    const q: Question = {
      id: `q-${Date.now()}`, subject: form.subject.trim() || 'General',
      tags: form.tag ? [form.tag.trim()] : [], stem: form.stem.trim(),
      correctAnswer: form.correctAnswer.trim(), myAnswer: form.myAnswer.trim(),
      explanation: form.explanation.trim(), source: form.source.trim() || 'My notebook',
      wrongReason: form.wrongReason, ...initialSchedule(today), createdAt: today,
    };
    setState((s) => ({ ...s, questions: [q, ...s.questions] }));
    setForm({ ...form, stem: '', correctAnswer: '', myAnswer: '', explanation: '', tag: '' });
    setNotice('Saved. First revisit: tomorrow, then day 3, 7, 14 and 30.');
    setTab('bank');
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'revisit-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importJSON(file: File) {
    file.text().then((text) => {
      const parsed = JSON.parse(text) as AppState;
      if (!Array.isArray(parsed.questions)) throw new Error('bad file');
      setState({ ...emptyState(), ...parsed });
      setNotice(`Imported ${parsed.questions.length} questions.`);
    }).catch(() => setNotice('That file is not a ReVisit backup.'));
  }

  const calendar = Array.from({ length: 30 }, (_, i) => {
    const date = addDays(today, i);
    return { date, count: state.questions.filter((q) => q.nextReviewDate === date).length };
  });
  const maxCal = Math.max(1, ...calendar.map((c) => c.count));

  const bySubject = subjects.slice(1).map((subject) => {
    const qs = state.questions.filter((q) => q.subject === subject);
    return { subject, total: qs.length, mastered: qs.filter((q) => q.status === 'mastered').length };
  });
  const byReason = (Object.keys(REASONS) as WrongReason[]).map((r) => ({
    reason: REASONS[r], count: state.questions.filter((q) => q.wrongReason === r).length,
  }));
  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    state.questions.forEach((q) => q.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [state.questions]);

  const curvePoints = Array.from({ length: 31 }, (_, d) =>
    `${(d / 30) * 300},${90 - retention(d, 2) * 80}`).join(' ');

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">ReVisit · Mistake Revisit Cabin</p>
          <h1>Every mistake gets<br />a scheduled revisit.</h1>
          <p className="sub">
            Log a wrong answer once — ReVisit brings it back after 1, 3, 7, 14 and 30 days,
            until it is mastered. No account, no server: everything stays in your browser.
          </p>
        </div>
        <div className="hero-card">
          <span>{state.examName}</span>
          <strong>{examDays} days</strong>
          <span>{due.length} to revisit today · {mastered} mastered · {streak}-day streak</span>
          <label>Exam date
            <input type="date" value={state.examDate}
              onChange={(e) => setState((s) => ({ ...s, examDate: e.target.value }))} />
          </label>
        </div>
      </header>

      <nav className="tabs" aria-label="Main">
        {([['today', `Today (${due.length})`], ['bank', 'Mistake bank'], ['calendar', 'Calendar'], ['stats', 'Stats']] as Array<[Tab, string]>)
          .map(([key, label]) => (
            <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>
          ))}
      </nav>

      {notice && <p className="notice" role="status">{notice}</p>}

      {tab === 'today' && (
        <section>
          {due.length === 0 ? (
            <div className="empty">
              <h2>Queue clear.</h2>
              <p>Nothing is due today. Add a new mistake in the bank, or check the calendar for what is coming.</p>
              <button onClick={() => setTab('bank')}>Add a mistake</button>
            </div>
          ) : due.map((q) => (
            <article className="card" key={q.id}>
              <div className="meta">
                <span className="chip">{q.subject}</span>
                {q.tags.map((t) => <span className="chip soft" key={t}>{t}</span>)}
                <span className="chip soft">Day {INTERVALS[q.intervalIndex]} revisit</span>
                {q.nextReviewDate < today && <span className="chip warn">overdue since {q.nextReviewDate}</span>}
              </div>
              <p className="stem">{q.stem}</p>
              {revealed === q.id ? (
                <>
                  <p><b>Correct:</b> {q.correctAnswer}</p>
                  {q.myAnswer && <p className="muted">You answered: {q.myAnswer}</p>}
                  {q.explanation && <p className="muted">{q.explanation}</p>}
                  <div className="actions">
                    <button className="good" onClick={() => review(q, 'remembered')}>Remembered</button>
                    <button onClick={() => review(q, 'fuzzy')}>Fuzzy</button>
                    <button className="bad" onClick={() => review(q, 'forgot')}>Forgot</button>
                  </div>
                </>
              ) : (
                <button className="reveal" onClick={() => setRevealed(q.id)}>Show answer</button>
              )}
            </article>
          ))}
        </section>
      )}

      {tab === 'bank' && (
        <section className="grid">
          <form className="card form" onSubmit={(e) => { e.preventDefault(); addQuestion(); }}>
            <h2>Log a mistake</h2>
            <label>Subject<input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
            <label>Tag<input placeholder="vocabulary / integrals / …" value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} /></label>
            <label>Question<textarea required rows={3} value={form.stem} onChange={(e) => setForm({ ...form, stem: e.target.value })} /></label>
            <label>Correct answer<input required value={form.correctAnswer} onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })} /></label>
            <label>What I answered<input value={form.myAnswer} onChange={(e) => setForm({ ...form, myAnswer: e.target.value })} /></label>
            <label>Why the correct answer is right<textarea rows={2} value={form.explanation} onChange={(e) => setForm({ ...form, explanation: e.target.value })} /></label>
            <label>Why did I miss it?
              <select value={form.wrongReason} onChange={(e) => setForm({ ...form, wrongReason: e.target.value as WrongReason })}>
                {(Object.keys(REASONS) as WrongReason[]).map((r) => <option key={r} value={r}>{REASONS[r]}</option>)}
              </select>
            </label>
            <button className="primary" type="submit">Save &amp; schedule revisits</button>
          </form>

          <div>
            <div className="row">
              <select aria-label="Filter by subject" value={filter} onChange={(e) => setFilter(e.target.value)}>
                {subjects.map((s) => <option key={s}>{s}</option>)}
              </select>
              <button onClick={exportJSON}>Export JSON</button>
              <button onClick={() => fileRef.current?.click()}>Import JSON</button>
              <input ref={fileRef} type="file" accept="application/json" hidden
                onChange={(e) => e.target.files?.[0] && importJSON(e.target.files[0])} />
              <button onClick={() => { setState({ ...state, questions: seedQuestions(today) }); setNotice('Sample data reloaded.'); }}>
                Reload samples
              </button>
            </div>
            {state.questions.filter((q) => filter === 'All' || q.subject === filter).map((q) => (
              <article className="card slim" key={q.id}>
                <div className="meta">
                  <span className="chip">{q.subject}</span>
                  <span className="chip soft">{q.status === 'mastered' ? 'Mastered' : `next: ${q.nextReviewDate}`}</span>
                  <span className="chip soft">{REASONS[q.wrongReason]}</span>
                </div>
                <p className="stem">{q.stem}</p>
                <p className="muted">Correct: {q.correctAnswer}</p>
                <button className="link" onClick={() =>
                  setState((s) => ({ ...s, questions: s.questions.filter((x) => x.id !== q.id) }))}>
                  Delete
                </button>
              </article>
            ))}

            <div className="card">
              <h2>Class share code</h2>
              <p className="muted">Share your mistake pool with classmates — no account or server needed.
                They paste the code and the questions land in their own cabin.</p>
              <div className="row">
                <button onClick={() => { setShareText(encodeShare(state.questions)); setNotice('Share code generated below.'); }}>
                  Generate code from my bank
                </button>
                <button onClick={() => {
                  try {
                    const imported = decodeShare(shareText, today);
                    setState((s) => ({ ...s, questions: [...imported, ...s.questions] }));
                    setNotice(`Imported ${imported.length} shared questions.`);
                  } catch { setNotice('That is not a valid ReVisit share code.'); }
                }}>Import pasted code</button>
              </div>
              <textarea rows={4} value={shareText} onChange={(e) => setShareText(e.target.value)}
                placeholder="Paste a classmate's RV1.… code here" />
              {topTags.length > 0 && (
                <p className="muted">Most-missed topics: {topTags.map(([t, n]) => `${t} ×${n}`).join(' · ')}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {tab === 'calendar' && (
        <section className="card">
          <h2>Next 30 days of revisits</h2>
          <p className="muted">Each bar is one day. Tall bars mean a heavy review day is coming — plan around it.</p>
          <div className="calendar">
            {calendar.map(({ date, count }) => (
              <div className="day" key={date} title={`${date}: ${count} due`}>
                <div className="bar" style={{ height: `${8 + (count / maxCal) * 90}px` }} />
                <span>{count || ''}</span>
                <small>{date.slice(5)}</small>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'stats' && (
        <section className="grid">
          <div className="card">
            <h2>Mastery by subject</h2>
            {bySubject.map(({ subject, total, mastered: m }) => (
              <div className="stat" key={subject}>
                <span>{subject}</span>
                <div className="track"><div className="fill" style={{ width: `${total ? (m / total) * 100 : 0}%` }} /></div>
                <b>{m}/{total}</b>
              </div>
            ))}
            <h2>Why I miss questions</h2>
            {byReason.map(({ reason, count }) => (
              <div className="stat" key={reason}>
                <span>{reason}</span>
                <div className="track"><div className="fill alt" style={{ width: `${state.questions.length ? (count / state.questions.length) * 100 : 0}%` }} /></div>
                <b>{count}</b>
              </div>
            ))}
          </div>
          <div className="card">
            <h2>Why 1 / 3 / 7 / 14 / 30?</h2>
            <p className="muted">
              Memory fades fast at first, then slowly. Revisiting just before you would forget
              flattens the curve each time — so the gaps grow: 1, 3, 7, 14, then 30 days.
              Answer “forgot” and the question restarts; “fuzzy” retries tomorrow.
            </p>
            <svg viewBox="0 0 300 100" className="curve" role="img" aria-label="Forgetting curve">
              <polyline points={curvePoints} fill="none" stroke="#14532d" strokeWidth="3" />
              {INTERVALS.map((d) => (
                <circle key={d} cx={(d / 30) * 300} cy={90 - retention(d, 2) * 80} r="4" fill="#e8b34b" />
              ))}
            </svg>
            <p className="muted">Dots mark the scheduled revisits at day 1, 3, 7, 14 and 30.</p>
          </div>
        </section>
      )}

      <footer>
        Built by ZUO TIANRUI for Cosmo Hacks 2026 (College+ division). Data lives only in your browser (IndexedDB).
      </footer>
    </div>
  );
}
