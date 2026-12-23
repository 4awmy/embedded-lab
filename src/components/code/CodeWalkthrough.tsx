import React, { useState, useEffect } from 'react';
import { PlaybackControls } from '../simulation/SimPanel';

export interface CodeTraceStep {
  line: number;
  explanation: string;
  registers?: Record<string, string>;
  variables?: Record<string, string>;
  console?: string;
  highlight?: string;
}

interface CodeWalkthroughProps {
  title: string;
  language?: string;
  modeLabel: 'Educational Trace' | 'Static Reference' | 'Interactive Subset';
  code: string;
  steps: CodeTraceStep[];
  onStepChange?: (stepIndex: number, step: CodeTraceStep) => void;
}

export const CodeWalkthrough: React.FC<CodeWalkthroughProps> = ({
  title,
  language = 'C',
  modeLabel,
  code,
  steps,
  onStepChange,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const lines = code.trimEnd().split('\n');
  const current = steps[stepIdx] ?? steps[0];

  useEffect(() => {
    onStepChange?.(stepIdx, current);
  }, [stepIdx, current, onStepChange]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, 1200 / speed);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length, speed]);

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-[var(--text-primary)]">{title}</span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
            {language}
          </span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]">
            {modeLabel}
          </span>
        </div>
        <PlaybackControls
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStepBack={() => {
            setIsPlaying(false);
            setStepIdx((s) => Math.max(0, s - 1));
          }}
          onStepForward={() => {
            setIsPlaying(false);
            setStepIdx((s) => Math.min(steps.length - 1, s + 1));
          }}
          onReset={() => {
            setIsPlaying(false);
            setStepIdx(0);
          }}
          canStepBack={stepIdx > 0}
          canStepForward={stepIdx < steps.length - 1}
          speed={speed}
          onSpeedChange={setSpeed}
          stepLabel={`Step ${stepIdx + 1}/${steps.length}`}
        />
      </div>

      <div className="grid lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)]">
        <div className="lg:col-span-3 bg-[var(--bg-code)] p-3 overflow-x-auto">
          <pre className="text-xs leading-6 font-mono text-slate-200">
            {lines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const active = current?.line === lineNum;
              return (
                <div
                  key={lineNum}
                  onClick={() => {
                    const matchIdx = steps.findIndex((s) => s.line === lineNum);
                    if (matchIdx >= 0) {
                      setIsPlaying(false);
                      setStepIdx(matchIdx);
                    }
                  }}
                  className={`flex px-2 rounded cursor-pointer transition ${
                    active ? 'bg-cyan-500/20 text-cyan-100' : 'hover:bg-white/5'
                  }`}
                >
                  <span className="w-8 shrink-0 select-none text-slate-500 text-right pr-3">
                    {lineNum}
                  </span>
                  <span className="whitespace-pre">{lineText || ' '}</span>
                </div>
              );
            })}
          </pre>
        </div>

        <div className="lg:col-span-2 p-4 space-y-3 bg-[var(--bg-surface)]">
          <div>
            <div className="text-xs font-semibold text-[var(--accent-cyan)] mb-1">
              Execution Step {stepIdx + 1} (Line {current?.line})
            </div>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">
              {current?.explanation}
            </p>
          </div>

          {current?.registers && Object.keys(current.registers).length > 0 && (
            <div>
              <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Register State
              </div>
              <div className="space-y-1 font-mono text-xs">
                {Object.entries(current.registers).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between gap-2 px-2.5 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  >
                    <span className="text-[var(--text-secondary)]">{k}</span>
                    <span className="text-[var(--accent-cyan)] font-semibold">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {current?.variables && Object.keys(current.variables).length > 0 && (
            <div>
              <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Variables
              </div>
              <div className="space-y-1 font-mono text-xs">
                {Object.entries(current.variables).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between gap-2 px-2.5 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
                  >
                    <span className="text-[var(--text-secondary)]">{k}</span>
                    <span className="text-emerald-400 font-semibold">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {current?.console && (
            <div>
              <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Console / Hardware Event
              </div>
              <div className="px-2.5 py-1.5 rounded bg-[var(--bg-code)] text-emerald-300 font-mono text-xs">
                &gt; {current.console}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
