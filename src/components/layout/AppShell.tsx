import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Cpu,
  BookOpen,
  FlaskConical,
  CircuitBoard,
  Code2,
  ClipboardCheck,
  Layers,
  Presentation,
  Sun,
  Moon,
  Menu,
  X,
  CheckCircle2,
  Home,
} from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';

const NAV_ITEMS = [
  { to: '/', label: 'Workspace Home', icon: Home },
  { to: '/lectures', label: 'All 11 Lectures', icon: BookOpen },
  { to: '/labs', label: 'Interactive Labs', icon: FlaskConical },
  { to: '/hardware', label: 'Hardware Explorer', icon: CircuitBoard },
  { to: '/codelab', label: 'Code Laboratory', icon: Code2 },
  { to: '/practice', label: 'Practice & Exam', icon: ClipboardCheck },
  { to: '/projects', label: 'Integrated Projects', icon: Layers },
  { to: '/presentation', label: 'Presentation Mode', icon: Presentation },
];

const LECTURE_NAV = [
  { id: 1, short: 'L01 · Intro to ES' },
  { id: 2, short: 'L02 · Purposes & RT' },
  { id: 3, short: 'L03 · Processors & I/O' },
  { id: 4, short: 'L04 · Digital Logic' },
  { id: 5, short: 'L05 · ARM & TM4C123' },
  { id: 6, short: 'L06 · Memory & Buses' },
  { id: 7, short: 'L07 · Clocks & ADC' },
  { id: 8, short: 'L08 · SPI, I2C, UART' },
  { id: 9, short: 'L09 · Interrupts & NVIC' },
  { id: 10, short: 'L10 · TI-RTOS' },
  { id: 11, short: 'L11 · Intro to FPGA' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, toggleTheme, sidebarOpen, setSidebarOpen, completedLectures, completedLabs } =
    useAppStore();
  const location = useLocation();
  const navigate = useNavigate();

  const isPresentation = location.pathname.startsWith('/presentation');
  if (isPresentation) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-1.5 rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Toggle navigation"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="w-8 h-8 rounded bg-[var(--accent-navy)] border border-[var(--accent-cyan)]/40 flex items-center justify-center text-[var(--accent-cyan)]">
              <Cpu className="w-4 h-4" />
            </span>
            <div>
              <div className="text-sm font-bold tracking-tight leading-none text-[var(--text-primary)]">
                EmbeddedLab
              </div>
              <div className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                CCS4207 · AASTMT
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden md:flex items-center gap-3 text-xs font-mono text-[var(--text-secondary)] px-3 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] tabular-nums">
            <span>Lectures {completedLectures.length}/11</span>
            <span className="text-[var(--border-strong)]">|</span>
            <span>Labs {completedLabs.length}</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/presentation')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--accent-cyan)]/30 hover:bg-[var(--accent-cyan)] hover:text-slate-950 transition cursor-pointer"
          >
            <Presentation className="w-3.5 h-3.5" />
            <span>Present</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
            aria-label="Toggle light and dark theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-14 z-20 h-[calc(100vh-3.5rem)] w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-y-auto transition-transform lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <nav className="p-3 space-y-5" aria-label="Course navigation">
            <div className="space-y-0.5">
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Platform
              </div>
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-2.5 py-2 rounded text-sm font-medium transition ${
                      isActive
                        ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--accent-cyan)]/30'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </div>

            <div className="space-y-0.5">
              <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Lectures (Weeks 1–13)
              </div>
              {LECTURE_NAV.map((lec) => {
                const done = completedLectures.includes(lec.id);
                return (
                  <NavLink
                    key={lec.id}
                    to={`/lectures/${lec.id}`}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-xs font-medium transition ${
                        isActive
                          ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--accent-cyan)]/30'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] border border-transparent'
                      }`
                    }
                  >
                    <span className="truncate">{lec.short}</span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </NavLink>
                );
              })}
            </div>
          </nav>

          <div className="p-3 mt-4 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] space-y-1">
            <div className="font-semibold text-[var(--text-secondary)]">Dr. Ehab Elsehely</div>
            <div>Dev: Omar Hossam Eldin Hamdy</div>
            <div className="font-mono">Offline-Ready Build</div>
          </div>
        </aside>

        {/* Mobile backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 top-14 z-10 bg-black/50 lg:hidden"
          />
        )}

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 pcb-grid">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
