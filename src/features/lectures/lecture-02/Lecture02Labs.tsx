import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Flame,
  Snowflake,
  Thermometer,
} from 'lucide-react';
import { SimPanel, PlaybackControls, EquationBox } from '../../../components/simulation/SimPanel';
import { evaluateDeadline } from '../../../simulation/architecture/architectureSim';

interface Lecture02LabsProps {
  onlyLab?: string;
}

/* ============================================================================
 * LAB 2.1: Real-Time Deadline Simulator
 * ========================================================================== */

const Lab21Deadline: React.FC = () => {
  const [arrival, setArrival] = useState<number>(5);
  const [execution, setExecution] = useState<number>(18);
  const [deadline, setDeadline] = useState<number>(30);
  const [mode, setMode] = useState<'hard' | 'soft'>('hard');

  const result = evaluateDeadline(arrival, execution, deadline, mode);
  const maxTime = Math.max(60, result.completionTime + 10, deadline + 10);

  const svgW = 680;
  const padL = 44;
  const padR = 24;
  const plotW = svgW - padL - padR;
  const xFor = (t: number) => padL + (t / maxTime) * plotW;

  const handleReset = () => {
    setArrival(5);
    setExecution(18);
    setDeadline(30);
    setMode('hard');
  };

  return (
    <SimPanel
      id="lab-2-1"
      title="Lab 2.1 — Real-Time Deadline Simulator"
      subtitle="Compare Hard vs. Soft real-time deadline compliance, slack time, and overrun severity."
      badge="Real-Time Scheduling"
      onReset={handleReset}
    >
      {/* Mode toggle + sliders */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Arrival (a)</span>
            <span className="font-mono text-[var(--accent-cyan)] font-bold">{arrival} ms</span>
          </div>
          <input
            type="range"
            min={0}
            max={35}
            value={arrival}
            onChange={(e) => setArrival(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Execution (C)</span>
            <span className="font-mono text-[var(--accent-cyan)] font-bold">{execution} ms</span>
          </div>
          <input
            type="range"
            min={1}
            max={45}
            value={execution}
            onChange={(e) => setExecution(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Deadline (D)</span>
            <span className="font-mono text-[var(--accent-amber)] font-bold">{deadline} ms</span>
          </div>
          <input
            type="range"
            min={10}
            max={75}
            value={deadline}
            onChange={(e) => setDeadline(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>

        <div className="flex flex-col justify-center">
          <span className="text-xs font-semibold text-[var(--text-primary)] mb-1.5">
            Real-Time Class
          </span>
          <div className="inline-flex rounded border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-surface)]">
            <button
              type="button"
              onClick={() => setMode('hard')}
              className={`flex-1 px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                mode === 'hard'
                  ? 'bg-[var(--accent-red)] text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Hard RT
            </button>
            <button
              type="button"
              onClick={() => setMode('soft')}
              className={`flex-1 px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                mode === 'soft'
                  ? 'bg-[var(--accent-amber)] text-slate-950'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Soft RT
            </button>
          </div>
        </div>
      </div>

      {/* Status Alert Banner */}
      {result.severity === 'catastrophic' && (
        <div className="mb-4 flex items-start gap-2.5 p-3 rounded-lg border border-red-500/50 bg-red-500/15 text-red-400 text-xs">
          <AlertOctagon className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold uppercase tracking-wide">
              Hard Real-Time Failure — Deadline Missed by {Math.abs(result.slack)} ms
            </div>
            <p className="mt-0.5 text-[var(--text-primary)]">
              In a Hard Real-Time system (e.g., airbag deployment, ABS braking), a late result is a total system failure—even if the computation itself is mathematically correct.
            </p>
          </div>
        </div>
      )}

      {result.severity === 'degraded' && (
        <div className="mb-4 flex items-start gap-2.5 p-3 rounded-lg border border-amber-500/50 bg-amber-500/15 text-amber-400 text-xs">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold uppercase tracking-wide">
              Soft Real-Time Degradation — Overrun by {Math.abs(result.slack)} ms
            </div>
            <p className="mt-0.5 text-[var(--text-primary)]">
              Quality of service degrades (e.g., dropped video frame or brief UI stutter), but the system remains safe and continues operating.
            </p>
          </div>
        </div>
      )}

      {result.severity === 'ok' && (
        <div className="mb-4 flex items-center gap-2 p-2.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 text-xs">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            <strong>Deadline Met:</strong> Completed at {result.completionTime} ms with{' '}
            <span className="font-mono font-bold">{result.slack} ms</span> positive slack before the {result.deadline} ms deadline.
          </span>
        </div>
      )}

      {/* SVG Execution Timeline */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
        <svg viewBox={`0 0 ${svgW} 150`} className="w-full min-w-[500px] h-auto" role="img" aria-label="Real-time deadline execution timeline">
          {/* Axis */}
          <line x1={padL} y1={110} x2={svgW - padR} y2={110} stroke="var(--border-strong)" strokeWidth={1.5} />
          {Array.from({ length: 7 }, (_, i) => Math.round((maxTime / 6) * i)).map((tick) => {
            const x = xFor(tick);
            return (
              <g key={tick}>
                <line x1={x} y1={105} x2={x} y2={115} stroke="var(--border-strong)" />
                <text x={x} y={130} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="var(--text-muted)">
                  {tick}ms
                </text>
              </g>
            );
          })}

          {/* Execution Bar */}
          <rect
            x={xFor(arrival)}
            y={52}
            width={Math.max(4, xFor(result.completionTime) - xFor(arrival))}
            height={32}
            rx={5}
            fill={result.met ? 'var(--accent-cyan)' : mode === 'hard' ? 'var(--accent-red)' : 'var(--accent-amber)'}
            fillOpacity={0.85}
          />
          <text
            x={(xFor(arrival) + xFor(result.completionTime)) / 2}
            y={72}
            textAnchor="middle"
            fontSize={11}
            fontWeight={700}
            fill="#04121f"
          >
            Exec ({execution}ms)
          </text>

          {/* Positive Slack Bar */}
          {result.met && result.slack > 0 && (
            <g>
              <rect
                x={xFor(result.completionTime)}
                y={56}
                width={Math.max(2, xFor(deadline) - xFor(result.completionTime))}
                height={24}
                rx={4}
                fill="var(--accent-green)"
                fillOpacity={0.28}
                stroke="var(--accent-green)"
                strokeDasharray="4 2"
              />
              <text
                x={(xFor(result.completionTime) + xFor(deadline)) / 2}
                y={72}
                textAnchor="middle"
                fontSize={10}
                fontFamily="monospace"
                fill="var(--accent-green)"
                fontWeight={700}
              >
                Slack +{result.slack}ms
              </text>
            </g>
          )}

          {/* Arrival Marker */}
          <line x1={xFor(arrival)} y1={32} x2={xFor(arrival)} y2={110} stroke="var(--accent-cyan)" strokeWidth={1.5} strokeDasharray="3 3" />
          <text x={xFor(arrival)} y={24} textAnchor="middle" fontSize={10} fontWeight={600} fill="var(--accent-cyan)">
            Arrival ({arrival}ms)
          </text>

          {/* Deadline Marker */}
          <line x1={xFor(deadline)} y1={22} x2={xFor(deadline)} y2={110} stroke="var(--accent-red)" strokeWidth={2.5} />
          <polygon
            points={`${xFor(deadline) - 5},22 ${xFor(deadline) + 5},22 ${xFor(deadline)},30`}
            fill="var(--accent-red)"
          />
          <text x={xFor(deadline)} y={15} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--accent-red)">
            Deadline ({deadline}ms)
          </text>
        </svg>
      </div>

      <EquationBox label="Timing Equations">
        Completion = a + C = {arrival} + {execution} = <strong>{result.completionTime} ms</strong>
        {'   |   '}
        Slack = D − Completion = {deadline} − {result.completionTime} ={' '}
        <strong style={{ color: result.met ? 'var(--accent-green)' : 'var(--accent-red)' }}>
          {result.slack >= 0 ? `+${result.slack}` : result.slack} ms
        </strong>
      </EquationBox>
    </SimPanel>
  );
};

/* ============================================================================
 * LAB 2.2: Embedded Design Trade-offs (Qualitative Comparison)
 * ========================================================================== */

type QualLevel = 'Low' | 'Medium' | 'High' | 'Very High';

interface PlatformProfile {
  id: 'mcu' | 'gpp' | 'dsp' | 'asic';
  name: string;
  tagline: string;
  ratings: {
    powerEfficiency: { level: QualLevel; score: number; note: string };
    unitCostEfficiency: { level: QualLevel; score: number; note: string };
    memoryCapacity: { level: QualLevel; score: number; note: string };
    targetPerformance: { level: QualLevel; score: number; note: string };
    flexibility: { level: QualLevel; score: number; note: string };
  };
  useCases: string;
  tradeoffSummary: string;
}

const PLATFORMS: PlatformProfile[] = [
  {
    id: 'mcu',
    name: 'Low-Power MCU',
    tagline: 'Integrated CPU + Flash + RAM + peripherals on one chip',
    ratings: {
      powerEfficiency: { level: 'High', score: 4, note: 'Deep sleep modes for battery-powered sensors' },
      unitCostEfficiency: { level: 'Very High', score: 5, note: 'Very low unit cost in volume' },
      memoryCapacity: { level: 'Low', score: 2, note: 'Modest on-chip SRAM & Flash' },
      targetPerformance: { level: 'Low', score: 2, note: 'Sufficient for control loops & I/O' },
      flexibility: { level: 'High', score: 4, note: 'Fully firmware-programmable' },
    },
    useCases: 'Thermostats, appliances, wearables, automotive body control nodes.',
    tradeoffSummary: 'Optimizes cost, integration, and low power at the expense of raw compute and memory size.',
  },
  {
    id: 'gpp',
    name: 'General-Purpose Processor',
    tagline: 'Application-class CPU running rich OS & complex stacks',
    ratings: {
      powerEfficiency: { level: 'Low', score: 2, note: 'Higher active power & thermal budget' },
      unitCostEfficiency: { level: 'Medium', score: 3, note: 'Requires external DRAM & power management' },
      memoryCapacity: { level: 'Very High', score: 5, note: 'Large external RAM & storage support' },
      targetPerformance: { level: 'High', score: 4, note: 'Strong general compute & multitasking' },
      flexibility: { level: 'Very High', score: 5, note: 'Runs arbitrary software & rich OS stacks' },
    },
    useCases: 'Infotainment head units, industrial gateways, edge vision hubs.',
    tradeoffSummary: 'Maximizes software flexibility and memory capacity with higher power and BOM cost.',
  },
  {
    id: 'dsp',
    name: 'DSP (Digital Signal Processor)',
    tagline: 'Specialized datapath for MAC, filtering, and real-time streams',
    ratings: {
      powerEfficiency: { level: 'High', score: 4, note: 'Efficient per-MAC energy on signal workloads' },
      unitCostEfficiency: { level: 'Medium', score: 3, note: 'Moderate cost; specialized toolchain' },
      memoryCapacity: { level: 'Medium', score: 3, note: 'Fast dual-bank / Harvard local memory' },
      targetPerformance: { level: 'High', score: 4, note: 'Deterministic high throughput for FIR/FFT' },
      flexibility: { level: 'Medium', score: 3, note: 'Programmable, tuned for signal math' },
    },
    useCases: 'Audio processing, radar/sonar, motor FOC, wireless baseband.',
    tradeoffSummary: 'Balances programmability with deterministic math throughput for continuous signal streams.',
  },
  {
    id: 'asic',
    name: 'ASIC (Application-Specific IC)',
    tagline: 'Custom fixed-function silicon tailored to one workload',
    ratings: {
      powerEfficiency: { level: 'Very High', score: 5, note: 'Minimal wasted transistors per operation' },
      unitCostEfficiency: { level: 'High', score: 4, note: 'Very high NRE upfront, low per-unit at huge volume' },
      memoryCapacity: { level: 'Medium', score: 3, note: 'Custom-sized on-die SRAM buffers' },
      targetPerformance: { level: 'Very High', score: 5, note: 'Peak throughput for fixed algorithm' },
      flexibility: { level: 'Low', score: 1, note: 'Fixed in silicon after tape-out' },
    },
    useCases: 'High-volume smartphone SoC accelerators, telecom switches, sensor hubs.',
    tradeoffSummary: 'Unmatched energy efficiency and speed for fixed tasks, trading away flexibility and upfront NRE.',
  },
];

const AXES: Array<{ key: keyof PlatformProfile['ratings']; label: string }> = [
  { key: 'powerEfficiency', label: 'Power Efficiency' },
  { key: 'unitCostEfficiency', label: 'Cost Efficiency' },
  { key: 'memoryCapacity', label: 'Memory Capacity' },
  { key: 'targetPerformance', label: 'Performance' },
  { key: 'flexibility', label: 'Flexibility' },
];

const Lab22Tradeoffs: React.FC = () => {
  const [selectedId, setSelectedId] = useState<PlatformProfile['id']>('mcu');
  const selected = PLATFORMS.find((p) => p.id === selectedId) ?? PLATFORMS[0];

  return (
    <SimPanel
      id="lab-2-2"
      title="Lab 2.2 — Embedded Design Trade-offs"
      subtitle="Compare Low-Power MCU, General-Purpose Processor, DSP, and ASIC across key architectural dimensions."
      badge="Qualitative Comparison"
      onReset={() => setSelectedId('mcu')}
      footer={
        <span>
          <strong>Qualitative Educational Model:</strong> Relative ratings (Low → Very High) illustrate architectural trade-offs and do not represent measured hardware benchmarks.
        </span>
      }
    >
      {/* Platform selector */}
      <div className="flex flex-wrap gap-2 mb-5">
        {PLATFORMS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded border transition cursor-pointer ${
              p.id === selectedId
                ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Qualitative bar profile */}
        <div className="lg:col-span-7 space-y-3 p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-[var(--accent-cyan)]" />
              {selected.name} Profile
            </h4>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Qualitative Scale
            </span>
          </div>

          {AXES.map((axis) => {
            const r = selected.ratings[axis.key];
            return (
              <div key={axis.key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[var(--text-primary)]">{axis.label}</span>
                  <span className="font-mono font-semibold text-[var(--accent-cyan)]">
                    {r.level}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1 h-2.5">
                  {[1, 2, 3, 4, 5].map((step) => (
                    <div
                      key={step}
                      className="rounded-sm transition-all"
                      style={{
                        backgroundColor:
                          step <= r.score ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                        opacity: step <= r.score ? 0.9 : 0.45,
                      }}
                    />
                  ))}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">{r.note}</div>
              </div>
            );
          })}
        </div>

        {/* Summary & Comparison Matrix */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2">
            <div className="text-xs font-semibold text-[var(--accent-cyan)]">{selected.tagline}</div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {selected.tradeoffSummary}
            </p>
            <div className="pt-1 text-xs text-[var(--text-muted)]">
              <strong className="text-[var(--text-primary)]">Typical Applications:</strong>{' '}
              {selected.useCases}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-x-auto">
            <table className="w-full text-[11px] text-left">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="px-2.5 py-2">Platform</th>
                  <th className="px-2 py-2">Power</th>
                  <th className="px-2 py-2">Perf</th>
                  <th className="px-2 py-2">Flex</th>
                </tr>
              </thead>
              <tbody>
                {PLATFORMS.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`border-b border-[var(--border-subtle)] last:border-b-0 cursor-pointer transition ${
                      p.id === selectedId
                        ? 'bg-[var(--accent-cyan-soft)] text-[var(--text-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <td className="px-2.5 py-1.5">{p.name}</td>
                    <td className="px-2 py-1.5 font-mono">{p.ratings.powerEfficiency.level}</td>
                    <td className="px-2 py-1.5 font-mono">{p.ratings.targetPerformance.level}</td>
                    <td className="px-2 py-1.5 font-mono">{p.ratings.flexibility.level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

/* ============================================================================
 * LAB 2.3: Programmable Thermostat (Event-Driven vs Polling)
 * ========================================================================== */

interface ThermoSample {
  t: number;
  temp: number;
  target: number;
}

const Lab23Thermostat: React.FC = () => {
  const [targetTemp, setTargetTemp] = useState<number>(22);
  const [ambientTemp, setAmbientTemp] = useState<number>(15);
  const [execMode, setExecMode] = useState<'event' | 'polling'>('event');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [roomTemp, setRoomTemp] = useState<number>(17);
  const [hvacState, setHvacState] = useState<'heating' | 'cooling' | 'idle'>('heating');
  const [cpuWakeups, setCpuWakeups] = useState<number>(1);
  const [history, setHistory] = useState<ThermoSample[]>([{ t: 0, temp: 17, target: 22 }]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setRoomTemp((prev) => {
        const deadband = 0.6;
        let nextHvac = hvacState;
        let crossedThreshold = false;

        if (prev < targetTemp - deadband && hvacState !== 'heating') {
          nextHvac = 'heating';
          crossedThreshold = true;
        } else if (prev > targetTemp + deadband && hvacState !== 'cooling') {
          nextHvac = 'cooling';
          crossedThreshold = true;
        } else if (Math.abs(prev - targetTemp) <= 0.2 && hvacState !== 'idle') {
          nextHvac = 'idle';
          crossedThreshold = true;
        }

        if (nextHvac !== hvacState) {
          setHvacState(nextHvac);
        }

        if (execMode === 'polling') {
          setCpuWakeups((w) => w + 1);
        } else if (crossedThreshold) {
          setCpuWakeups((w) => w + 1);
        }

        const drift = (ambientTemp - prev) * 0.04;
        const drive = nextHvac === 'heating' ? 0.55 : nextHvac === 'cooling' ? -0.55 : 0;
        const nextTemp = Math.max(5, Math.min(40, +(prev + drift + drive).toFixed(2)));

        setHistory((h) => {
          const nextT = h.length > 0 ? h[h.length - 1].t + 1 : 0;
          return [...h.slice(-59), { t: nextT, temp: nextTemp, target: targetTemp }];
        });

        return nextTemp;
      });
    }, 280);
    return () => window.clearInterval(id);
  }, [isPlaying, targetTemp, ambientTemp, execMode, hvacState]);

  const handleReset = () => {
    setTargetTemp(22);
    setAmbientTemp(15);
    setExecMode('event');
    setRoomTemp(17);
    setHvacState('heating');
    setCpuWakeups(1);
    setHistory([{ t: 0, temp: 17, target: 22 }]);
    setIsPlaying(true);
  };

  const chartW = 580;
  const chartH = 185;
  const padL = 40;
  const padR = 14;
  const padT = 14;
  const padB = 22;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const toX = (i: number) =>
    padL + (history.length <= 1 ? 0 : (i / (history.length - 1)) * plotW);
  const toY = (temp: number) => padT + ((40 - temp) / 35) * plotH;

  const tempPath = history
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.temp).toFixed(1)}`)
    .join(' ');
  const targetPath = history
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.target).toFixed(1)}`)
    .join(' ');

  return (
    <SimPanel
      id="lab-2-3"
      title="Lab 2.3 — Programmable Thermostat"
      subtitle="Explore hysteresis control and compare Event-Driven (interrupt) vs. Polling CPU wake-ups."
      badge="Reactive Control"
      onReset={handleReset}
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Target Temp</span>
            <span className="font-mono font-bold text-[var(--accent-cyan)]">{targetTemp} °C</span>
          </div>
          <input
            type="range"
            min={15}
            max={30}
            value={targetTemp}
            onChange={(e) => setTargetTemp(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Ambient Temp</span>
            <span className="font-mono font-bold text-[var(--accent-amber)]">{ambientTemp} °C</span>
          </div>
          <input
            type="range"
            min={5}
            max={38}
            value={ambientTemp}
            onChange={(e) => setAmbientTemp(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>

        <div className="flex flex-col justify-center">
          <span className="text-xs font-semibold text-[var(--text-primary)] mb-1">
            MCU Architecture
          </span>
          <div className="inline-flex rounded border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-surface)]">
            <button
              type="button"
              onClick={() => {
                setExecMode('event');
                setCpuWakeups(1);
              }}
              className={`flex-1 px-2 py-1.5 text-xs font-semibold transition cursor-pointer ${
                execMode === 'event'
                  ? 'bg-[var(--accent-cyan)] text-slate-950'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Event-Driven
            </button>
            <button
              type="button"
              onClick={() => {
                setExecMode('polling');
                setCpuWakeups(1);
              }}
              className={`flex-1 px-2 py-1.5 text-xs font-semibold transition cursor-pointer ${
                execMode === 'polling'
                  ? 'bg-[var(--accent-amber)] text-slate-950'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Polling
            </button>
          </div>
        </div>

        <div className="flex items-center md:justify-end">
          <PlaybackControls
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onReset={handleReset}
          />
        </div>
      </div>

      {/* Status row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">Indoor Temperature</div>
            <div className="text-xl font-mono font-bold text-[var(--text-primary)] tabular-nums">
              {roomTemp.toFixed(1)} °C
            </div>
          </div>
          <Thermometer className="w-6 h-6 text-[var(--accent-cyan)]" />
        </div>

        <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">HVAC Actuator</div>
            <div
              className="text-sm font-mono font-bold uppercase mt-1"
              style={{
                color:
                  hvacState === 'heating'
                    ? 'var(--accent-amber)'
                    : hvacState === 'cooling'
                      ? 'var(--accent-cyan)'
                      : 'var(--accent-green)',
              }}
            >
              {hvacState === 'heating'
                ? 'Heating Active'
                : hvacState === 'cooling'
                  ? 'Cooling Active'
                  : 'Idle (In Deadband)'}
            </div>
          </div>
          {hvacState === 'heating' ? (
            <Flame className="w-6 h-6 text-[var(--accent-amber)]" />
          ) : hvacState === 'cooling' ? (
            <Snowflake className="w-6 h-6 text-[var(--accent-cyan)]" />
          ) : (
            <CheckCircle2 className="w-6 h-6 text-[var(--accent-green)]" />
          )}
        </div>

        <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[var(--text-muted)]">
              CPU Wake-Ups ({execMode === 'event' ? 'Interrupts' : 'Poll Cycles'})
            </div>
            <div className="text-xl font-mono font-bold text-[var(--text-primary)] tabular-nums">
              {cpuWakeups}
            </div>
          </div>
          <Clock className="w-6 h-6 text-[var(--text-muted)]" />
        </div>
      </div>

      {/* Temperature history chart */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[460px] h-auto" role="img" aria-label="Thermostat temperature history">
          {[10, 15, 20, 25, 30, 35].map((tick) => {
            const y = toY(tick);
            return (
              <g key={tick}>
                <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 3" />
                <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize={10} fontFamily="monospace" fill="var(--text-muted)">
                  {tick}°
                </text>
              </g>
            );
          })}

          {/* Deadband */}
          <rect
            x={padL}
            y={toY(targetTemp + 0.6)}
            width={plotW}
            height={Math.max(2, toY(targetTemp - 0.6) - toY(targetTemp + 0.6))}
            fill="var(--accent-green)"
            fillOpacity={0.14}
          />

          {/* Ambient line */}
          <line
            x1={padL}
            y1={toY(ambientTemp)}
            x2={chartW - padR}
            y2={toY(ambientTemp)}
            stroke="var(--text-muted)"
            strokeWidth={1.2}
            strokeDasharray="2 4"
          />

          {targetPath && (
            <path d={targetPath} fill="none" stroke="var(--accent-amber)" strokeWidth={1.75} strokeDasharray="6 4" />
          )}
          {tempPath && (
            <path d={tempPath} fill="none" stroke="var(--accent-cyan)" strokeWidth={2.5} />
          )}
        </svg>
      </div>
    </SimPanel>
  );
};

export const Lecture02Labs: React.FC<Lecture02LabsProps> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-2">
      {show('lab-2-1') && <Lab21Deadline />}
      {show('lab-2-2') && <Lab22Tradeoffs />}
      {show('lab-2-3') && <Lab23Thermostat />}
    </div>
  );
};
