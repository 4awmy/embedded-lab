import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Cpu,
  Layers,
  Lock,
  Radio,
  ShieldAlert,
} from 'lucide-react';
import { SimPanel, PlaybackControls } from '../../../components/simulation/SimPanel';
import {
  createSemaphore,
  simulateRtosSchedule,
  stepSemaphore,
  type RtosTaskInput,
  type SemaphoreMode,
  type SemaphoreState,
} from '../../../simulation/rtos/rtosSim';

// ============================================================================
// Lab 10.1: RTOS Preemptive Scheduler & Gantt Chart
// ============================================================================

const DEFAULT_RTOS_TASKS: RtosTaskInput[] = [
  { id: 'T1', name: 'Control Loop', kind: 'Task', priority: 15, arrival: 2, execution: 4, deadline: 8 },
  { id: 'T2', name: 'Sensor Read', kind: 'Task', priority: 10, arrival: 0, execution: 4, deadline: 12, blockAtExecTick: 2, unblockAtTime: 7 },
  { id: 'T3', name: 'Telemetry', kind: 'Task', priority: 6, arrival: 1, execution: 5, deadline: 16 },
  { id: 'T4', name: 'Logger', kind: 'Task', priority: 2, arrival: 0, execution: 3, deadline: 18 },
];

const TASK_COLORS: Record<string, string> = {
  T1: '#22d3ee',
  T2: '#10b981',
  T3: '#f59e0b',
  T4: '#a78bfa',
  IDLE: '#475569',
};

const RtosSchedulerLab: React.FC = () => {
  const [tasks, setTasks] = useState<RtosTaskInput[]>(DEFAULT_RTOS_TASKS);
  const [horizon] = useState(20);
  const [cursor, setCursor] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const schedule = useMemo(() => simulateRtosSchedule(tasks, horizon), [tasks, horizon]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCursor((c) => {
        if (c >= horizon - 1) {
          setIsPlaying(false);
          return c;
        }
        return c + 1;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [isPlaying, horizon]);

  const updateTask = (
    id: string,
    field: 'arrival' | 'execution' | 'priority' | 'deadline',
    val: number,
  ) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: val } : t)));
  };

  const currentTick = schedule.timeline[cursor];

  return (
    <SimPanel
      id="lab-10-1"
      title="Lab 10.1 — RTOS Preemptive Scheduler & Gantt Chart"
      subtitle="SYS/BIOS fixed-priority preemptive scheduling where LARGER numeric priority = HIGHER urgency (0..31)."
      badge="SYS/BIOS Scheduler"
      onReset={() => {
        setTasks(DEFAULT_RTOS_TASKS);
        setCursor(0);
        setIsPlaying(false);
      }}
      footer={
        <span>
          Utilization: <strong>{schedule.utilizationPct.toFixed(1)}%</strong> | Preemptions:{' '}
          <strong>{schedule.preemptions}</strong> | Idle Ticks: <strong>{schedule.idleTicks}</strong>
        </span>
      }
    >
      {/* Task Config Table */}
      <div className="overflow-x-auto mb-4">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-left">
              <th className="py-2 pr-2">Task</th>
              <th className="py-2 px-2">Priority (0–31, ↑=High)</th>
              <th className="py-2 px-2">Arrival</th>
              <th className="py-2 px-2">Exec</th>
              <th className="py-2 px-2">Deadline</th>
              <th className="py-2 pl-2 text-right">Wait / Resp / Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => {
              const m = schedule.metrics.find((x) => x.id === task.id);
              return (
                <tr key={task.id} className="border-b border-[var(--border-subtle)]/60">
                  <td className="py-2 pr-2 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full mr-2"
                      style={{ backgroundColor: TASK_COLORS[task.id] }}
                    />
                    {task.id}: {task.name}
                    {task.blockAtExecTick !== undefined && (
                      <span className="ml-1.5 text-[10px] font-mono text-amber-400">(I/O block)</span>
                    )}
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      min={0}
                      max={31}
                      value={task.priority}
                      onChange={(e) =>
                        updateTask(task.id, 'priority', Math.max(0, Math.min(31, Number(e.target.value))))
                      }
                      className="w-16 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={task.arrival}
                      onChange={(e) =>
                        updateTask(task.id, 'arrival', Math.max(0, Math.min(15, Number(e.target.value))))
                      }
                      className="w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={task.execution}
                      onChange={(e) =>
                        updateTask(task.id, 'execution', Math.max(1, Math.min(10, Number(e.target.value))))
                      }
                      className="w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={task.deadline ?? 20}
                      onChange={(e) =>
                        updateTask(task.id, 'deadline', Math.max(1, Math.min(20, Number(e.target.value))))
                      }
                      className="w-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="py-2 pl-2 text-right font-mono whitespace-nowrap">
                    {m && (
                      <>
                        <span className="text-[var(--text-secondary)]">
                          W={m.waitingTime} R={m.responseTime ?? '—'}{' '}
                        </span>
                        {m.deadlineMissed ? (
                          <span className="px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 font-bold">
                            MISS
                          </span>
                        ) : m.completed ? (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                            MET
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">
                            INC
                          </span>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Step Controls */}
      <div className="mb-3">
        <PlaybackControls
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStepBack={() => setCursor((c) => Math.max(0, c - 1))}
          onStepForward={() => setCursor((c) => Math.min(horizon - 1, c + 1))}
          onReset={() => {
            setIsPlaying(false);
            setCursor(0);
          }}
          canStepBack={cursor > 0}
          canStepForward={cursor < horizon - 1}
          stepLabel={`Tick t = ${cursor} / ${horizon - 1}`}
        />
      </div>

      {/* Gantt Chart */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
        <div className="min-w-[600px] space-y-1.5">
          {[...tasks.map((t) => ({ id: t.id, label: `${t.id} (P${t.priority})` })), { id: 'IDLE', label: 'Idle (WFI)' }].map(
            (row) => (
              <div key={row.id} className="flex items-center gap-2">
                <div className="w-24 shrink-0 text-[11px] font-mono text-[var(--text-secondary)]">
                  {row.label}
                </div>
                <div
                  className="flex-1 grid gap-0.5"
                  style={{ gridTemplateColumns: `repeat(${horizon}, minmax(22px, 1fr))` }}
                >
                  {schedule.timeline.map((tick) => {
                    const isRun = tick.activeTaskId === row.id;
                    const isReady = !isRun && tick.readyIds.includes(row.id);
                    const isBlocked = tick.blockedIds.includes(row.id);
                    const isCursor = tick.time === cursor;
                    const color = TASK_COLORS[row.id] ?? '#64748b';

                    return (
                      <button
                        key={tick.time}
                        type="button"
                        onClick={() => setCursor(tick.time)}
                        className={`h-7 rounded-sm text-[10px] font-mono flex items-center justify-center transition cursor-pointer ${
                          isCursor ? 'ring-2 ring-[var(--accent-cyan)] ring-offset-1 ring-offset-[var(--bg-canvas)]' : ''
                        }`}
                        style={{
                          backgroundColor: isRun
                            ? color
                            : isBlocked
                              ? 'rgba(239, 68, 68, 0.2)'
                              : isReady
                                ? `${color}28`
                                : 'var(--bg-elevated)',
                          color: isRun
                            ? '#09111f'
                            : isBlocked
                              ? '#ef4444'
                              : 'var(--text-muted)',
                        }}
                        title={`t=${tick.time} | ${row.label}: ${
                          isRun ? 'RUNNING' : isBlocked ? 'BLOCKED' : isReady ? 'READY' : '—'
                        }`}
                      >
                        {isRun ? 'RUN' : isBlocked ? 'BLK' : isReady ? 'RDY' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            ),
          )}

          {/* Tick Axis */}
          <div className="flex items-center gap-2 pt-1">
            <div className="w-24 shrink-0 text-[10px] font-mono text-[var(--text-muted)]">Tick</div>
            <div
              className="flex-1 grid gap-0.5"
              style={{ gridTemplateColumns: `repeat(${horizon}, minmax(22px, 1fr))` }}
            >
              {schedule.timeline.map((tick) => (
                <div
                  key={tick.time}
                  className={`text-center text-[10px] font-mono ${
                    tick.time === cursor
                      ? 'font-bold text-[var(--accent-cyan)]'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {tick.time}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Cursor Inspector */}
      {currentTick && (
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2 text-xs font-mono">
          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
            <span className="text-[var(--text-muted)]">Running @ t={cursor}: </span>
            <strong className="text-[var(--accent-cyan)]">{currentTick.activeTaskName}</strong>
          </div>
          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
            <span className="text-[var(--text-muted)]">Ready Queue: </span>
            <strong className="text-[var(--text-primary)]">
              {currentTick.readyIds.length > 0 ? currentTick.readyIds.join(', ') : 'Empty'}
            </strong>
          </div>
          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
            <span className="text-[var(--text-muted)]">Blocked: </span>
            <strong className="text-red-400">
              {currentTick.blockedIds.length > 0 ? currentTick.blockedIds.join(', ') : 'None'}
            </strong>
          </div>
        </div>
      )}
    </SimPanel>
  );
};

// ============================================================================
// Lab 10.2: SYS/BIOS Execution Hierarchy
// ============================================================================

interface HierarchyThread {
  id: string;
  label: string;
  kind: 'Hwi' | 'Swi' | 'Task' | 'Idle';
  rank: number;
  priority: number;
  color: string;
}

const HIERARCHY_THREADS: HierarchyThread[] = [
  { id: 'hwi', label: 'Hwi (Hardware ISR)', kind: 'Hwi', rank: 4, priority: 31, color: '#ef4444' },
  { id: 'swi', label: 'Swi (Software Int)', kind: 'Swi', rank: 3, priority: 15, color: '#f59e0b' },
  { id: 'task-hi', label: 'Task High (Prio 10)', kind: 'Task', rank: 2, priority: 10, color: '#22d3ee' },
  { id: 'task-lo', label: 'Task Low (Prio 5)', kind: 'Task', rank: 1, priority: 5, color: '#a78bfa' },
  { id: 'idle', label: 'Idle Loop (Background)', kind: 'Idle', rank: 0, priority: 0, color: '#64748b' },
];

const SysBiosHierarchyLab: React.FC = () => {
  const [activeIds, setActiveIds] = useState<string[]>(['idle']);
  const [trace, setTrace] = useState<string[]>([
    'System booted -> Idle Loop running.',
  ]);

  const activeThread = useMemo(() => {
    const candidates = HIERARCHY_THREADS.filter((t) => activeIds.includes(t.id));
    candidates.sort((a, b) => b.rank - a.rank);
    return candidates[0] ?? HIERARCHY_THREADS[HIERARCHY_THREADS.length - 1];
  }, [activeIds]);

  const toggleThread = (thread: HierarchyThread) => {
    if (thread.id === 'idle') return;
    setActiveIds((prev) => {
      const exists = prev.includes(thread.id);
      const next = exists ? prev.filter((id) => id !== thread.id) : [...prev, thread.id];
      const nextWinner = HIERARCHY_THREADS.filter((t) => next.includes(t.id)).sort(
        (a, b) => b.rank - a.rank,
      )[0];
      setTrace((tr) =>
        [
          exists
            ? `Completed ${thread.label} -> Scheduler resumes ${nextWinner.label}`
            : `Triggered ${thread.label} -> ${
                nextWinner.id === thread.id
                  ? `PREEMPTED to ${thread.label}!`
                  : `Pending (blocked by higher ${nextWinner.label})`
              }`,
          ...tr,
        ].slice(0, 6),
      );
      return next;
    });
  };

  const reset = () => {
    setActiveIds(['idle']);
    setTrace(['Reset -> Idle Loop running. Trigger threads to test Hwi > Swi > Task > Idle.']);
  };

  return (
    <SimPanel
      id="lab-10-2"
      title="Lab 10.2 — SYS/BIOS Execution Hierarchy"
      subtitle="Trigger Hwi, Swi, Task High, and Task Low in any order to verify strict Hwi > Swi > Task > Idle preemption."
      badge="Thread Priority Tiers"
      onReset={reset}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          {HIERARCHY_THREADS.map((t) => {
            const isPending = activeIds.includes(t.id);
            const isRunning = activeThread.id === t.id;
            return (
              <div
                key={t.id}
                className={`flex items-center justify-between rounded-lg border p-3 transition ${
                  isRunning
                    ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)]'
                    : isPending
                      ? 'border-amber-500/40 bg-amber-500/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: t.color }}
                  />
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)]">{t.label}</div>
                    <div className="text-[10px] font-mono text-[var(--text-muted)]">
                      {isRunning
                        ? 'RUNNING ON CPU'
                        : isPending
                          ? 'READY / PREEMPTED'
                          : 'INACTIVE'}
                    </div>
                  </div>
                </div>
                {t.id !== 'idle' && (
                  <button
                    type="button"
                    onClick={() => toggleThread(t)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded border transition cursor-pointer ${
                      isPending
                        ? 'border-red-500/40 bg-red-500/15 text-red-400'
                        : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]'
                    }`}
                  >
                    {isPending ? 'Complete' : 'Trigger'}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Current CPU Context
            </div>
            <div
              className="rounded-lg border p-4 text-center"
              style={{
                borderColor: activeThread.color,
                backgroundColor: `${activeThread.color}18`,
              }}
            >
              <div className="text-[11px] font-mono uppercase text-[var(--text-secondary)]">
                Tier: {activeThread.kind}
              </div>
              <div className="text-lg font-bold text-[var(--text-primary)] mt-1">
                {activeThread.label}
              </div>
            </div>
          </div>

          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3 font-mono text-[11px] text-slate-200 space-y-1">
            {trace.map((line, idx) => (
              <div key={idx} className={idx === 0 ? 'text-cyan-300' : 'text-slate-400'}>
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 10.3: Semaphore Producer-Consumer Simulator
// ============================================================================

const SemaphoreSimLab: React.FC = () => {
  const [mode, setMode] = useState<SemaphoreMode>('binary');
  const [sem, setSem] = useState<SemaphoreState>(() => createSemaphore('binary', 0, 1));
  const [history, setHistory] = useState<{ event: string; outcome: string }[]>([]);

  const switchMode = (nextMode: SemaphoreMode) => {
    setMode(nextMode);
    setSem(createSemaphore(nextMode, 0, nextMode === 'binary' ? 1 : 4));
    setHistory([]);
  };

  const dispatch = (type: 'pend' | 'post', taskId: string) => {
    const res = stepSemaphore(sem, { type, taskId });
    setSem(res.state);
    setHistory((prev) => [{ event: res.state.lastEvent, outcome: res.outcome }, ...prev].slice(0, 7));
  };

  return (
    <SimPanel
      id="lab-10-3"
      title="Lab 10.3 — Semaphore Producer-Consumer Simulator"
      subtitle="Step through Timer Hwi Semaphore_post() and Consumer Task Semaphore_pend() with live count and wait queue."
      badge={mode === 'binary' ? 'Binary Semaphore' : 'Counting Semaphore'}
      onReset={() => switchMode(mode)}
      actions={
        <div className="flex rounded border border-[var(--border-subtle)] overflow-hidden text-xs">
          {(['binary', 'counting'] as SemaphoreMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className={`px-2.5 py-1 capitalize cursor-pointer ${
                mode === m
                  ? 'bg-[var(--accent-cyan)] text-slate-950 font-semibold'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      }
      footer={<span>Latest event: {sem.lastEvent}</span>}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {/* Producer */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1">
              Producer (Timer Hwi)
            </div>
            <p className="text-xs text-[var(--text-secondary)] mb-4">
              ISRs never block — they signal readiness via non-blocking{' '}
              <code>Semaphore_post()</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch('post', 'Timer_Hwi')}
            className="w-full py-2.5 px-3 rounded bg-emerald-500 text-slate-950 font-mono text-xs font-bold hover:opacity-90 transition cursor-pointer"
          >
            Semaphore_post()
          </button>
        </div>

        {/* Semaphore State */}
        <div className="rounded-lg border border-[var(--accent-cyan)]/40 bg-[var(--bg-canvas)] p-4 flex flex-col justify-between">
          <div className="text-center">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
              Semaphore Object
            </div>
            <div className="text-3xl font-mono font-bold text-[var(--text-primary)] my-2">
              {sem.count}{' '}
              <span className="text-sm text-[var(--text-muted)]">/ {sem.maxCount}</span>
            </div>
            <div className="flex justify-center gap-1.5 mb-3">
              {Array.from({ length: sem.maxCount }).map((_, i) => (
                <div
                  key={i}
                  className={`w-6 h-6 rounded border ${
                    i < sem.count
                      ? 'bg-emerald-500 border-emerald-400'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-strong)]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
            <div className="text-[10px] font-mono uppercase text-[var(--text-muted)] mb-1">
              Blocked Wait Queue (FIFO)
            </div>
            <div className="flex flex-wrap gap-1.5 min-h-[24px]">
              {sem.waitQueue.length === 0 ? (
                <span className="text-xs font-mono text-[var(--text-muted)]">Empty</span>
              ) : (
                sem.waitQueue.map((taskId) => (
                  <span
                    key={taskId}
                    className="px-2 py-0.5 rounded bg-red-500/20 border border-red-500/40 text-red-400 font-mono text-[11px]"
                  >
                    {taskId}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Consumers */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-cyan)] mb-1">
              Consumer Tasks
            </div>
            <p className="text-xs text-[var(--text-secondary)] mb-3">
              Calling <code>Semaphore_pend()</code> consumes a token or blocks in the wait queue if{' '}
              <code>count == 0</code>.
            </p>
          </div>
          <div className="space-y-2">
            {['Task_A', 'Task_B', 'Task_C'].map((taskId) => {
              const isBlocked = sem.waitQueue.includes(taskId);
              return (
                <button
                  key={taskId}
                  type="button"
                  disabled={isBlocked}
                  onClick={() => dispatch('pend', taskId)}
                  className="w-full py-2 px-3 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-mono text-xs font-semibold hover:border-[var(--accent-cyan)] disabled:opacity-45 transition cursor-pointer flex justify-between"
                >
                  <span>{taskId}: Semaphore_pend()</span>
                  {isBlocked && <span className="text-red-400">BLOCKED</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Event History */}
      {history.length > 0 && (
        <div className="mt-4 rounded border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3 font-mono text-[11px] space-y-1">
          {history.map((h, i) => (
            <div key={i} className="flex items-center justify-between gap-2 text-slate-300">
              <span>{h.event}</span>
              <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">
                {h.outcome}
              </span>
            </div>
          ))}
        </div>
      )}
    </SimPanel>
  );
};

// ============================================================================
// Lab 10.4: Inter-Task Communication Pipeline
// ============================================================================

interface SensorPacket {
  id: number;
  tempC: number;
}

const IpcPipelineLab: React.FC = () => {
  const [nextId, setNextId] = useState(1);
  const [queue, setQueue] = useState<SensorPacket[]>([]);
  const [processingPkt, setProcessingPkt] = useState<SensorPacket | null>(null);
  const [eventFlag, setEventFlag] = useState(false);
  const [outputs, setOutputs] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [droppedCount, setDroppedCount] = useState(0);

  const MAX_Q = 4;

  const injectPacket = () => {
    const pkt: SensorPacket = {
      id: nextId,
      tempC: Number((22 + ((nextId * 7) % 15) * 0.4).toFixed(1)),
    };
    setNextId((n) => n + 1);
    setQueue((q) => {
      if (q.length >= MAX_Q) {
        setDroppedCount((d) => d + 1);
        return q;
      }
      return [...q, pkt];
    });
  };

  const stepPipeline = () => {
    // Stage 3: Output task consumes Event Flag
    if (eventFlag && processingPkt) {
      setOutputs((prev) =>
        [`Packet #${processingPkt.id} (${processingPkt.tempC} °C) -> UART TX`, ...prev].slice(0, 5),
      );
      setEventFlag(false);
      setProcessingPkt(null);
      return;
    }

    // Stage 2: Processing task pulls from Message Queue and raises Event Flag
    if (!processingPkt && queue.length > 0) {
      const [head, ...rest] = queue;
      setQueue(rest);
      setProcessingPkt(head);
      setEventFlag(true);
      return;
    }

    // If empty during auto-play, inject a packet
    if (isPlaying) {
      injectPacket();
    }
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(stepPipeline, 900);
    return () => window.clearInterval(timer);
  });

  const reset = () => {
    setIsPlaying(false);
    setNextId(1);
    setQueue([]);
    setProcessingPkt(null);
    setEventFlag(false);
    setOutputs([]);
    setDroppedCount(0);
  };

  return (
    <SimPanel
      id="lab-10-4"
      title="Lab 10.4 — Inter-Task Communication Pipeline"
      subtitle="Decouple Sensor Task -> Message Queue -> Processing Task -> Event Flag -> Output Task."
      badge="Queues & Events"
      onReset={reset}
      footer={
        <span>
          Queue Capacity: <strong>{queue.length} / {MAX_Q}</strong> | Dropped (Queue Full):{' '}
          <strong>{droppedCount}</strong>
        </span>
      }
    >
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          type="button"
          onClick={injectPacket}
          className="px-3 py-1.5 text-xs font-semibold rounded bg-emerald-500 text-slate-950 hover:opacity-90 transition cursor-pointer"
        >
          + Inject Sensor Packet
        </button>
        <PlaybackControls
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStepForward={stepPipeline}
          onReset={reset}
        />
      </div>

      {/* 5-Stage Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-2 items-stretch">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-[11px] font-bold text-emerald-400">1. Sensor Task</div>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1">
            Samples ADC and calls <code>Mailbox_post()</code>.
          </p>
          <div className="mt-2 font-mono text-xs text-[var(--text-primary)]">
            Next Seq: #{nextId}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--accent-cyan)]/40 bg-[var(--bg-canvas)] p-3">
          <div className="text-[11px] font-bold text-[var(--accent-cyan)]">
            2. Message Queue ({queue.length}/{MAX_Q})
          </div>
          <div className="mt-2 space-y-1 min-h-[56px]">
            {queue.length === 0 ? (
              <div className="text-[11px] font-mono text-[var(--text-muted)]">Empty FIFO</div>
            ) : (
              queue.map((p) => (
                <div
                  key={p.id}
                  className="px-2 py-0.5 rounded bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] font-mono text-[11px]"
                >
                  #{p.id}: {p.tempC}°C
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-[11px] font-bold text-amber-400">3. Processing Task</div>
          <p className="text-[11px] text-[var(--text-secondary)] mt-1">
            Filters sample & sets event bit.
          </p>
          <div className="mt-2 font-mono text-xs text-[var(--text-primary)]">
            {processingPkt ? `Active: #${processingPkt.id}` : 'Waiting on Queue'}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between">
          <div className="text-[11px] font-bold text-purple-400">4. Event Flag</div>
          <div
            className={`mt-2 px-2 py-2 rounded text-center font-mono text-xs font-bold border ${
              eventFlag
                ? 'border-purple-400 bg-purple-500/20 text-purple-300'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
            }`}
          >
            EVT_READY = {eventFlag ? '1' : '0'}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-[11px] font-bold text-[var(--text-primary)]">5. Output Task</div>
          <div className="mt-2 font-mono text-[10px] text-[var(--text-secondary)] space-y-1">
            {outputs.length === 0 ? (
              <span className="text-[var(--text-muted)]">Waiting on Event…</span>
            ) : (
              outputs.slice(0, 3).map((o, i) => <div key={i}>{o}</div>)
            )}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 10.5: Bare Metal vs RTOS Comparison
// ============================================================================

const BareMetalVsRtosLab: React.FC = () => {
  const [urgentArrival, setUrgentArrival] = useState(2);
  const [displayDuration, setDisplayDuration] = useState(6);

  const horizon = 16;

  // Bare-metal super-loop: Display (0..displayDuration) -> Sensor (2 ticks) -> Urgent (2 ticks) -> Busy Spin
  const bareMetalTicks = useMemo(() => {
    const arr: string[] = [];
    for (let t = 0; t < horizon; t++) {
      if (t < displayDuration) arr.push('Display');
      else if (t < displayDuration + 2) arr.push('Sensor');
      else if (t < displayDuration + 4) arr.push('Urgent');
      else arr.push('Spin');
    }
    return arr;
  }, [displayDuration]);

  const bareMetalUrgentStart = displayDuration + 2;
  const bareMetalUrgentLatency = Math.max(0, bareMetalUrgentStart - urgentArrival);

  // Preemptive RTOS using simulateRtosSchedule
  const rtosResult = useMemo(
    () =>
      simulateRtosSchedule(
        [
          { id: 'Urgent', name: 'Urgent Safety', priority: 20, arrival: urgentArrival, execution: 2 },
          { id: 'Sensor', name: 'Sensor Read', priority: 10, arrival: 0, execution: 2 },
          { id: 'Display', name: 'Slow Display', priority: 3, arrival: 0, execution: displayDuration },
        ],
        horizon,
      ),
    [urgentArrival, displayDuration],
  );

  const rtosUrgentMetric = rtosResult.metrics.find((m) => m.id === 'Urgent');
  const rtosUrgentLatency =
    rtosUrgentMetric && rtosUrgentMetric.startTime !== null
      ? rtosUrgentMetric.startTime - urgentArrival
      : 0;

  const colorMap: Record<string, string> = {
    Urgent: '#ef4444',
    Sensor: '#10b981',
    Display: '#f59e0b',
    Spin: '#64748b',
    IDLE: '#0891b2',
  };

  return (
    <SimPanel
      id="lab-10-5"
      title="Lab 10.5 — Bare-Metal Super-Loop vs Preemptive RTOS"
      subtitle="Run the same 3 workloads side-by-side to compare urgent event responsiveness and idle sleep behavior."
      badge="Architecture Trade-off"
      onReset={() => {
        setUrgentArrival(2);
        setDisplayDuration(6);
      }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-1">
            <span>Urgent Event Arrival Tick</span>
            <span className="font-mono text-red-400">t = {urgentArrival}</span>
          </div>
          <input
            type="range"
            min={0}
            max={6}
            value={urgentArrival}
            onChange={(e) => setUrgentArrival(Number(e.target.value))}
            className="w-full"
          />
        </label>
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-1">
            <span>Slow Display Task Duration</span>
            <span className="font-mono text-amber-400">{displayDuration} ticks</span>
          </div>
          <input
            type="range"
            min={3}
            max={9}
            value={displayDuration}
            onChange={(e) => setDisplayDuration(Number(e.target.value))}
            className="w-full"
          />
        </label>
      </div>

      <div className="space-y-4">
        {/* Bare Metal */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase text-amber-400">
              Bare-Metal Super-Loop (Non-Preemptive)
            </span>
            <span className="text-xs font-mono text-[var(--text-secondary)]">
              Urgent Start Delay: <strong className="text-red-400">{bareMetalUrgentLatency} ticks</strong> |
              Post-work: Busy <code>while(1)</code> spin
            </span>
          </div>
          <div
            className="grid gap-0.5"
            style={{ gridTemplateColumns: `repeat(${horizon}, minmax(20px, 1fr))` }}
          >
            {bareMetalTicks.map((name, t) => (
              <div
                key={t}
                className="h-8 rounded-sm flex items-center justify-center text-[9px] font-mono font-bold text-slate-950"
                style={{ backgroundColor: colorMap[name] }}
                title={`t=${t}: ${name}`}
              >
                {name.slice(0, 3)}
              </div>
            ))}
          </div>
        </div>

        {/* RTOS */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase text-emerald-400">
              Preemptive RTOS (Fixed-Priority + Idle Sleep)
            </span>
            <span className="text-xs font-mono text-[var(--text-secondary)]">
              Urgent Start Delay: <strong className="text-emerald-400">{rtosUrgentLatency} ticks</strong> |
              Idle Sleep: <strong>{rtosResult.idleTicks} ticks (WFI)</strong>
            </span>
          </div>
          <div
            className="grid gap-0.5"
            style={{ gridTemplateColumns: `repeat(${horizon}, minmax(20px, 1fr))` }}
          >
            {rtosResult.timeline.map((tick) => (
              <div
                key={tick.time}
                className="h-8 rounded-sm flex items-center justify-center text-[9px] font-mono font-bold text-slate-950"
                style={{ backgroundColor: colorMap[tick.activeTaskId] ?? '#64748b' }}
                title={`t=${tick.time}: ${tick.activeTaskName}`}
              >
                {tick.activeTaskId === 'IDLE' ? 'WFI' : tick.activeTaskId.slice(0, 3)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 10.6: Resource Contention & Priority Inheritance (Beyond-Course Extension)
// ============================================================================

interface PiTick {
  t: number;
  running: 'Low' | 'Med' | 'High';
  mutexOwner: 'Low' | 'High' | null;
  lowEffPrio: number;
  inversion: boolean;
}

const PriorityInheritanceLab: React.FC = () => {
  const [piEnabled, setPiEnabled] = useState(false);

  const timeline: PiTick[] = useMemo(() => {
    if (!piEnabled) {
      // Without PI: Low locks M (0..1), High arrives @2 & blocks, Med preempts Low (2..6) -> Priority Inversion!
      // Low resumes (7..8) & releases M, High runs (9..11)
      return [
        { t: 0, running: 'Low', mutexOwner: 'Low', lowEffPrio: 2, inversion: false },
        { t: 1, running: 'Low', mutexOwner: 'Low', lowEffPrio: 2, inversion: false },
        { t: 2, running: 'Med', mutexOwner: 'Low', lowEffPrio: 2, inversion: true },
        { t: 3, running: 'Med', mutexOwner: 'Low', lowEffPrio: 2, inversion: true },
        { t: 4, running: 'Med', mutexOwner: 'Low', lowEffPrio: 2, inversion: true },
        { t: 5, running: 'Med', mutexOwner: 'Low', lowEffPrio: 2, inversion: true },
        { t: 6, running: 'Med', mutexOwner: 'Low', lowEffPrio: 2, inversion: true },
        { t: 7, running: 'Low', mutexOwner: 'Low', lowEffPrio: 2, inversion: false },
        { t: 8, running: 'Low', mutexOwner: 'Low', lowEffPrio: 2, inversion: false },
        { t: 9, running: 'High', mutexOwner: 'High', lowEffPrio: 2, inversion: false },
        { t: 10, running: 'High', mutexOwner: 'High', lowEffPrio: 2, inversion: false },
        { t: 11, running: 'High', mutexOwner: 'High', lowEffPrio: 2, inversion: false },
      ];
    }
    // With PI: High blocks on M @2 -> Low inherits Prio 10 -> finishes critical section (2..3) -> High runs (4..6) -> Med runs (7..11)
    return [
      { t: 0, running: 'Low', mutexOwner: 'Low', lowEffPrio: 2, inversion: false },
      { t: 1, running: 'Low', mutexOwner: 'Low', lowEffPrio: 2, inversion: false },
      { t: 2, running: 'Low', mutexOwner: 'Low', lowEffPrio: 10, inversion: false },
      { t: 3, running: 'Low', mutexOwner: 'Low', lowEffPrio: 10, inversion: false },
      { t: 4, running: 'High', mutexOwner: 'High', lowEffPrio: 2, inversion: false },
      { t: 5, running: 'High', mutexOwner: 'High', lowEffPrio: 2, inversion: false },
      { t: 6, running: 'High', mutexOwner: 'High', lowEffPrio: 2, inversion: false },
      { t: 7, running: 'Med', mutexOwner: null, lowEffPrio: 2, inversion: false },
      { t: 8, running: 'Med', mutexOwner: null, lowEffPrio: 2, inversion: false },
      { t: 9, running: 'Med', mutexOwner: null, lowEffPrio: 2, inversion: false },
      { t: 10, running: 'Med', mutexOwner: null, lowEffPrio: 2, inversion: false },
      { t: 11, running: 'Med', mutexOwner: null, lowEffPrio: 2, inversion: false },
    ];
  }, [piEnabled]);

  const highDone = piEnabled ? 7 : 12;
  const rows: ('High' | 'Med' | 'Low')[] = ['High', 'Med', 'Low'];
  const rowColors = { High: '#22d3ee', Med: '#f59e0b', Low: '#a78bfa' };

  return (
    <SimPanel
      id="lab-10-6"
      title="Lab 10.6 — Resource Contention & Priority Inheritance"
      subtitle="Toggle Priority Inheritance ON/OFF to watch a medium-priority task cause vs avoid unbounded priority inversion on a shared mutex."
      badge="Beyond-Course Extension"
      onReset={() => setPiEnabled(false)}
      footer={
        <span>
          <strong>Beyond-Course Extension:</strong> Priority Inheritance Protocol temporarily elevates{' '}
          <code>Task Low</code> to <code>Prio 10</code> while holding <code>Mutex M</code>, allowing{' '}
          <code>Task High</code> to finish at <strong>t = {highDone}</strong> instead of{' '}
          <strong>t = 12</strong>.
        </span>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Lock className="w-4 h-4 text-[var(--accent-cyan)]" />
          <span>Shared Mutex M: locked by Task Low (P2) at t=0; requested by Task High (P10) at t=2.</span>
        </div>
        <button
          type="button"
          onClick={() => setPiEnabled((v) => !v)}
          className={`px-3 py-1.5 rounded text-xs font-bold border transition cursor-pointer ${
            piEnabled
              ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-400'
              : 'border-red-500/50 bg-red-500/15 text-red-400'
          }`}
        >
          Priority Inheritance: {piEnabled ? 'ON (Protected)' : 'OFF (Inversion!)'}
        </button>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
        <div className="min-w-[520px] space-y-2">
          {rows.map((r) => (
            <div key={r} className="flex items-center gap-2">
              <div className="w-28 shrink-0 text-xs font-mono text-[var(--text-secondary)]">
                Task {r} ({r === 'High' ? 'P10' : r === 'Med' ? 'P6' : 'P2'})
              </div>
              <div className="flex-1 grid grid-cols-12 gap-1">
                {timeline.map((tick) => {
                  const active = tick.running === r;
                  const elevated = r === 'Low' && active && tick.lowEffPrio === 10;
                  return (
                    <div
                      key={tick.t}
                      className={`h-8 rounded-sm flex items-center justify-center text-[10px] font-mono font-bold ${
                        tick.inversion && active ? 'ring-2 ring-red-500' : ''
                      }`}
                      style={{
                        backgroundColor: active ? rowColors[r] : 'var(--bg-elevated)',
                        color: active ? '#09111f' : 'var(--text-muted)',
                      }}
                    >
                      {elevated ? 'P10↑' : active ? (tick.inversion ? 'INV' : 'RUN') : ''}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="flex items-center gap-2 pt-1">
            <div className="w-28 shrink-0 text-[10px] font-mono text-[var(--text-muted)]">Tick</div>
            <div className="flex-1 grid grid-cols-12 gap-1">
              {timeline.map((tick) => (
                <div key={tick.t} className="text-center text-[10px] font-mono text-[var(--text-muted)]">
                  {tick.t}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Exported Container
// ============================================================================

export const Lecture10Labs: React.FC<{ onlyLab?: string }> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-6">
      {show('lab-10-1') && <RtosSchedulerLab />}
      {show('lab-10-2') && <SysBiosHierarchyLab />}
      {show('lab-10-3') && <SemaphoreSimLab />}
      {show('lab-10-4') && <IpcPipelineLab />}
      {show('lab-10-5') && <BareMetalVsRtosLab />}
      {show('lab-10-6') && <PriorityInheritanceLab />}
    </div>
  );
};
