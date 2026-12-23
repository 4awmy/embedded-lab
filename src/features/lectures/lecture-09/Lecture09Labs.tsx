import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldAlert,
  Wrench,
  Zap,
} from 'lucide-react';
import { SimPanel, EquationBox } from '../../../components/simulation/SimPanel';
import {
  comparePollingVsInterrupt,
  evaluateInterruptPipeline,
  simulateNvicSchedule,
  type InterruptPipelineConfig,
  type InterruptStageId,
  type NvicRequest,
} from '../../../simulation/interrupts/interruptSim';

// ============================================================================
// Lab 9.1: Polling vs Interrupts Timeline
// ============================================================================

const PollingVsInterruptLab: React.FC = () => {
  const [eventTime, setEventTime] = useState(13);
  const [pollingPeriod, setPollingPeriod] = useState(10);
  const [isrLatency, setIsrLatency] = useState(1);
  const [workDuration, setWorkDuration] = useState(4);

  const result = useMemo(
    () => comparePollingVsInterrupt(eventTime, pollingPeriod, isrLatency, workDuration),
    [eventTime, pollingPeriod, isrLatency, workDuration],
  );

  const maxTime = Math.max(
    45,
    Math.ceil(result.pollingCompletionTime + 4),
    Math.ceil(result.interruptCompletionTime + 4),
  );

  const pollTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let t = 0; t <= maxTime; t += pollingPeriod) {
      ticks.push(Number(t.toFixed(2)));
    }
    return ticks;
  }, [maxTime, pollingPeriod]);

  const wastedPolls = pollTicks.filter((t) => t < eventTime).length;
  const pct = (val: number) => `${Math.min(100, Math.max(0, (val / maxTime) * 100))}%`;

  const reset = () => {
    setEventTime(13);
    setPollingPeriod(10);
    setIsrLatency(1);
    setWorkDuration(4);
  };

  return (
    <SimPanel
      id="lab-9-1"
      title="Lab 9.1 — Polling vs Interrupts Timeline"
      subtitle="Compare wasted CPU polling checks and detection delay against immediate hardware interrupt servicing."
      badge="Latency Comparator"
      onReset={reset}
      footer={
        <span>
          Polling checks the peripheral flag every <strong>{pollingPeriod} ms</strong>, wasting{' '}
          <strong>{wastedPolls}</strong> check(s) before the event arrives at{' '}
          <strong>{eventTime} ms</strong>. Interrupts respond in <strong>{isrLatency} ms</strong>{' '}
          (hardware vectoring latency).
        </span>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5">
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)] mb-1">
            <span>Event Arrival</span>
            <span className="font-mono text-[var(--accent-cyan)]">{eventTime} ms</span>
          </div>
          <input
            type="range"
            min={1}
            max={35}
            step={1}
            value={eventTime}
            onChange={(e) => setEventTime(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)] mb-1">
            <span>Polling Period</span>
            <span className="font-mono text-[var(--accent-amber)]">{pollingPeriod} ms</span>
          </div>
          <input
            type="range"
            min={2}
            max={20}
            step={1}
            value={pollingPeriod}
            onChange={(e) => setPollingPeriod(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)] mb-1">
            <span>ISR Latency</span>
            <span className="font-mono text-[var(--accent-green)]">{isrLatency} ms</span>
          </div>
          <input
            type="range"
            min={0}
            max={5}
            step={0.5}
            value={isrLatency}
            onChange={(e) => setIsrLatency(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)] mb-1">
            <span>Service Work</span>
            <span className="font-mono text-[var(--text-primary)]">{workDuration} ms</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={workDuration}
            onChange={(e) => setWorkDuration(Number(e.target.value))}
            className="w-full"
          />
        </label>
      </div>

      {/* Timelines */}
      <div className="space-y-4">
        {/* Polling Track */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-amber)]">
              Periodic Polling (Super-Loop Check)
            </span>
            <span className="text-xs font-mono text-[var(--text-secondary)]">
              Detected @ {result.pollingDetectedAt.toFixed(1)} ms | Latency:{' '}
              <strong className="text-[var(--accent-amber)]">
                {result.pollingDetectionLatency.toFixed(1)} ms
              </strong>
            </span>
          </div>
          <div className="relative h-12 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-hidden">
            {/* Wasted wait gap */}
            <div
              className="absolute top-2 bottom-2 bg-amber-500/20 border border-dashed border-amber-500/60 rounded-sm"
              style={{
                left: pct(eventTime),
                width: pct(result.pollingDetectionLatency),
              }}
              title="Polling wait latency"
            />
            {/* Service work block */}
            <div
              className="absolute top-2 bottom-2 bg-amber-500/80 text-slate-950 font-mono text-[10px] font-bold flex items-center justify-center rounded-sm"
              style={{
                left: pct(result.pollingDetectedAt),
                width: pct(workDuration),
              }}
            >
              SERV
            </div>
            {/* Poll check ticks */}
            {pollTicks.map((t) => {
              const isDetect = Math.abs(t - result.pollingDetectedAt) < 1e-6;
              const isWasted = t < eventTime;
              return (
                <div
                  key={t}
                  className="absolute top-0 bottom-0 flex flex-col items-center"
                  style={{ left: pct(t) }}
                  title={isWasted ? `Wasted poll @ ${t} ms` : `Poll @ ${t} ms`}
                >
                  <div
                    className={`w-0.5 h-full ${
                      isDetect
                        ? 'bg-emerald-400'
                        : isWasted
                          ? 'bg-amber-500/60'
                          : 'bg-[var(--border-strong)]'
                    }`}
                  />
                  {isWasted && (
                    <span className="absolute top-0.5 text-[9px] font-mono text-amber-500 -translate-x-1/2">
                      ×
                    </span>
                  )}
                </div>
              );
            })}
            {/* Event marker */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-10"
              style={{ left: pct(eventTime) }}
            >
              <span className="absolute -top-0.5 left-1 text-[9px] font-mono font-bold text-cyan-400 whitespace-nowrap">
                EVT
              </span>
            </div>
          </div>
        </div>

        {/* Interrupt Track */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-green)]">
              Hardware Interrupt (Event-Driven NVIC)
            </span>
            <span className="text-xs font-mono text-[var(--text-secondary)]">
              Detected @ {result.interruptDetectedAt.toFixed(1)} ms | Latency:{' '}
              <strong className="text-[var(--accent-green)]">
                {result.interruptDetectionLatency.toFixed(1)} ms
              </strong>
            </span>
          </div>
          <div className="relative h-12 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-hidden">
            {/* Useful main/sleep before event */}
            <div
              className="absolute top-2 bottom-2 left-0 bg-cyan-500/10 border-r border-cyan-500/30 flex items-center justify-center text-[10px] font-mono text-[var(--text-muted)]"
              style={{ width: pct(eventTime) }}
            >
              Useful Main Work / Low-Power Sleep (WFI)
            </div>
            {/* ISR vectoring latency */}
            <div
              className="absolute top-2 bottom-2 bg-cyan-500/40 rounded-sm"
              style={{
                left: pct(eventTime),
                width: pct(isrLatency),
              }}
              title="Hardware stacking & vectoring latency"
            />
            {/* ISR execution */}
            <div
              className="absolute top-2 bottom-2 bg-emerald-500 text-slate-950 font-mono text-[10px] font-bold flex items-center justify-center rounded-sm"
              style={{
                left: pct(result.interruptDetectedAt),
                width: pct(workDuration),
              }}
            >
              ISR
            </div>
            {/* Event marker */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-10"
              style={{ left: pct(eventTime) }}
            >
              <span className="absolute -top-0.5 left-1 text-[9px] font-mono font-bold text-cyan-400 whitespace-nowrap">
                EVT
              </span>
            </div>
          </div>
        </div>

        {/* Time scale */}
        <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)] px-1">
          <span>0 ms</span>
          <span>{Math.round(maxTime * 0.25)} ms</span>
          <span>{Math.round(maxTime * 0.5)} ms</span>
          <span>{Math.round(maxTime * 0.75)} ms</span>
          <span>{maxTime} ms</span>
        </div>
      </div>

      {/* Metrics summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-[11px] text-[var(--text-muted)]">Wasted Poll Checks</div>
          <div className="text-lg font-mono font-bold text-[var(--accent-amber)]">
            {wastedPolls}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-[11px] text-[var(--text-muted)]">Polling Completion</div>
          <div className="text-lg font-mono font-bold text-[var(--text-primary)]">
            {result.pollingCompletionTime.toFixed(1)} ms
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-[11px] text-[var(--text-muted)]">Interrupt Completion</div>
          <div className="text-lg font-mono font-bold text-[var(--accent-green)]">
            {result.interruptCompletionTime.toFixed(1)} ms
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-[11px] text-[var(--text-muted)]">Latency Saved</div>
          <div
            className={`text-lg font-mono font-bold ${
              result.winner === 'interrupt'
                ? 'text-[var(--accent-green)]'
                : result.winner === 'polling'
                  ? 'text-[var(--accent-amber)]'
                  : 'text-[var(--text-secondary)]'
            }`}
          >
            {result.latencySaved >= 0 ? '+' : ''}
            {result.latencySaved.toFixed(1)} ms
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 9.2: Interrupt Pipeline Gate-by-Gate
// ============================================================================

const PIPELINE_STAGES: { id: InterruptStageId; short: string; reg: string }[] = [
  { id: 'event', short: 'External Event', reg: 'Pin Signal' },
  { id: 'clock', short: 'Clock Gate', reg: 'RCGCGPIO' },
  { id: 'pin_config', short: 'Pin Config', reg: 'DEN / DIR' },
  { id: 'edge_detect', short: 'Edge Detect', reg: 'IS/IBE/IEV' },
  { id: 'peripheral_mask', short: 'IM Unmask', reg: 'GPIOIM' },
  { id: 'nvic', short: 'NVIC Enable', reg: 'NVIC_EN0' },
  { id: 'isr', short: 'ISR Runs', reg: 'Vector Table' },
  { id: 'icr_clear', short: 'ICR Clear', reg: 'GPIOICR' },
];

const DEFAULT_PIPELINE: InterruptPipelineConfig = {
  eventOccurred: true,
  clockEnabled: true,
  pinConfigured: true,
  edgeMatch: true,
  maskedInPeripheral: false,
  nvicEnabled: true,
  icrCleared: true,
};

const InterruptPipelineLab: React.FC = () => {
  const [config, setConfig] = useState<InterruptPipelineConfig>(DEFAULT_PIPELINE);

  const result = useMemo(() => evaluateInterruptPipeline(config), [config]);

  const stageMap = useMemo(() => {
    const map = new Map<InterruptStageId, { passed: boolean; note: string }>();
    for (const s of result.stages) {
      map.set(s.stage, { passed: s.passed, note: s.note });
    }
    return map;
  }, [result]);

  const toggleItems: {
    key: keyof InterruptPipelineConfig;
    label: string;
    reg: string;
    invert?: boolean;
  }[] = [
    { key: 'eventOccurred', label: 'External Event', reg: 'Falling Edge' },
    { key: 'clockEnabled', label: 'Clock Enabled', reg: 'RCGCGPIO' },
    { key: 'pinConfigured', label: 'Pin Configured', reg: 'GPIODEN/DIR' },
    { key: 'edgeMatch', label: 'Edge Match', reg: 'IS/IBE/IEV' },
    { key: 'maskedInPeripheral', label: 'GPIOIM Unmasked', reg: 'GPIOIM=1', invert: true },
    { key: 'nvicEnabled', label: 'NVIC Enabled', reg: 'NVIC_EN0[30]' },
    { key: 'icrCleared', label: 'GPIOICR Cleared', reg: 'GPIOICR=1' },
  ];

  return (
    <SimPanel
      id="lab-9-2"
      title="Lab 9.2 — Interrupt Pipeline Gate-by-Gate"
      subtitle="Toggle each hardware gate to observe where an interrupt is blocked or when an uncleared ICR flag causes infinite re-firing."
      badge="Hardware Gate Model"
      onReset={() => setConfig(DEFAULT_PIPELINE)}
      actions={
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setConfig({ ...DEFAULT_PIPELINE, maskedInPeripheral: true })}
            className="px-2 py-1 text-[11px] rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Mask GPIOIM
          </button>
          <button
            type="button"
            onClick={() => setConfig({ ...DEFAULT_PIPELINE, icrCleared: false })}
            className="px-2 py-1 text-[11px] rounded border border-red-500/40 bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
          >
            Forgot ICR Clear
          </button>
        </div>
      }
      footer={<span>{result.summary}</span>}
    >
      {/* Gate Toggles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-5">
        {toggleItems.map((item) => {
          const rawVal = config[item.key];
          const isOn = item.invert ? !rawVal : rawVal;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() =>
                setConfig((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
              }
              className={`p-2.5 rounded-lg border text-left transition cursor-pointer ${
                isOn
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-[var(--text-primary)]'
                  : 'border-red-500/40 bg-red-500/10 text-[var(--text-secondary)]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  {item.reg}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    isOn
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {isOn ? 'ON' : 'OFF'}
                </span>
              </div>
              <div className="text-xs font-semibold leading-tight">{item.label}</div>
            </button>
          );
        })}
      </div>

      {/* SVG Pipeline Visualization */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
        <svg viewBox="0 0 920 175" className="w-full min-w-[700px] h-auto">
          <defs>
            <marker
              id="arrow-pass"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
            </marker>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
            </marker>
            <marker
              id="arrow-red"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
            </marker>
          </defs>

          {PIPELINE_STAGES.map((stage, idx) => {
            const x = 14 + idx * 112;
            const y = 38;
            const w = 94;
            const h = 68;
            const info = stageMap.get(stage.id);
            const passed = info?.passed === true;
            const blocked = info?.passed === false;
            const stroke = passed ? '#10b981' : blocked ? '#ef4444' : 'var(--border-strong)';
            const fill = passed
              ? 'rgba(16, 185, 129, 0.14)'
              : blocked
                ? 'rgba(239, 68, 68, 0.16)'
                : 'var(--bg-elevated)';

            return (
              <g key={stage.id}>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <line
                    x1={x + w}
                    y1={y + h / 2}
                    x2={x + 112}
                    y2={y + h / 2}
                    stroke={passed ? '#10b981' : '#64748b'}
                    strokeWidth={2}
                    markerEnd={passed ? 'url(#arrow-pass)' : 'url(#arrow-muted)'}
                  />
                )}
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx={8}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={passed || blocked ? 2 : 1.2}
                />
                <text
                  x={x + w / 2}
                  y={y + 22}
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  {stage.short}
                </text>
                <text
                  x={x + w / 2}
                  y={y + 39}
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {stage.reg}
                </text>
                <text
                  x={x + w / 2}
                  y={y + 56}
                  textAnchor="middle"
                  fill={passed ? '#10b981' : blocked ? '#ef4444' : 'var(--text-muted)'}
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  {passed ? 'PASS' : blocked ? 'BLOCKED' : 'IDLE'}
                </text>
              </g>
            );
          })}

          {/* Infinite re-fire loop arrow */}
          {result.infiniteRefire && (
            <g>
              <path
                d="M 845 106 C 845 152, 733 152, 733 108"
                fill="none"
                stroke="#ef4444"
                strokeWidth="2.5"
                strokeDasharray="6 4"
                markerEnd="url(#arrow-red)"
              />
              <rect
                x="692"
                y="144"
                width="196"
                height="22"
                rx="4"
                fill="rgba(239, 68, 68, 0.18)"
                stroke="#ef4444"
              />
              <text
                x="790"
                y="159"
                textAnchor="middle"
                fill="#ef4444"
                fontSize="10"
                fontWeight="700"
                fontFamily="monospace"
              >
                INFINITE ISR RE-FIRE LOOP!
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Hardware Status Readouts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[11px] text-[var(--text-muted)]">GPIORIS (Raw Pending)</div>
          <div className="font-mono text-sm font-bold text-[var(--text-primary)]">
            {result.risPending ? '1 (Pending)' : '0 (Clear)'}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[11px] text-[var(--text-muted)]">GPIOMIS (Masked Status)</div>
          <div className="font-mono text-sm font-bold text-[var(--text-primary)]">
            {result.misAsserted ? '1 (Asserted)' : '0 (Masked/Clear)'}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[11px] text-[var(--text-muted)]">ISR Executed</div>
          <div
            className={`font-mono text-sm font-bold ${
              result.isrExecuted ? 'text-emerald-400' : 'text-[var(--text-muted)]'
            }`}
          >
            {result.isrExecuted ? 'YES' : 'NO'}
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[11px] text-[var(--text-muted)]">Pipeline Outcome</div>
          <div
            className={`font-mono text-sm font-bold uppercase ${
              result.status === 'serviced'
                ? 'text-emerald-400'
                : result.status === 'infinite_refire'
                  ? 'text-red-400'
                  : 'text-amber-400'
            }`}
          >
            {result.status.replace('_', ' ')}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 9.3: NVIC Priority & Nesting Simulator
// ============================================================================

const DEFAULT_IRQS: NvicRequest[] = [
  { id: 'gpiof', name: 'GPIO Port F', arrival: 1, duration: 5, priority: 5 },
  { id: 'uart0', name: 'UART0', arrival: 3, duration: 4, priority: 2 },
  { id: 'timer0', name: 'Timer0A', arrival: 5, duration: 3, priority: 1 },
];

const IRQ_COLORS: Record<string, string> = {
  timer0: '#22d3ee',
  uart0: '#f59e0b',
  gpiof: '#a78bfa',
  main: '#64748b',
};

const NvicNestingLab: React.FC = () => {
  const [irqs, setIrqs] = useState<NvicRequest[]>(DEFAULT_IRQS);

  const schedule = useMemo(() => simulateNvicSchedule(irqs), [irqs]);

  const updateIrq = (id: string, field: 'arrival' | 'priority' | 'duration', value: number) => {
    setIrqs((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const rows = [
    ...irqs.map((r) => ({ id: r.id, label: `${r.name} (P${r.priority})`, color: IRQ_COLORS[r.id] ?? '#22d3ee' })),
    { id: 'main', label: 'Main Thread (Bg)', color: IRQ_COLORS.main },
  ];

  const totalTicks = Math.max(schedule.totalTime, 1);

  return (
    <SimPanel
      id="lab-9-3"
      title="Lab 9.3 — NVIC Priority & Nesting Simulator"
      subtitle="ARM Cortex-M NVIC preemption: LOWER numeric priority = HIGHER urgency (0 is highest). Observe nested ISRs and stack unwinding."
      badge="Cortex-M NVIC"
      onReset={() => setIrqs(DEFAULT_IRQS)}
      actions={
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() =>
              setIrqs([
                { id: 'gpiof', name: 'GPIO Port F', arrival: 1, duration: 4, priority: 3 },
                { id: 'uart0', name: 'UART0', arrival: 2, duration: 4, priority: 3 },
                { id: 'timer0', name: 'Timer0A', arrival: 4, duration: 3, priority: 3 },
              ])
            }
            className="px-2 py-1 text-[11px] rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Equal Priority (No Nesting)
          </button>
        </div>
      }
      footer={
        <span>
          Max Nesting Depth: <strong>{schedule.maxNestingDepth}</strong> | Preemptions:{' '}
          <strong>{schedule.preemptions}</strong> | Total Execution Window:{' '}
          <strong>{schedule.totalTime} ticks</strong>.
        </span>
      }
    >
      {/* Editable IRQ Table */}
      <div className="overflow-x-auto mb-5">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-left">
              <th className="py-2 pr-3">IRQ Source</th>
              <th className="py-2 px-3">Priority (0 = Highest)</th>
              <th className="py-2 px-3">Arrival Tick</th>
              <th className="py-2 px-3">ISR Duration</th>
              <th className="py-2 pl-3 text-right">Start / Done / Latency</th>
            </tr>
          </thead>
          <tbody>
            {irqs.map((irq) => {
              const m = schedule.metrics.find((x) => x.id === irq.id);
              return (
                <tr key={irq.id} className="border-b border-[var(--border-subtle)]/60">
                  <td className="py-2 pr-3 font-semibold text-[var(--text-primary)]">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full mr-2"
                      style={{ backgroundColor: IRQ_COLORS[irq.id] }}
                    />
                    {irq.name}
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      min={0}
                      max={7}
                      value={irq.priority}
                      onChange={(e) =>
                        updateIrq(irq.id, 'priority', Math.max(0, Math.min(7, Number(e.target.value))))
                      }
                      className="w-16 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      min={0}
                      max={12}
                      value={irq.arrival}
                      onChange={(e) =>
                        updateIrq(irq.id, 'arrival', Math.max(0, Math.min(12, Number(e.target.value))))
                      }
                      className="w-16 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={irq.duration}
                      onChange={(e) =>
                        updateIrq(irq.id, 'duration', Math.max(1, Math.min(8, Number(e.target.value))))
                      }
                      className="w-16 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-[var(--text-primary)]"
                    />
                  </td>
                  <td className="py-2 pl-3 text-right font-mono text-[var(--text-secondary)]">
                    {m ? `t=${m.startTime} / t=${m.completionTime} / +${m.latency}` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Preemptive Nesting Timeline */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
        <div className="min-w-[540px] space-y-2">
          {rows.map((row) => (
            <div key={row.id} className="flex items-center gap-2">
              <div className="w-36 shrink-0 text-[11px] font-mono text-[var(--text-secondary)] truncate">
                {row.label}
              </div>
              <div
                className="flex-1 grid gap-0.5"
                style={{ gridTemplateColumns: `repeat(${totalTicks}, minmax(24px, 1fr))` }}
              >
                {schedule.timeline.map((tick) => {
                  const isActive =
                    (row.id === 'main' && tick.activeIrqId === null) ||
                    tick.activeIrqId === row.id;
                  const isStacked = row.id !== 'main' && tick.stack.includes(row.id) && !isActive;
                  const isPreemptPoint = isActive && tick.preemptedId !== null;
                  return (
                    <div
                      key={tick.time}
                      className="h-7 rounded-sm flex items-center justify-center text-[10px] font-mono relative border border-transparent"
                      style={{
                        backgroundColor: isActive
                          ? row.color
                          : isStacked
                            ? `${row.color}28`
                            : 'var(--bg-elevated)',
                        color: isActive ? '#09111f' : 'var(--text-muted)',
                        borderColor: isStacked ? row.color : undefined,
                      }}
                      title={`t=${tick.time}: ${tick.activeIrqName} (depth ${tick.nestingDepth})`}
                    >
                      {isPreemptPoint ? '↑' : isActive ? `D${tick.nestingDepth}` : isStacked ? '…' : ''}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Tick labels */}
          <div className="flex items-center gap-2 pt-1">
            <div className="w-36 shrink-0 text-[10px] font-mono text-[var(--text-muted)]">
              Tick (t)
            </div>
            <div
              className="flex-1 grid gap-0.5"
              style={{ gridTemplateColumns: `repeat(${totalTicks}, minmax(24px, 1fr))` }}
            >
              {schedule.timeline.map((tick) => (
                <div
                  key={tick.time}
                  className="text-center text-[10px] font-mono text-[var(--text-muted)]"
                >
                  {tick.time}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-[var(--text-muted)]">
          <span>
            <strong className="font-mono text-[var(--text-primary)]">↑</strong> = Preemption event
          </span>
          <span>
            <strong className="font-mono text-[var(--text-primary)]">D1/D2/D3</strong> = Active ISR
            nesting depth
          </span>
          <span>
            <strong className="font-mono text-[var(--text-primary)]">…</strong> = Preempted ISR
            waiting on stack
          </span>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 9.4: PF4 / PF0 Button Interrupt Simulator (TM4C123 Port F IRQ 30)
// ============================================================================

const PortFButtonInterruptLab: React.FC = () => {
  const [rcgcPortF, setRcgcPortF] = useState(true);
  const [pf0Unlocked, setPf0Unlocked] = useState(false);
  const [purEnabled, setPurEnabled] = useState(true);
  const [fallingEdge, setFallingEdge] = useState(true);
  const [imUnmasked, setImUnmasked] = useState(true);
  const [nvicIrq30, setNvicIrq30] = useState(true);
  const [icrCleared, setIcrCleared] = useState(true);

  const [greenLed, setGreenLed] = useState(false);
  const [isrCount, setIsrCount] = useState(0);
  const [risBits, setRisBits] = useState({ pf4: 0, pf0: 0 });
  const [log, setLog] = useState<string[]>([
    'Ready: Press SW1 (PF4) or SW2 (PF0) to test TM4C123 Port F IRQ 30.',
  ]);

  const appendLog = (msg: string) =>
    setLog((prev) => [msg, ...prev].slice(0, 6));

  const pressButton = (btn: 'SW1' | 'SW2') => {
    const isPf0 = btn === 'SW2';
    const pinLabel = isPf0 ? 'PF0 (SW2)' : 'PF4 (SW1)';

    if (!rcgcPortF) {
      appendLog(`[FAULT] ${pinLabel}: RCGCGPIO[5]=0 — Port F clock disabled (BusFault on register access)!`);
      return;
    }
    if (isPf0 && !pf0Unlocked) {
      appendLog(`[BLOCKED] ${pinLabel}: PF0 is NMI-locked! Write 0x4C4F434B to GPIOLOCK and set GPIOCR[0]=1.`);
      return;
    }
    if (!purEnabled) {
      appendLog(`[BLOCKED] ${pinLabel}: Internal pull-up (GPIOPUR) disabled — pin floats, no clean 1→0 edge.`);
      return;
    }

    const res = evaluateInterruptPipeline({
      eventOccurred: true,
      clockEnabled: rcgcPortF,
      pinConfigured: true,
      edgeMatch: fallingEdge,
      maskedInPeripheral: !imUnmasked,
      nvicEnabled: nvicIrq30,
      icrCleared,
    });

    if (res.status === 'blocked') {
      if (res.risPending) {
        setRisBits((prev) => (isPf0 ? { ...prev, pf0: 1 } : { ...prev, pf4: 1 }));
      }
      appendLog(`[BLOCKED] ${pinLabel}: ${res.summary}`);
      return;
    }

    if (res.status === 'infinite_refire') {
      setRisBits((prev) => (isPf0 ? { ...prev, pf0: 1 } : { ...prev, pf4: 1 }));
      setIsrCount((c) => c + 99);
      appendLog(
        `[INFINITE LOOP] ${pinLabel}: GPIOF_Handler ran but GPIOICR was NOT cleared — CPU stuck re-entering ISR!`,
      );
      return;
    }

    // Serviced cleanly
    setRisBits({ pf4: 0, pf0: 0 });
    setGreenLed((v) => !v);
    setIsrCount((c) => c + 1);
    appendLog(
      `[SERVICED] ${pinLabel}: Falling edge -> IRQ 30 -> GPIOF_Handler toggled PF3 Green LED & cleared GPIOICR.`,
    );
  };

  const reset = () => {
    setRcgcPortF(true);
    setPf0Unlocked(false);
    setPurEnabled(true);
    setFallingEdge(true);
    setImUnmasked(true);
    setNvicIrq30(true);
    setIcrCleared(true);
    setGreenLed(false);
    setIsrCount(0);
    setRisBits({ pf4: 0, pf0: 0 });
    setLog(['Reset: PF0 starts locked (0x4C4F434B required). Try pressing SW1 vs SW2!']);
  };

  const misPf4 = risBits.pf4 && imUnmasked ? 1 : 0;
  const misPf0 = risBits.pf0 && imUnmasked ? 1 : 0;

  return (
    <SimPanel
      id="lab-9-4"
      title="Lab 9.4 — PF4 / PF0 Button Interrupt Simulator (TM4C123)"
      subtitle="Configure TM4C123 Port F (IRQ 30) registers, unlock PF0 (0x4C4F434B), and press SW1/SW2 to toggle the PF3 Green LED."
      badge="TM4C123 IRQ 30"
      onReset={reset}
      footer={
        <span>
          Notice why SW2 (PF0) fails until <code>GPIOLOCK = 0x4C4F434B</code> and{' '}
          <code>GPIOCR |= 0x01</code> are set — PF0 defaults to NMI protection on reset.
        </span>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Register Config Switches */}
        <div className="lg:col-span-7 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
            Port F & NVIC Register Configuration
          </div>
          {[
            {
              label: 'SYSCTL_RCGCGPIO_R |= 0x20 (Port F Clock)',
              val: rcgcPortF,
              set: setRcgcPortF,
            },
            {
              label: 'GPIO_PORTF_LOCK_R = 0x4C4F434B; CR |= 0x01 (Unlock PF0)',
              val: pf0Unlocked,
              set: setPf0Unlocked,
            },
            {
              label: 'GPIO_PORTF_PUR_R |= 0x11 (Pull-Ups on PF4 & PF0)',
              val: purEnabled,
              set: setPurEnabled,
            },
            {
              label: 'GPIO_PORTF_IS/IBE/IEV = Falling Edge Trigger',
              val: fallingEdge,
              set: setFallingEdge,
            },
            {
              label: 'GPIO_PORTF_IM_R |= 0x11 (Unmask PF4 & PF0)',
              val: imUnmasked,
              set: setImUnmasked,
            },
            {
              label: 'NVIC_EN0_R |= (1 << 30) (Enable Port F IRQ 30)',
              val: nvicIrq30,
              set: setNvicIrq30,
            },
            {
              label: 'GPIO_PORTF_ICR_R = 0x11 inside GPIOF_Handler',
              val: icrCleared,
              set: setIcrCleared,
            },
          ].map((item) => (
            <label
              key={item.label}
              className="flex items-center justify-between gap-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 cursor-pointer hover:border-[var(--border-strong)]"
            >
              <span className="font-mono text-xs text-[var(--text-primary)]">{item.label}</span>
              <input
                type="checkbox"
                checked={item.val}
                onChange={(e) => item.set(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent-cyan)]"
              />
            </label>
          ))}
        </div>

        {/* Right: LaunchPad Hardware Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              TM4C123G LaunchPad Front Panel
            </div>
            <div className="flex items-center justify-around py-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <button
                type="button"
                onClick={() => pressButton('SW1')}
                className="flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent-cyan)] active:scale-95 transition cursor-pointer"
              >
                <Zap className="w-4 h-4 text-[var(--accent-cyan)]" />
                <span className="text-xs font-bold text-[var(--text-primary)]">SW1</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">PF4</span>
              </button>

              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-10 h-10 rounded-full border-2 transition-all ${
                    greenLed
                      ? 'bg-emerald-400 border-emerald-300 shadow-[0_0_18px_rgba(52,211,153,0.75)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-strong)]'
                  }`}
                />
                <span className="text-[11px] font-mono font-bold text-[var(--text-secondary)]">
                  PF3 LED: {greenLed ? 'ON' : 'OFF'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => pressButton('SW2')}
                className="flex flex-col items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent-cyan)] active:scale-95 transition cursor-pointer"
              >
                <Zap className="w-4 h-4 text-[var(--accent-amber)]" />
                <span className="text-xs font-bold text-[var(--text-primary)]">SW2</span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">PF0</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
            <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--text-muted)]">RIS (PF4/0)</div>
              <div className="font-bold text-[var(--text-primary)]">
                {risBits.pf4} / {risBits.pf0}
              </div>
            </div>
            <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--text-muted)]">MIS (PF4/0)</div>
              <div className="font-bold text-[var(--text-primary)]">
                {misPf4} / {misPf0}
              </div>
            </div>
            <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
              <div className="text-[10px] text-[var(--text-muted)]">ISR Calls</div>
              <div className="font-bold text-[var(--accent-cyan)]">{isrCount}</div>
            </div>
          </div>

          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-code)] p-2.5 text-[11px] font-mono text-slate-200 space-y-1 max-h-32 overflow-y-auto">
            {log.map((entry, idx) => (
              <div key={idx} className={idx === 0 ? 'text-cyan-300' : 'text-slate-400'}>
                {entry}
              </div>
            ))}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 9.5: Interrupt Fault Debugger (6 Scenarios)
// ============================================================================

interface FaultScenario {
  id: string;
  title: string;
  symptom: string;
  registers: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

const FAULT_SCENARIOS: FaultScenario[] = [
  {
    id: 'masked',
    title: 'Case 1: Peripheral Masked',
    symptom: 'Pressing SW1 sets GPIORIS[4] = 1, but GPIOMIS[4] stays 0 and GPIOF_Handler never executes.',
    registers: 'RCGCGPIO=0x20 | RIS=0x10 | IM=0x00 | MIS=0x00 | NVIC_EN0[30]=1',
    options: [
      'Unmask PF4 in GPIO_PORTF_IM_R |= 0x10',
      'Unlock PF4 using GPIOLOCK = 0x4C4F434B',
      'Change NVIC priority from 5 to 0',
      'Disable internal pull-up resistor in GPIOPUR',
    ],
    correctIdx: 0,
    explanation:
      'Because RIS=1 and MIS=0, the edge was detected by the peripheral but blocked by GPIOIM=0. Setting GPIOIM bit 4 forwards the interrupt to the NVIC.',
  },
  {
    id: 'nvic-off',
    title: 'Case 2: NVIC Disabled',
    symptom: 'Both GPIORIS[4] = 1 and GPIOMIS[4] = 1 are asserted when SW1 is pressed, yet the CPU never vectors to GPIOF_Handler.',
    registers: 'RCGCGPIO=0x20 | RIS=0x10 | IM=0x10 | MIS=0x10 | NVIC_EN0[30]=0',
    options: [
      'Clear GPIOICR inside main()',
      'Enable IRQ 30 in NVIC_EN0_R |= (1U << 30)',
      'Set GPIOIS = 0x10 for level-sensitive mode',
      'Enable alternate function AFSEL on PF4',
    ],
    correctIdx: 1,
    explanation:
      'MIS=1 proves the peripheral asserted its IRQ line. The NVIC ignores it because IRQ 30 is disabled in NVIC_EN0_R.',
  },
  {
    id: 'wrong-edge',
    title: 'Case 3: Wrong Edge Trigger',
    symptom: 'SW1 (active-low with pull-up) does nothing when pressed down, but unexpectedly triggers the ISR only when you RELEASE the button.',
    registers: 'PUR=0x10 | IS=0x00 | IBE=0x00 | IEV=0x10 | IM=0x10',
    options: [
      'Clear GPIO_PORTF_IEV_R &= ~0x10 for falling-edge detection',
      'Set GPIO_PORTF_DIR_R |= 0x10 as output',
      'Disable NVIC_EN0_R bit 30',
      'Write 0x4C4F434B to GPIOLOCK',
    ],
    correctIdx: 0,
    explanation:
      'With a pull-up resistor, pressing SW1 drives PF4 from 1 to 0 (falling edge). IEV=1 configures rising-edge detection, so it fires on release (0 to 1).',
  },
  {
    id: 'icr-missing',
    title: 'Case 4: ICR Not Cleared',
    symptom: 'After pressing SW1 once, GPIOF_Handler runs endlessly, the LED flickers wildly, and main() never resumes.',
    registers: 'RIS=0x10 | MIS=0x10 | GPIOF_Handler(): { LED ^= 0x08; /* no ICR write */ }',
    options: [
      'Add a software delay loop inside GPIOF_Handler',
      'Write GPIO_PORTF_ICR_R = 0x10 inside GPIOF_Handler to clear the flag',
      'Increase the NVIC priority number to 7',
      'Turn off RCGCGPIO inside the ISR',
    ],
    correctIdx: 1,
    explanation:
      'GPIO interrupt flags are latched until software writes 1 to GPIOICR. Without clearing ICR, the NVIC immediately re-enters the ISR upon return.',
  },
  {
    id: 'pf0-locked',
    title: 'Case 5: PF0 Locked',
    symptom: 'SW1 (PF4) toggles the LED reliably, but SW2 (PF0) never triggers an interrupt even though IM=0x11 and PUR=0x11 were written.',
    registers: 'GPIOLOCK=0x00000001 (Locked) | GPIOCR=0x1E | PUR=0x10 (bit 0 ignored)',
    options: [
      'Write GPIO_PORTF_LOCK_R = 0x4C4F434B and GPIO_PORTF_CR_R |= 0x01 before configuring PF0',
      'Enable IRQ 31 in NVIC_EN0_R',
      'Set GPIOIBE |= 0x01',
      'Configure PF0 as an analog input in AMSEL',
    ],
    correctIdx: 0,
    explanation:
      'On TM4C123, PF0 is protected because it shares the NMI pin. Writes to PUR/DEN on PF0 are ignored until GPIOLOCK is unlocked with 0x4C4F434B and GPIOCR[0] is set.',
  },
  {
    id: 'no-clock',
    title: 'Case 6: Missing RCGCGPIO Clock',
    symptom: 'The microcontroller immediately crashes into HardFault_Handler on the very first write to GPIO_PORTF_DIR_R.',
    registers: 'SYSCTL_RCGCGPIO_R = 0x00 | PRGPIO = 0x00',
    options: [
      'Enable Port F clock (SYSCTL_RCGCGPIO_R |= 0x20) and wait for PRGPIO bit 5 before touching Port F registers',
      'Enable global interrupts with __enable_irq()',
      'Clear GPIOICR before enabling the clock',
      'Set NVIC_PRI7_R to 0',
    ],
    correctIdx: 0,
    explanation:
      'Accessing a peripheral register whose clock is gated off in RCGCGPIO causes a BusFault (escalating to HardFault). Always enable the clock and wait for PRGPIO.',
  },
];

const InterruptFaultDebuggerLab: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const scenario = FAULT_SCENARIOS[selectedIdx];
  const chosen = answers[scenario.id];
  const isCorrect = chosen === scenario.correctIdx;
  const solvedCount = FAULT_SCENARIOS.filter((s) => answers[s.id] === s.correctIdx).length;

  return (
    <SimPanel
      id="lab-9-5"
      title="Lab 9.5 — Interrupt Fault Debugger"
      subtitle="Diagnose 6 classic Cortex-M / TM4C123 interrupt bugs from hardware register snapshots."
      badge={`${solvedCount} / ${FAULT_SCENARIOS.length} Diagnosed`}
      onReset={() => {
        setAnswers({});
        setSelectedIdx(0);
      }}
    >
      <div className="flex flex-wrap gap-1.5 mb-4">
        {FAULT_SCENARIOS.map((s, idx) => {
          const done = answers[s.id] === s.correctIdx;
          const active = idx === selectedIdx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded border transition cursor-pointer ${
                active
                  ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                  : done
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              {idx + 1}. {s.title.replace(/^Case \d+:\s*/, '')}
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
        <div className="flex items-center gap-2 mb-2">
          <Wrench className="w-4 h-4 text-[var(--accent-amber)]" />
          <h4 className="text-sm font-bold text-[var(--text-primary)]">{scenario.title}</h4>
        </div>
        <p className="text-xs text-[var(--text-secondary)] mb-3">{scenario.symptom}</p>

        <EquationBox label="Register Snapshot">{scenario.registers}</EquationBox>

        <div className="space-y-2 mt-3">
          {scenario.options.map((opt, idx) => {
            const picked = chosen === idx;
            const correct = idx === scenario.correctIdx;
            let style =
              'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]';
            if (chosen !== undefined) {
              if (correct) {
                style = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300';
              } else if (picked) {
                style = 'border-red-500/60 bg-red-500/15 text-red-300';
              }
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [scenario.id]: idx }))}
                className={`w-full text-left px-3 py-2.5 rounded border text-xs font-medium transition cursor-pointer ${style}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {chosen !== undefined && (
          <div
            className={`mt-4 rounded border p-3 text-xs flex items-start gap-2 ${
              isCorrect
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <div>
              <strong>{isCorrect ? 'Correct diagnosis!' : 'Not quite — try again.'}</strong>{' '}
              {scenario.explanation}
            </div>
          </div>
        )}
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Exported Container
// ============================================================================

export const Lecture09Labs: React.FC<{ onlyLab?: string }> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-6">
      {show('lab-9-1') && <PollingVsInterruptLab />}
      {show('lab-9-2') && <InterruptPipelineLab />}
      {show('lab-9-3') && <NvicNestingLab />}
      {show('lab-9-4') && <PortFButtonInterruptLab />}
      {show('lab-9-5') && <InterruptFaultDebuggerLab />}
    </div>
  );
};
