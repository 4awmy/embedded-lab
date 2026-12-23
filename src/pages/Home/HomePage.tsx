import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  FlaskConical,
  ClipboardCheck,
  Presentation,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { LECTURES } from '../../content/lectures/lecturesData';
import { LAB_DIRECTORY } from '../Labs/LabsIndexPage';
import { useAppStore } from '../../hooks/useAppStore';

const COURSE_OUTCOMES = [
  'CO1: Make use of the basic concepts of embedded systems with design approaches.',
  'CO2: Categorize the hardware modules required to design an embedded system.',
  'CO3: Construct firmware for embedded systems using register-level and driver approaches.',
  'CO4: Examine hardware and firmware integration in an RTOS environment (TI-RTOS / SYS/BIOS).',
  'CO5: Assess embedded systems using implementation, simulation, and FPGA development tools.',
];

export const HomePage: React.FC = () => {
  const { completedLectures, completedLabs, practiceResults } = useAppStore();

  // Interactive LaunchPad Quick Preview right on Home
  const [rcgc, setRcgc] = useState(true);
  const [pf1, setPf1] = useState(true);
  const [pf2, setPf2] = useState(false);
  const [pf3, setPf3] = useState(false);

  const dataHex =
    '0x' +
    ((pf1 ? 2 : 0) | (pf2 ? 4 : 0) | (pf3 ? 8 : 0))
      .toString(16)
      .toUpperCase()
      .padStart(2, '0');

  const ledColor = !rcgc
    ? '#334155'
    : pf1 && pf2 && pf3
      ? '#f8fafc'
      : pf1 && pf2
        ? '#d946ef'
        : pf1 && pf3
          ? '#facc15'
          : pf2 && pf3
            ? '#22d3ee'
            : pf1
              ? '#ef4444'
              : pf2
                ? '#3b82f6'
                : pf3
                  ? '#10b981'
                  : '#334155';

  const answeredCount = Object.keys(practiceResults).length;
  const correctCount = Object.values(practiceResults).filter((r) => r.correct).length;

  return (
    <div className="space-y-8">
      {/* Top Interactive Engineering Hero (Workbench-first, not marketing fluff) */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              EmbeddedLab — CCS4207 Interactive Simulation Platform
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Complete interactive laboratory covering all 11 lectures of{' '}
              <strong className="text-[var(--text-primary)]">Embedded Systems Programming</strong>{' '}
              (AASTMT · Dr. Ehab Elsehely). Explore ARM Cortex-M4 registers, TM4C123GH6PM peripherals,
              ADC quantization, SPI/I2C/UART waveforms, NVIC interrupts, TI-RTOS scheduling, and FPGA LUTs.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                to="/lectures/5"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:opacity-90 transition"
              >
                <Cpu className="w-4 h-4" />
                <span>Launch Tiva C Lab</span>
              </Link>
              <Link
                to="/labs"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] transition"
              >
                <FlaskConical className="w-4 h-4" />
                <span>All 55 Laboratories</span>
              </Link>
              <Link
                to="/practice"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] transition"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>Exam Prep</span>
              </Link>
              <Link
                to="/presentation"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold border border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)] hover:text-slate-950 transition"
              >
                <Presentation className="w-4 h-4" />
                <span>Presentation Mode</span>
              </Link>
            </div>
          </div>

          {/* Learning Progress Strip */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[var(--border-subtle)] font-mono">
            <div>
              <div className="text-[11px] font-sans text-[var(--text-muted)]">Lectures Completed</div>
              <div className="text-lg font-bold text-[var(--text-primary)] tabular-nums">
                {completedLectures.length} / 11
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-[var(--text-muted)]">Labs Explored</div>
              <div className="text-lg font-bold text-[var(--accent-cyan)] tabular-nums">
                {completedLabs.length} / 55
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-[var(--text-muted)]">Practice Accuracy</div>
              <div className="text-lg font-bold text-emerald-400 tabular-nums">
                {answeredCount > 0 ? `${Math.round((correctCount / answeredCount) * 100)}%` : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Live Virtual Tiva C LaunchPad Preview */}
        <div className="lg:col-span-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Live Preview: EK-TM4C123GXL Port F
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Toggle clock gating &amp; RGB LED bits directly
              </p>
            </div>
            <Link
              to="/lectures/5#lab-5-2"
              className="text-xs font-semibold text-[var(--accent-cyan)] hover:underline"
            >
              Full Board
            </Link>
          </div>

          <div className="flex items-center gap-4 p-3 rounded bg-[var(--bg-code)] border border-[var(--border-subtle)]">
            <svg viewBox="0 0 120 80" className="w-28 h-20 shrink-0">
              <rect x="4" y="4" width="112" height="72" rx="6" fill="#991b1b" stroke="#ef4444" strokeWidth="1.5" />
              <rect x="40" y="22" width="36" height="36" rx="2" fill="#0f172a" stroke="#64748b" strokeWidth="1" />
              <text x="58" y="43" textAnchor="middle" fill="#cbd5e1" fontSize="6" fontFamily="monospace">TM4C123</text>
              <circle cx="96" cy="40" r="8" fill={ledColor} stroke="#e2e8f0" strokeWidth="1.2" />
              <text x="96" y="58" textAnchor="middle" fill="#f8fafc" fontSize="6" fontFamily="monospace">RGB</text>
              <rect x="14" y="16" width="14" height="14" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" />
              <text x="21" y="25" textAnchor="middle" fill="#94a3b8" fontSize="5" fontFamily="monospace">SW1</text>
              <rect x="14" y="50" width="14" height="14" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" />
              <text x="21" y="59" textAnchor="middle" fill="#94a3b8" fontSize="5" fontFamily="monospace">SW2</text>
            </svg>

            <div className="flex-1 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-300">
                <span>RCGCGPIO[5]</span>
                <button
                  type="button"
                  onClick={() => setRcgc((v) => !v)}
                  className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                    rcgc ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {rcgc ? '1 (ON)' : '0 (OFF)'}
                </button>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>PORTF_DATA</span>
                <span className="text-cyan-300">{rcgc ? dataHex : 'FAULT'}</span>
              </div>
              <div className="flex gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPf1((v) => !v)}
                  className={`flex-1 py-1 rounded border text-[11px] cursor-pointer ${
                    pf1 ? 'bg-red-500/25 border-red-400 text-red-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  PF1 R
                </button>
                <button
                  type="button"
                  onClick={() => setPf2((v) => !v)}
                  className={`flex-1 py-1 rounded border text-[11px] cursor-pointer ${
                    pf2 ? 'bg-blue-500/25 border-blue-400 text-blue-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  PF2 B
                </button>
                <button
                  type="button"
                  onClick={() => setPf3((v) => !v)}
                  className={`flex-1 py-1 rounded border text-[11px] cursor-pointer ${
                    pf3 ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  PF3 G
                </button>
              </div>
            </div>
          </div>

          <div className="text-[11px] font-mono text-[var(--text-muted)]">
            GPIO_PORTF_DATA_R = {rcgc ? dataHex : '/* Enable RCGCGPIO bit 5 first */'}
          </div>
        </div>
      </section>

      {/* Featured Interactive Laboratories */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Featured Engineering Laboratories
          </h2>
          <Link to="/projects" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-cyan)] hover:underline">
            <Layers className="w-3.5 h-3.5" />
            <span>Integrated Projects</span>
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { title: 'SPI / I2C / UART Analyzer', sub: 'Lecture 08 · Modes 0–3, SDA ownership, IBRD/FBRD', to: '/lectures/8' },
            { title: 'ADC Oscilloscope & Nyquist', sub: 'Lecture 07 · Sample, Quantize, Encode & Aliasing', to: '/lectures/7' },
            { title: 'NVIC Interrupt Pipeline', sub: 'Lecture 09 · Priority nesting & PF4/PF0 IRQ30', to: '/lectures/9' },
            { title: 'TI-RTOS & FPGA LUT Labs', sub: 'Lectures 10–11 · SYS/BIOS Gantt & VHDL Counter', to: '/lectures/10' },
          ].map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-cyan)]/60 transition flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-sm font-bold text-[var(--text-primary)]">{item.title}</div>
                <div className="text-xs text-[var(--text-secondary)] mt-1">{item.sub}</div>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-cyan)]">
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Complete 11-Lecture Roadmap */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--text-primary)]">
          Complete Course Roadmap (Weeks 01–13)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LECTURES.map((lec) => {
            const done = completedLectures.includes(lec.id);
            return (
              <Link
                key={lec.id}
                to={`/lectures/${lec.id}`}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-cyan)]/60 transition space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[var(--accent-cyan)] font-bold">
                    L{String(lec.id).padStart(2, '0')} · {lec.week}
                  </span>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <span className="text-[var(--text-muted)]">
                      {LAB_DIRECTORY.filter((l) => l.lectureId === lec.id).length} labs
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)]">{lec.title}</div>
                <div className="text-xs text-[var(--text-secondary)] line-clamp-2">{lec.subtitle}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Course Learning Outcomes */}
      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-2.5">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Course Learning Outcomes (CCS4207)
        </h2>
        <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
          {COURSE_OUTCOMES.map((co) => (
            <li key={co}>{co}</li>
          ))}
        </ul>
      </section>
    </div>
  );
};
