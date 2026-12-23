import React from 'react';
import { RotateCcw, Play, Pause, SkipForward, SkipBack, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';

interface SimPanelProps {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  onReset?: () => void;
  actions?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const SimPanel: React.FC<SimPanelProps> = ({
  id,
  title,
  subtitle,
  badge,
  onReset,
  actions,
  children,
  footer,
}) => {
  const { completedLabs, markLabCompleted } = useAppStore();
  const isDone = completedLabs.includes(id);

  return (
    <section
      id={id}
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden my-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
              {title}
            </h3>
            {badge && (
              <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border border-[var(--border-subtle)]">
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition cursor-pointer"
              title="Reset simulation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => markLabCompleted(id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition cursor-pointer ${
              isDone
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-emerald-500/40 hover:text-emerald-400'
            }`}
            title="Mark laboratory explored"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isDone ? 'Explored' : 'Mark Done'}</span>
          </button>
        </div>
      </header>
      <div className="p-4 md:p-5">{children}</div>
      {footer && (
        <div className="px-4 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-secondary)]">
          {footer}
        </div>
      )}
    </section>
  );
};

interface PlaybackControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStepForward?: () => void;
  onStepBack?: () => void;
  onReset: () => void;
  canStepBack?: boolean;
  canStepForward?: boolean;
  speed?: number;
  onSpeedChange?: (speed: number) => void;
  stepLabel?: string;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  onTogglePlay,
  onStepForward,
  onStepBack,
  onReset,
  canStepBack = true,
  canStepForward = true,
  speed,
  onSpeedChange,
  stepLabel,
}) => (
  <div className="flex flex-wrap items-center gap-2">
    {onStepBack && (
      <button
        type="button"
        onClick={onStepBack}
        disabled={!canStepBack}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-40 hover:border-[var(--accent-cyan)] transition cursor-pointer"
        aria-label="Step backward"
      >
        <SkipBack className="w-3.5 h-3.5" />
        <span>Back</span>
      </button>
    )}
    <button
      type="button"
      onClick={onTogglePlay}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[var(--accent-cyan)] text-slate-950 hover:opacity-90 transition cursor-pointer"
    >
      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      <span>{isPlaying ? 'Pause' : 'Run'}</span>
    </button>
    {onStepForward && (
      <button
        type="button"
        onClick={onStepForward}
        disabled={!canStepForward}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-40 hover:border-[var(--accent-cyan)] transition cursor-pointer"
        aria-label="Step forward"
      >
        <span>Step</span>
        <SkipForward className="w-3.5 h-3.5" />
      </button>
    )}
    <button
      type="button"
      onClick={onReset}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition cursor-pointer"
    >
      <RotateCcw className="w-3.5 h-3.5" />
      <span>Reset</span>
    </button>
    {speed !== undefined && onSpeedChange && (
      <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] ml-1">
        <span>Speed</span>
        <select
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs font-mono text-[var(--text-primary)]"
        >
          <option value={0.5}>0.5x</option>
          <option value={1}>1x</option>
          <option value={2}>2x</option>
        </select>
      </label>
    )}
    {stepLabel && (
      <span className="ml-auto text-xs font-mono text-[var(--text-muted)] tabular-nums">
        {stepLabel}
      </span>
    )}
  </div>
);

export const EquationBox: React.FC<{ label?: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div className="my-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 font-mono text-sm text-[var(--text-primary)] overflow-x-auto">
    {label && (
      <div className="text-[11px] font-sans font-semibold uppercase tracking-wider text-[var(--accent-cyan)] mb-1">
        {label}
      </div>
    )}
    <div className="tabular-nums">{children}</div>
  </div>
);
