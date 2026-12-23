import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Cpu,
  ExternalLink,
  XCircle,
} from 'lucide-react';
import { LECTURES } from '../../content/lectures/lecturesData';
import { QUESTION_BANK } from '../../content/questions/questionBank';
import { useAppStore } from '../../hooks/useAppStore';
import { EquationBox } from '../../components/simulation/SimPanel';
import { Lecture01Labs } from '../../features/lectures/lecture-01/Lecture01Labs';
import { Lecture02Labs } from '../../features/lectures/lecture-02/Lecture02Labs';
import { Lecture03Labs } from '../../features/lectures/lecture-03/Lecture03Labs';
import { Lecture04Labs } from '../../features/lectures/lecture-04/Lecture04Labs';
import { Lecture05Labs } from '../../features/lectures/lecture-05/Lecture05Labs';
import { Lecture06Labs } from '../../features/lectures/lecture-06/Lecture06Labs';
import { Lecture07Labs } from '../../features/lectures/lecture-07/Lecture07Labs';
import { Lecture08Labs } from '../../features/lectures/lecture-08/Lecture08Labs';
import { Lecture09Labs } from '../../features/lectures/lecture-09/Lecture09Labs';
import { Lecture10Labs } from '../../features/lectures/lecture-10/Lecture10Labs';
import { Lecture11Labs } from '../../features/lectures/lecture-11/Lecture11Labs';

const LAB_COMPONENTS: Record<number, React.FC<{ onlyLab?: string }>> = {
  1: Lecture01Labs,
  2: Lecture02Labs,
  3: Lecture03Labs,
  4: Lecture04Labs,
  5: Lecture05Labs,
  6: Lecture06Labs,
  7: Lecture07Labs,
  8: Lecture08Labs,
  9: Lecture09Labs,
  10: Lecture10Labs,
  11: Lecture11Labs,
};

export const LectureDetailPage: React.FC = () => {
  const { lectureId } = useParams();
  const location = useLocation();
  const id = Math.min(11, Math.max(1, Number(lectureId) || 1));
  const lecture = LECTURES.find((l) => l.id === id) ?? LECTURES[0];
  const LabComponent = LAB_COMPONENTS[lecture.id];
  const { completedLectures, toggleLectureComplete, recordPracticeResult } = useAppStore();
  const isDone = completedLectures.includes(lecture.id);

  const lectureQuestions = QUESTION_BANK.filter((q) => q.lectureId === lecture.id).slice(0, 3);
  const [kcAnswers, setKcAnswers] = useState<Record<string, string>>({});
  const [kcChecked, setKcChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setKcAnswers({});
    setKcChecked({});
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 100);
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [id, location.hash]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent-cyan)]">
            <span>Lecture {String(lecture.id).padStart(2, '0')}</span>
            <span>·</span>
            <span>{lecture.week}</span>
            <span>·</span>
            <span>{lecture.slideCount} slides</span>
          </div>
          <button
            type="button"
            onClick={() => toggleLectureComplete(lecture.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition cursor-pointer ${
              isDone
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isDone ? 'Lecture Completed' : 'Mark Lecture Complete'}</span>
          </button>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {lecture.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed max-w-3xl">
            {lecture.summary}
          </p>
        </div>

        <div className="pt-3 border-t border-[var(--border-subtle)]">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
            Learning Objectives
          </div>
          <ul className="grid sm:grid-cols-2 gap-1.5 text-xs sm:text-sm text-[var(--text-secondary)] list-disc pl-5">
            {lecture.objectives.map((obj, idx) => (
              <li key={idx}>{obj}</li>
            ))}
          </ul>
        </div>
      </header>

      {/* Interactive Laboratories for this Lecture */}
      <section className="space-y-2">
        <h2 className="text-xl font-bold text-[var(--text-primary)]">
          Interactive Engineering Laboratories
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Manipulate parameters, registers, and signals directly to observe deterministic hardware/software behavior.
        </p>
        {LabComponent && <LabComponent />}
      </section>

      {/* Structured Theoretical Explanation */}
      <section className="space-y-5">
        <h2 className="text-xl font-bold text-[var(--text-primary)]">
          Course Theory, Equations &amp; Code Walkthroughs
        </h2>
        {lecture.sections.map((sec, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3"
          >
            <h3 className="text-base font-bold text-[var(--text-primary)]">{sec.heading}</h3>
            {sec.body.map((p, pIdx) => (
              <p key={pIdx} className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-3xl">
                {p}
              </p>
            ))}
            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
                {sec.bullets.map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            )}
            {sec.equations &&
              sec.equations.map((eq, eqIdx) => (
                <EquationBox key={eqIdx} label={eq.label}>
                  <div>{eq.formula}</div>
                  {eq.note && (
                    <div className="text-xs font-sans text-[var(--text-muted)] mt-1">{eq.note}</div>
                  )}
                </EquationBox>
              ))}
            {sec.table && (
              <div className="overflow-x-auto rounded border border-[var(--border-subtle)]">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[var(--bg-elevated)] text-[var(--text-primary)]">
                    <tr>
                      {sec.table.headers.map((h) => (
                        <th key={h} className="px-3 py-2 font-semibold border-b border-[var(--border-subtle)]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-secondary)]">
                    {sec.table.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[var(--bg-elevated)]/50">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3 py-2">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {sec.code && (
              <div className="rounded border border-[var(--border-subtle)] overflow-hidden">
                <div className="px-3 py-1.5 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">{sec.code.title}</span>
                  <span className="font-mono text-[var(--accent-cyan)]">{sec.code.language}</span>
                </div>
                <pre className="p-3 bg-[var(--bg-code)] text-slate-200 font-mono text-xs overflow-x-auto leading-5">
                  {sec.code.snippet}
                </pre>
                {sec.code.note && (
                  <div className="px-3 py-1.5 bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
                    {sec.code.note}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Real-world examples & Hardware references */}
      <section className="grid md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2.5">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--accent-cyan)]" />
            <span>Real-World Engineering Examples</span>
          </h3>
          <div className="space-y-2.5">
            {lecture.realWorldExamples.map((ex, idx) => (
              <div key={idx} className="text-xs">
                <div className="font-semibold text-[var(--text-primary)]">{ex.title}</div>
                <div className="text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                  {ex.description}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[var(--accent-cyan)]" />
            <span>Hardware &amp; Source References</span>
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {lecture.hardwareRefs.map((hw) => (
              <Link
                key={hw}
                to="/hardware"
                className="px-2 py-0.5 rounded font-mono text-[11px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent-cyan)] hover:underline"
              >
                {hw}
              </Link>
            ))}
          </div>
          <div className="text-xs text-[var(--text-muted)] space-y-1 pt-2 border-t border-[var(--border-subtle)]">
            <div className="font-semibold text-[var(--text-secondary)]">Primary Source:</div>
            <div className="font-mono">{lecture.sourceFile}</div>
            {lecture.sources.map((src, i) => (
              <div key={i}>• {src}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Knowledge Check */}
      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Lecture {lecture.id} Knowledge Check
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Quick self-assessment before moving to the next lecture.
            </p>
          </div>
          <Link
            to="/practice"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
          >
            <span>Open Full Practice Zone</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {lectureQuestions.map((q) => {
            const val = kcAnswers[q.id] ?? '';
            const checked = kcChecked[q.id];
            const isCorrect =
              val.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase() ||
              (q.type === 'numeric' &&
                !Number.isNaN(Number(val)) &&
                Math.abs(Number(val) - Number(q.correctAnswer)) <= (q.numericTolerance ?? 0.05));

            return (
              <div
                key={q.id}
                className="p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-2.5"
              >
                <div className="text-sm font-medium text-[var(--text-primary)]">{q.prompt}</div>
                {q.type === 'numeric' ? (
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => setKcAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                    placeholder="Type answer..."
                    className="w-56 px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono text-xs"
                  />
                ) : (
                  <div className="grid sm:grid-cols-2 gap-1.5">
                    {(q.options ?? []).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setKcAnswers((p) => ({ ...p, [q.id]: opt }))}
                        className={`text-left px-2.5 py-1.5 rounded border text-xs cursor-pointer ${
                          val === opt
                            ? 'bg-[var(--accent-cyan-soft)] border-[var(--accent-cyan)] text-[var(--accent-cyan)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {!checked ? (
                  <button
                    type="button"
                    disabled={!val}
                    onClick={() => {
                      setKcChecked((p) => ({ ...p, [q.id]: true }));
                      recordPracticeResult({
                        questionId: q.id,
                        lectureId: q.lectureId,
                        topic: q.topic,
                        correct: isCorrect,
                        timestamp: Date.now(),
                      });
                    }}
                    className="px-3 py-1 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 disabled:opacity-40 cursor-pointer"
                  >
                    Check
                  </button>
                ) : (
                  <div
                    className={`p-2.5 rounded text-xs flex items-start gap-2 ${
                      isCorrect
                        ? 'bg-emerald-500/10 text-emerald-200 border border-emerald-500/30'
                        : 'bg-red-500/10 text-red-200 border border-red-500/30'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      {!isCorrect && (
                        <div className="font-semibold mb-0.5">Expected: {q.correctAnswer}</div>
                      )}
                      <div>{q.explanation}</div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Prev / Next Navigation */}
      <nav className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
        {lecture.id > 1 ? (
          <Link
            to={`/lectures/${lecture.id - 1}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold hover:border-[var(--accent-cyan)]"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Lecture {lecture.id - 1}</span>
          </Link>
        ) : (
          <span />
        )}
        {lecture.id < 11 ? (
          <Link
            to={`/lectures/${lecture.id + 1}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[var(--accent-cyan)] text-slate-950 text-xs font-semibold hover:opacity-90"
          >
            <span>Lecture {lecture.id + 1}</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        ) : (
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[var(--accent-cyan)] text-slate-950 text-xs font-semibold hover:opacity-90"
          >
            <span>Integrated Projects</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </nav>
    </div>
  );
};
