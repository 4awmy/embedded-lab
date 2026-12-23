import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  X,
  RotateCcw,
} from 'lucide-react';
import { Lecture05Labs } from '../../features/lectures/lecture-05/Lecture05Labs';
import { Lecture07Labs } from '../../features/lectures/lecture-07/Lecture07Labs';
import { Lecture08Labs } from '../../features/lectures/lecture-08/Lecture08Labs';
import { Lecture09Labs } from '../../features/lectures/lecture-09/Lecture09Labs';
import { Lecture10Labs } from '../../features/lectures/lecture-10/Lecture10Labs';
import { Lecture11Labs } from '../../features/lectures/lecture-11/Lecture11Labs';
import { ProjectsPage } from '../Projects/ProjectsPage';
import { PracticeZonePage } from '../Practice/PracticeZonePage';
import { LECTURES } from '../../content/lectures/lecturesData';
import { LAB_DIRECTORY } from '../Labs/LabsIndexPage';

interface DemoSlide {
  id: string;
  title: string;
  subtitle: string;
  talkingPoint: string;
  render: (resetKey: number) => React.ReactNode;
}

const SLIDES: DemoSlide[] = [
  {
    id: 'roadmap',
    title: '1. EmbeddedLab — CCS4207 Course Roadmap',
    subtitle: 'All 11 Lectures (Weeks 01–13) · 55 Interactive Labs · 66 Verified Practice Questions',
    talkingPoint:
      'Built for Dr. Ehab Elsehely\'s Embedded Systems Programming course at AASTMT — transforming static slides into live deterministic engineering experiments.',
    render: () => (
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {LECTURES.map((lec) => (
          <div
            key={lec.id}
            className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-1"
          >
            <div className="text-xs font-mono font-bold text-[var(--accent-cyan)]">
              L{String(lec.id).padStart(2, '0')} · {lec.week} · {LAB_DIRECTORY.filter((l) => l.lectureId === lec.id).length} labs
            </div>
            <div className="text-sm font-bold text-[var(--text-primary)]">{lec.title}</div>
            <div className="text-xs text-[var(--text-secondary)]">{lec.subtitle}</div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'tivac',
    title: '2. Virtual Tiva C LaunchPad (EK-TM4C123GXL)',
    subtitle: 'Interactive TM4C123GH6PM Board · Verified Pinouts & Registers',
    talkingPoint:
      'Students click the MCU, RGB LED (PF1–PF3), SW1 (PF4), SW2 (PF0), and BoosterPack headers to inspect real datasheet registers and pin roles.',
    render: (k) => <Lecture05Labs key={k} onlyLab="lab-5-2" />,
  },
  {
    id: 'gpio',
    title: '3. GPIO Register & Clock Gating Simulator',
    subtitle: 'Live Bit-Level RCGCGPIO, LOCK (0x4C4F434B), DIR, DEN & DATA',
    talkingPoint:
      'Toggle clock gating off to demonstrate why TM4C123 peripherals fault when accessed before RCGCGPIO is enabled, then drive PF1–PF3 live.',
    render: (k) => <Lecture05Labs key={k} onlyLab="lab-5-3" />,
  },
  {
    id: 'adc',
    title: '4. ADC Oscilloscope & Dual-Convention Quantizer',
    subtitle: 'Sample -> Quantize -> Encode · Ideal 2^N vs Instructor (2^N - 1)',
    talkingPoint:
      'Adjust bit depth and reference voltage to show quantization error shrinking and clipping when Vin exceeds Vref.',
    render: (k) => <Lecture07Labs key={k} onlyLab="lab-7-2" />,
  },
  {
    id: 'protocols',
    title: '5. SPI 4-Mode Logic Analyzer & Protocol Suite',
    subtitle: 'CPOL/CPHA Modes 0–3, I2C SDA Ownership & UART5 IBRD/FBRD',
    talkingPoint:
      'Switch between SPI Modes 0–3 to watch sampling vs shift edges update in real time — including the Lecture 8 ADS1118 example.',
    render: (k) => <Lecture08Labs key={k} onlyLab="lab-8-1" />,
  },
  {
    id: 'interrupts',
    title: '6. Interrupt Pipeline & NVIC Priority Nesting',
    subtitle: 'External Event -> RIS -> IM -> NVIC -> CPU -> ISR -> ICR',
    talkingPoint:
      'Disable any gate in the chain to show where an interrupt is blocked, or forget to clear GPIOICR to demonstrate infinite ISR re-entry.',
    render: (k) => <Lecture09Labs key={k} onlyLab="lab-9-2" />,
  },
  {
    id: 'rtos',
    title: '7. TI-RTOS / SYS/BIOS Preemptive Scheduler',
    subtitle: 'Hwi > Swi > Task (0–31, higher # = higher priority) > Idle',
    talkingPoint:
      'Configure tasks with arrivals, durations, and priorities to inspect Gantt preemption, response times, and deadline misses.',
    render: (k) => <Lecture10Labs key={k} onlyLab="lab-10-1" />,
  },
  {
    id: 'fpga',
    title: '8. FPGA Lookup Table (LUT) & Hardware Concurrency',
    subtitle: 'Configurable 2^k SRAM Truth Table inside a CLB',
    talkingPoint:
      'Program SRAM bits directly to synthesize any 2-input or 3-input Boolean gate in reconfigurable hardware rather than sequential CPU instructions.',
    render: (k) => <Lecture11Labs key={k} onlyLab="lab-11-2" />,
  },
  {
    id: 'integrated',
    title: '9. Integrated Engineering Projects & Virtual Workbench',
    subtitle: 'Smart Thermostat, Digital Voltmeter, TRAX Virtual Robot & FPGA Counter',
    talkingPoint:
      'Unites multiple lectures into end-to-end systems sharing a unified simulation state.',
    render: (k) => <ProjectsPage key={k} />,
  },
  {
    id: 'practice',
    title: '10. Practice Zone & Timed Exam Preparation',
    subtitle: '66 Course-Aligned Questions · Source Provenance · Weak-Topic Tracking',
    talkingPoint:
      'Students test themselves with instant formulas, explanations, and direct links back to each interactive lab.',
    render: (k) => <PracticeZonePage key={k} />,
  },
];

export const PresentationPage: React.FC = () => {
  const navigate = useNavigate();
  const [idx, setIdx] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const slide = SLIDES[idx];

  const prev = useCallback(() => setIdx((i) => Math.max(0, i - 1)), []);
  const next = useCallback(() => setIdx((i) => Math.min(SLIDES.length - 1, i + 1)), []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') navigate('/');
      else if (e.key === 'r' || e.key === 'R') setResetKey((k) => k + 1);
      else if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, navigate, toggleFullscreen]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Minimal Presentation Header */}
      <header className="sticky top-0 z-30 h-14 px-5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[var(--accent-cyan)] text-slate-950 shrink-0 tabular-nums">
            {idx + 1} / {SLIDES.length}
          </span>
          <div className="truncate">
            <div className="text-sm sm:text-base font-bold truncate">{slide.title}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-elevated)] cursor-pointer"
            title="Reset current demo (R)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-elevated)] cursor-pointer"
            title="Toggle fullscreen (F)"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Fullscreen</span>
          </button>
          <button
            type="button"
            onClick={prev}
            disabled={idx === 0}
            className="p-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-40 cursor-pointer"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={next}
            disabled={idx === SLIDES.length - 1}
            className="p-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-40 cursor-pointer"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-semibold bg-red-500/15 text-red-300 border border-red-500/40 cursor-pointer"
            title="Exit Presentation Mode (Esc)"
          >
            <X className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </header>

      {/* Slide Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-6 space-y-4">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[var(--accent-cyan)]">{slide.subtitle}</p>
          <p className="text-sm text-[var(--text-secondary)]">{slide.talkingPoint}</p>
        </div>
        <div>{slide.render(resetKey)}</div>
      </main>

      {/* Slide Quick Jump Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIdx(i)}
              className={`px-2 py-0.5 rounded font-mono cursor-pointer transition ${
                i === idx
                  ? 'bg-[var(--accent-cyan)] text-slate-950 font-bold'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="text-[11px] font-mono text-[var(--text-muted)]">
          Keys: ← / → Navigate · R Reset · F Fullscreen · Esc Exit
        </div>
      </footer>
    </div>
  );
};
