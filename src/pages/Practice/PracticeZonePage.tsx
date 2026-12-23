import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  BookOpen,
  Award,
  AlertTriangle,
} from 'lucide-react';
import { QUESTION_BANK, PracticeQuestion } from '../../content/questions/questionBank';
import { useAppStore } from '../../hooks/useAppStore';

export const PracticeZonePage: React.FC = () => {
  const { practiceResults, recordPracticeResult } = useAppStore();
  const [lectureFilter, setLectureFilter] = useState<number | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');

  // Exam state
  const [examActive, setExamActive] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(600);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const filteredQuestions = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      const matchLec = lectureFilter === 'all' || q.lectureId === lectureFilter;
      const matchDiff = difficultyFilter === 'all' || q.difficulty === difficultyFilter;
      return matchLec && matchDiff;
    });
  }, [lectureFilter, difficultyFilter]);

  const activeList = useMemo(() => {
    if (mode === 'exam') {
      return filteredQuestions.slice(0, 15);
    }
    return filteredQuestions;
  }, [mode, filteredQuestions]);

  useEffect(() => {
    if (!examActive || examSubmitted) return;
    if (examSecondsLeft <= 0) {
      setExamSubmitted(true);
      setExamActive(false);
      return;
    }
    const id = window.setInterval(() => setExamSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [examActive, examSubmitted, examSecondsLeft]);

  const isAnswerCorrect = (q: PracticeQuestion, raw: string | undefined): boolean => {
    if (!raw) return false;
    const cleaned = raw.trim().toLowerCase();
    const expected = q.correctAnswer.trim().toLowerCase();
    if (q.type === 'numeric') {
      if (cleaned === expected) return true;
      const numA = Number(cleaned);
      const numB = Number(expected);
      if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
        const tol = q.numericTolerance ?? 0.05;
        return Math.abs(numA - numB) <= tol;
      }
      return false;
    }
    return cleaned === expected;
  };

  const handleCheck = (q: PracticeQuestion) => {
    const correct = isAnswerCorrect(q, answers[q.id]);
    setCheckedIds((prev) => ({ ...prev, [q.id]: true }));
    recordPracticeResult({
      questionId: q.id,
      lectureId: q.lectureId,
      topic: q.topic,
      correct,
      timestamp: Date.now(),
    });
  };

  const handleSubmitExam = () => {
    activeList.forEach((q) => {
      const correct = isAnswerCorrect(q, answers[q.id]);
      recordPracticeResult({
        questionId: q.id,
        lectureId: q.lectureId,
        topic: q.topic,
        correct,
        timestamp: Date.now(),
      });
    });
    setExamSubmitted(true);
    setExamActive(false);
  };

  const startExam = () => {
    setAnswers({});
    setCheckedIds({});
    setExamSubmitted(false);
    setExamSecondsLeft(600);
    setExamActive(true);
  };

  // Weak topic analysis
  const stats = useMemo(() => {
    const entries = Object.values(practiceResults);
    const total = entries.length;
    const correct = entries.filter((e) => e.correct).length;
    const missedByTopic: Record<string, number> = {};
    entries.forEach((e) => {
      if (!e.correct) {
        missedByTopic[e.topic] = (missedByTopic[e.topic] ?? 0) + 1;
      }
    });
    const weakTopics = Object.entries(missedByTopic)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    return { total, correct, weakTopics };
  }, [practiceResults]);

  const examScore = useMemo(() => {
    if (!examSubmitted) return 0;
    return activeList.filter((q) => isAnswerCorrect(q, answers[q.id])).length;
  }, [examSubmitted, activeList, answers]);

  const mins = Math.floor(examSecondsLeft / 60);
  const secs = examSecondsLeft % 60;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Practice Zone &amp; Exam Preparation
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {QUESTION_BANK.length} verified questions across all 11 lectures — labeled by source provenance, with formulas, explanations, and lab links.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('practice');
              setExamActive(false);
            }}
            className={`px-3 py-1.5 rounded text-xs font-semibold border cursor-pointer ${
              mode === 'practice'
                ? 'bg-[var(--accent-cyan)] text-slate-950 border-transparent'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            Practice Mode
          </button>
          <button
            type="button"
            onClick={() => setMode('exam')}
            className={`px-3 py-1.5 rounded text-xs font-semibold border cursor-pointer ${
              mode === 'exam'
                ? 'bg-[var(--accent-cyan)] text-slate-950 border-transparent'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            Timed Exam Mode
          </button>
        </div>
      </div>

      {/* Progress & Weak Topics Bar */}
      <div className="grid md:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="text-xs text-[var(--text-muted)]">Overall Accuracy</div>
          <div className="text-xl font-bold font-mono text-[var(--text-primary)] mt-1 tabular-nums">
            {stats.total > 0 ? `${Math.round((stats.correct / stats.total) * 100)}%` : '—'}
            <span className="text-xs font-normal text-[var(--text-muted)] ml-2">
              ({stats.correct}/{stats.total} answered)
            </span>
          </div>
        </div>
        <div className="md:col-span-2 p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="text-xs text-[var(--text-muted)] mb-1.5">
            Topics Needing Review (Local Progress)
          </div>
          {stats.weakTopics.length === 0 ? (
            <div className="text-xs text-emerald-400">
              No weak topics flagged yet — answer questions below to track mastery.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {stats.weakTopics.map(([topic, count]) => (
                <span
                  key={topic}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-amber-500/15 text-amber-300 border border-amber-500/30"
                >
                  <AlertTriangle className="w-3 h-3" />
                  {topic} ({count} missed)
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span>Lecture:</span>
          <select
            value={lectureFilter}
            onChange={(e) =>
              setLectureFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Lectures (1–11)</option>
            {Array.from({ length: 11 }, (_, i) => i + 1).map((id) => (
              <option key={id} value={id}>
                Lecture {String(id).padStart(2, '0')}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span>Difficulty:</span>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>

        {mode === 'exam' && (
          <div className="ml-auto flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs px-2.5 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent-cyan)] tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
            {!examActive ? (
              <button
                type="button"
                onClick={startExam}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 cursor-pointer"
              >
                {examSubmitted ? 'Retake Exam' : 'Start 10-Min Exam'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitExam}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-emerald-500 text-slate-950 cursor-pointer"
              >
                Submit Exam
              </button>
            )}
          </div>
        )}
      </div>

      {mode === 'exam' && examSubmitted && (
        <div className="p-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Award className="w-6 h-6 text-emerald-400" />
            <div>
              <div className="text-base font-bold text-[var(--text-primary)]">
                Exam Complete: {examScore} / {activeList.length} (
                {Math.round((examScore / Math.max(1, activeList.length)) * 100)}%)
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Review each answer and explanation below.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={startExam}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-surface)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Try Again
          </button>
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-4">
        {activeList.map((q, index) => {
          const userVal = answers[q.id] ?? '';
          const revealed = mode === 'practice' ? Boolean(checkedIds[q.id]) : examSubmitted;
          const correct = isAnswerCorrect(q, userVal);

          return (
            <article
              key={q.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-[var(--accent-cyan)]">
                    #{index + 1} · L{String(q.lectureId).padStart(2, '0')}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                    {q.topic}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-muted)] capitalize">
                    {q.difficulty}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  {q.sourceType} ({q.sourceRef})
                </span>
              </div>

              <p className="text-sm sm:text-base font-medium text-[var(--text-primary)] leading-relaxed">
                {q.prompt}
              </p>

              {q.type === 'numeric' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={userVal}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Enter value (e.g. 1241 or 0x40025400)"
                    className="w-64 px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-sm text-[var(--text-primary)]"
                  />
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-2">
                  {(q.options ?? []).map((opt) => {
                    const selected = userVal === opt;
                    const isOptCorrect = opt === q.correctAnswer;
                    let cls =
                      'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]';
                    if (revealed) {
                      if (isOptCorrect) {
                        cls = 'bg-emerald-500/15 border-emerald-500/60 text-emerald-300';
                      } else if (selected && !isOptCorrect) {
                        cls = 'bg-red-500/15 border-red-500/60 text-red-300';
                      }
                    } else if (selected) {
                      cls =
                        'bg-[var(--accent-cyan-soft)] border-[var(--accent-cyan)] text-[var(--accent-cyan)]';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                        }
                        className={`text-left px-3 py-2 rounded border text-xs sm:text-sm transition cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {mode === 'practice' && !revealed && (
                <div>
                  <button
                    type="button"
                    disabled={!userVal}
                    onClick={() => handleCheck(q)}
                    className="px-3 py-1.5 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    Check Answer
                  </button>
                </div>
              )}

              {revealed && (
                <div
                  className={`p-3 rounded border text-xs sm:text-sm space-y-1.5 ${
                    correct
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                      : 'bg-red-500/10 border-red-500/40 text-red-200'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {correct ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-red-400" />
                        <span>Expected: {q.correctAnswer}</span>
                      </>
                    )}
                  </div>
                  {q.formula && (
                    <div className="font-mono text-xs text-[var(--accent-cyan)]">
                      Formula: {q.formula}
                    </div>
                  )}
                  <p className="text-[var(--text-primary)] leading-relaxed">{q.explanation}</p>
                  <div className="pt-1">
                    <Link
                      to={`/lectures/${q.lectureId}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Review Lecture {q.lectureId} &amp; Interactive Lab
                    </Link>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
