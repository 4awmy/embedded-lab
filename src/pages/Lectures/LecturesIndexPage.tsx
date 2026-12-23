import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, FlaskConical, FileText } from 'lucide-react';
import { LECTURES } from '../../content/lectures/lecturesData';
import { LAB_DIRECTORY } from '../Labs/LabsIndexPage';
import { useAppStore } from '../../hooks/useAppStore';

export const LecturesIndexPage: React.FC = () => {
  const { completedLectures, toggleLectureComplete } = useAppStore();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Course Lectures (CCS4207 · Weeks 01–13)
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            All 11 lectures from Dr. Ehab Elsehely with interactive simulations, verified equations, firmware traces, and practice checks.
          </p>
        </div>
        <div className="font-mono text-xs px-3 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-cyan)] tabular-nums">
          Completed: {completedLectures.length} / {LECTURES.length}
        </div>
      </div>

      <div className="grid gap-3">
        {LECTURES.map((lec) => {
          const done = completedLectures.includes(lec.id);
          return (
            <div
              key={lec.id}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[var(--border-strong)] transition"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]">
                    L{String(lec.id).padStart(2, '0')} · {lec.week}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] font-mono flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {lec.slideCount} slides
                  </span>
                  <span className="text-xs text-[var(--text-muted)] font-mono flex items-center gap-1">
                    <FlaskConical className="w-3 h-3" />
                    {LAB_DIRECTORY.filter((l) => l.lectureId === lec.id).length} interactive labs
                  </span>
                </div>
                <Link
                  to={`/lectures/${lec.id}`}
                  className="block text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-cyan)] transition"
                >
                  {lec.title}
                </Link>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{lec.summary}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleLectureComplete(lec.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium border transition cursor-pointer ${
                    done
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{done ? 'Done' : 'Mark Done'}</span>
                </button>
                <Link
                  to={`/lectures/${lec.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:opacity-90 transition"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
