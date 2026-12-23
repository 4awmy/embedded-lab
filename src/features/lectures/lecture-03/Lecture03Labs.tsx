import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Layers,
  Volume2,
} from 'lucide-react';
import { SimPanel, PlaybackControls } from '../../../components/simulation/SimPanel';
import {
  convertEndianness,
  simulateDspFilter,
  simulatePipeline,
} from '../../../simulation/architecture/architectureSim';

interface Lecture03LabsProps {
  onlyLab?: string;
}

/* ============================================================================
 * LAB 3.1: Harvard vs Von Neumann
 * ========================================================================== */

interface BusStep {
  cycle: number;
  vnActivity: string;
  vnBus: 'instruction' | 'data' | 'contention';
  harvardInstr: string;
  harvardData: string;
  note: string;
}

const BUS_STEPS: BusStep[] = [
  {
    cycle: 1,
    vnActivity: 'Fetch I1 (LOAD R1, [0x20])',
    vnBus: 'instruction',
    harvardInstr: 'Fetch I1 (LOAD R1, [0x20])',
    harvardData: 'Idle (pipeline priming)',
    note: 'Cycle 1: Both architectures fetch the first instruction.',
  },
  {
    cycle: 2,
    vnActivity: 'Data Read [0x20] — I2 Fetch STALLED (Bus Contention)',
    vnBus: 'contention',
    harvardInstr: 'Fetch I2 (ADD R1, R2)',
    harvardData: 'Read [0x20] → R1 (Simultaneous!)',
    note: 'Cycle 2: Von Neumann must serialize instruction fetch and data read on its single bus. Harvard executes both in parallel.',
  },
  {
    cycle: 3,
    vnActivity: 'Fetch I2 (ADD R1, R2)',
    vnBus: 'instruction',
    harvardInstr: 'Fetch I3 (STORE R1, [0x24])',
    harvardData: 'ALU internal (no data bus wait)',
    note: 'Cycle 3: Harvard is already one full instruction ahead.',
  },
  {
    cycle: 4,
    vnActivity: 'Fetch I3 (STORE R1, [0x24])',
    vnBus: 'instruction',
    harvardInstr: 'Fetch I4 (SUB R3, #1)',
    harvardData: 'Write R1 → [0x24] (Simultaneous!)',
    note: 'Cycle 4: Harvard writes memory while fetching I4 in the same clock cycle.',
  },
  {
    cycle: 5,
    vnActivity: 'Data Write [0x24] — I4 Fetch STALLED (Bus Contention)',
    vnBus: 'contention',
    harvardInstr: 'Complete (4 instructions in 4 cycles)',
    harvardData: 'Idle',
    note: 'Cycle 5: Von Neumann suffers a second bus bottleneck on the store cycle.',
  },
];

const Lab31HarvardVsVonNeumann: React.FC = () => {
  const [stepIdx, setStepIdx] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setStepIdx((s) => (s + 1) % BUS_STEPS.length);
    }, 1400);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const current = BUS_STEPS[stepIdx];

  const handleReset = () => {
    setIsPlaying(false);
    setStepIdx(0);
  };

  return (
    <SimPanel
      id="lab-3-1"
      title="Lab 3.1 — Harvard vs. Von Neumann Architecture"
      subtitle="Step through memory cycles to see shared-bus contention on Von Neumann vs. simultaneous Instruction + Data access on Harvard."
      badge="Memory Bus Architecture"
      onReset={handleReset}
      footer={<span>{current.note}</span>}
    >
      <div className="mb-4 p-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <PlaybackControls
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStepBack={() => {
            setIsPlaying(false);
            setStepIdx((s) => (s - 1 + BUS_STEPS.length) % BUS_STEPS.length);
          }}
          onStepForward={() => {
            setIsPlaying(false);
            setStepIdx((s) => (s + 1) % BUS_STEPS.length);
          }}
          onReset={handleReset}
          stepLabel={`Clock Cycle ${current.cycle} / ${BUS_STEPS.length}`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Von Neumann */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Von Neumann (Shared Bus)
            </h4>
            {current.vnBus === 'contention' && (
              <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-red-500/20 text-red-400">
                BUS CONTENTION
              </span>
            )}
          </div>
          <svg viewBox="0 0 360 170" className="w-full h-auto" role="img" aria-label="Von Neumann architecture diagram">
            <rect x={16} y={42} width={104} height={86} rx={8} fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth={2} />
            <text x={68} y={82} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--text-primary)">
              CPU
            </text>
            <text x={68} y={100} textAnchor="middle" fontSize={10} fill="var(--text-muted)">
              ALU + Control
            </text>

            {/* Shared Bus */}
            <line
              x1={120}
              y1={85}
              x2={232}
              y2={85}
              stroke={current.vnBus === 'contention' ? 'var(--accent-red)' : 'var(--accent-cyan)'}
              strokeWidth={5}
            />
            <text
              x={176}
              y={74}
              textAnchor="middle"
              fontSize={9.5}
              fontWeight={700}
              fill={current.vnBus === 'contention' ? 'var(--accent-red)' : 'var(--accent-cyan)'}
            >
              Single Shared Bus
            </text>

            <rect x={232} y={32} width={112} height={106} rx={8} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={2} />
            <text x={288} y={66} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
              Unified Memory
            </text>
            <rect x={244} y={76} width={88} height={22} rx={4} fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
            <text x={288} y={91} textAnchor="middle" fontSize={9.5} fill="var(--text-secondary)">
              Instructions
            </text>
            <rect x={244} y={104} width={88} height={22} rx={4} fill="var(--bg-elevated)" stroke="var(--border-subtle)" />
            <text x={288} y={119} textAnchor="middle" fontSize={9.5} fill="var(--text-secondary)">
              Data
            </text>
          </svg>
          <div className="mt-2 p-2 rounded bg-[var(--bg-elevated)] text-xs font-mono text-[var(--text-primary)]">
            {current.vnActivity}
          </div>
        </div>

        {/* Harvard */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Harvard (Split Instruction & Data Buses)
            </h4>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-emerald-500/20 text-emerald-400">
              PARALLEL ACCESS
            </span>
          </div>
          <svg viewBox="0 0 360 170" className="w-full h-auto" role="img" aria-label="Harvard architecture diagram">
            <rect x={16} y={42} width={104} height={86} rx={8} fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth={2} />
            <text x={68} y={82} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--text-primary)">
              CPU
            </text>
            <text x={68} y={100} textAnchor="middle" fontSize={10} fill="var(--text-muted)">
              ALU + Control
            </text>

            {/* Instruction Bus */}
            <line x1={120} y1={62} x2={232} y2={48} stroke="var(--accent-cyan)" strokeWidth={4} />
            <text x={175} y={44} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--accent-cyan)">
              Instruction Bus
            </text>

            {/* Data Bus */}
            <line x1={120} y1={108} x2={232} y2={122} stroke="var(--accent-green)" strokeWidth={4} />
            <text x={175} y={134} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--accent-green)">
              Data Bus
            </text>

            {/* Program Memory */}
            <rect x={232} y={20} width={112} height={54} rx={8} fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth={1.8} />
            <text x={288} y={44} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">
              Program Memory
            </text>
            <text x={288} y={60} textAnchor="middle" fontSize={9.5} fill="var(--text-muted)">
              Flash / ROM
            </text>

            {/* Data Memory */}
            <rect x={232} y={94} width={112} height={54} rx={8} fill="var(--bg-surface)" stroke="var(--accent-green)" strokeWidth={1.8} />
            <text x={288} y={118} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">
              Data Memory
            </text>
            <text x={288} y={134} textAnchor="middle" fontSize={9.5} fill="var(--text-muted)">
              SRAM
            </text>
          </svg>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-mono">
            <div className="p-2 rounded bg-[var(--bg-elevated)] text-[var(--accent-cyan)]">
              I-Bus: {current.harvardInstr}
            </div>
            <div className="p-2 rounded bg-[var(--bg-elevated)] text-[var(--accent-green)]">
              D-Bus: {current.harvardData}
            </div>
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

/* ============================================================================
 * LAB 3.2: Instruction Pipeline Simulator
 * ========================================================================== */

const SAMPLE_INSTRUCTIONS = ['I1: LOAD', 'I2: ADD', 'I3: SUB', 'I4: AND', 'I5: STORE'];

const Lab32Pipeline: React.FC = () => {
  const [stages, setStages] = useState<3 | 5>(3);
  const [injectStall, setInjectStall] = useState<boolean>(false);
  const [stallCycle, setStallCycle] = useState<number>(3);
  const [activeCycle, setActiveCycle] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const result = useMemo(
    () => simulatePipeline(SAMPLE_INSTRUCTIONS, injectStall ? stallCycle : undefined, stages),
    [stages, injectStall, stallCycle]
  );

  useEffect(() => {
    if (activeCycle > result.totalCycles) {
      setActiveCycle(result.totalCycles || 1);
    }
  }, [result.totalCycles, activeCycle]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setActiveCycle((c) => (c >= result.totalCycles ? 1 : c + 1));
    }, 850);
    return () => window.clearInterval(id);
  }, [isPlaying, result.totalCycles]);

  const handleReset = () => {
    setIsPlaying(false);
    setStages(3);
    setInjectStall(false);
    setStallCycle(3);
    setActiveCycle(1);
  };

  return (
    <SimPanel
      id="lab-3-2"
      title="Lab 3.2 — Instruction Pipeline Simulator"
      subtitle="Visualize overlapping instruction execution in 3-stage (Fetch/Decode/Execute) or 5-stage generalized pipelines with optional stall injection."
      badge="Pipelining"
      onReset={handleReset}
    >
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-surface)]">
            <button
              type="button"
              onClick={() => {
                setStages(3);
                setActiveCycle(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                stages === 3 ? 'bg-[var(--accent-cyan)] text-slate-950' : 'text-[var(--text-secondary)]'
              }`}
            >
              3-Stage (F/D/E)
            </button>
            <button
              type="button"
              onClick={() => {
                setStages(5);
                setActiveCycle(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                stages === 5 ? 'bg-[var(--accent-cyan)] text-slate-950' : 'text-[var(--text-secondary)]'
              }`}
            >
              5-Stage (F/D/E/M/W)
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={injectStall}
              onChange={(e) => setInjectStall(e.target.checked)}
              className="accent-[var(--accent-amber)]"
            />
            Inject Stall at Cycle
          </label>
          {injectStall && (
            <select
              value={stallCycle}
              onChange={(e) => setStallCycle(Number(e.target.value))}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-mono text-[var(--text-primary)]"
            >
              {[2, 3, 4, 5].map((c) => (
                <option key={c} value={c}>
                  C{c}
                </option>
              ))}
            </select>
          )}
        </div>

        <PlaybackControls
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStepBack={() => {
            setIsPlaying(false);
            setActiveCycle((c) => Math.max(1, c - 1));
          }}
          onStepForward={() => {
            setIsPlaying(false);
            setActiveCycle((c) => Math.min(result.totalCycles, c + 1));
          }}
          onReset={() => {
            setIsPlaying(false);
            setActiveCycle(1);
          }}
          canStepBack={activeCycle > 1}
          canStepForward={activeCycle < result.totalCycles}
          stepLabel={`Cycle ${activeCycle} / ${result.totalCycles}`}
        />
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3 mb-4 text-center">
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)]">Total Cycles</div>
          <div className="text-lg font-mono font-bold text-[var(--text-primary)]">{result.totalCycles}</div>
        </div>
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)]">Completed (at C{activeCycle})</div>
          <div className="text-lg font-mono font-bold text-[var(--accent-green)]">
            {result.cycles[activeCycle - 1]?.completedCount ?? 0} / {SAMPLE_INSTRUCTIONS.length}
          </div>
        </div>
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)]">Effective CPI</div>
          <div className="text-lg font-mono font-bold text-[var(--accent-cyan)]">
            {result.cpi.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Cycle Occupancy Grid */}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
        <table className="w-full text-xs font-mono border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <th className="px-3 py-2 text-left text-[var(--text-muted)]">Stage</th>
              {result.cycles.map((c) => (
                <th
                  key={c.cycle}
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveCycle(c.cycle);
                  }}
                  className={`px-2 py-2 text-center cursor-pointer transition ${
                    c.cycle === activeCycle
                      ? 'bg-[var(--accent-cyan)] text-slate-950 font-bold'
                      : c.stalled
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'text-[var(--text-secondary)]'
                  }`}
                >
                  C{c.cycle}
                  {c.stalled ? ' ⏸' : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.stageNames.map((stage) => (
              <tr key={stage} className="border-b border-[var(--border-subtle)] last:border-b-0">
                <td className="px-3 py-2 font-sans font-semibold text-[var(--text-primary)] bg-[var(--bg-elevated)]">
                  {stage}
                </td>
                {result.cycles.map((c) => {
                  const val = c.stages[stage];
                  const isCurrentCol = c.cycle === activeCycle;
                  return (
                    <td
                      key={c.cycle}
                      className={`px-2 py-2 text-center border-l border-[var(--border-subtle)] ${
                        isCurrentCol ? 'ring-1 ring-inset ring-[var(--accent-cyan)]' : ''
                      }`}
                      style={{
                        backgroundColor: c.stalled
                          ? 'rgba(245, 158, 11, 0.16)'
                          : val
                            ? isCurrentCol
                              ? 'var(--accent-cyan-soft)'
                              : 'var(--bg-surface)'
                            : 'transparent',
                        color: c.stalled
                          ? 'var(--accent-amber)'
                          : val
                            ? 'var(--text-primary)'
                            : 'var(--text-muted)',
                      }}
                    >
                      {val ? val.split(':')[0] : '—'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SimPanel>
  );
};

/* ============================================================================
 * LAB 3.3: Endianness Explorer
 * ========================================================================== */

const BYTE_COLORS = ['#22d3ee', '#10b981', '#f59e0b', '#a855f7'];

const Lab33Endianness: React.FC = () => {
  const [bits, setBits] = useState<16 | 32>(32);
  const [hexText, setHexText] = useState<string>('0x12345678');
  const [addrText, setAddrText] = useState<string>('0x1000');
  const [displayFmt, setDisplayFmt] = useState<'hex' | 'bin' | 'dec'>('hex');

  const parsedVal = useMemo(() => {
    const cleaned = hexText.trim().replace(/^0x/i, '');
    const n = Number.parseInt(cleaned || '0', 16);
    return Number.isFinite(n) ? n : 0;
  }, [hexText]);

  const parsedAddr = useMemo(() => {
    const cleaned = addrText.trim().replace(/^0x/i, '');
    const n = Number.parseInt(cleaned || '1000', 16);
    return Number.isFinite(n) ? n : 0x1000;
  }, [addrText]);

  const result = useMemo(
    () => convertEndianness(parsedVal, bits, parsedAddr),
    [parsedVal, bits, parsedAddr]
  );

  const formatByte = (b: number) => {
    if (displayFmt === 'hex') return `0x${b.toString(16).toUpperCase().padStart(2, '0')}`;
    if (displayFmt === 'bin') return b.toString(2).padStart(8, '0');
    return String(b);
  };

  const handleReset = () => {
    setBits(32);
    setHexText('0x12345678');
    setAddrText('0x1000');
    setDisplayFmt('hex');
  };

  const byteCount = bits / 8;

  return (
    <SimPanel
      id="lab-3-3"
      title="Lab 3.3 — Endianness Explorer"
      subtitle="Inspect how Big-Endian and Little-Endian architectures store multi-byte words across consecutive memory addresses."
      badge="Memory Byte Order"
      onReset={handleReset}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5 p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div>
          <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
            Hex Value
          </label>
          <input
            type="text"
            value={hexText}
            onChange={(e) => setHexText(e.target.value)}
            className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-mono text-[var(--text-primary)]"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
            Start Address
          </label>
          <input
            type="text"
            value={addrText}
            onChange={(e) => setAddrText(e.target.value)}
            className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-mono text-[var(--text-primary)]"
          />
        </div>
        <div>
          <span className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
            Word Width
          </span>
          <div className="inline-flex w-full rounded border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-surface)]">
            {([16, 32] as const).map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setBits(w)}
                className={`flex-1 py-1.5 text-xs font-semibold cursor-pointer ${
                  bits === w ? 'bg-[var(--accent-cyan)] text-slate-950' : 'text-[var(--text-secondary)]'
                }`}
              >
                {w}-bit
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
            Cell Format
          </span>
          <div className="inline-flex w-full rounded border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-surface)]">
            {(['hex', 'bin', 'dec'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setDisplayFmt(fmt)}
                className={`flex-1 py-1.5 text-xs font-semibold uppercase cursor-pointer ${
                  displayFmt === fmt ? 'bg-[var(--accent-cyan)] text-slate-950' : 'text-[var(--text-secondary)]'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Big-Endian */}
        <div className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Big-Endian (MSB at Lowest Address)
            </h4>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">{result.valueHex}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {result.bigEndian.map((cell, idx) => (
              <div
                key={cell.address}
                className="p-2.5 rounded border bg-[var(--bg-surface)] text-center"
                style={{ borderColor: BYTE_COLORS[idx % BYTE_COLORS.length] }}
              >
                <div className="text-[10px] font-mono text-[var(--text-muted)]">
                  0x{cell.address.toString(16).toUpperCase()}
                </div>
                <div
                  className="my-1.5 text-sm font-mono font-bold break-all"
                  style={{ color: BYTE_COLORS[idx % BYTE_COLORS.length] }}
                >
                  {formatByte(cell.byte)}
                </div>
                <div className="text-[10px] font-semibold text-[var(--text-secondary)]">
                  {cell.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Little-Endian */}
        <div className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Little-Endian (LSB at Lowest Address)
            </h4>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">ARM / x86 default</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {result.littleEndian.map((cell, idx) => {
              const colorIdx = byteCount - 1 - idx;
              return (
                <div
                  key={cell.address}
                  className="p-2.5 rounded border bg-[var(--bg-surface)] text-center"
                  style={{ borderColor: BYTE_COLORS[colorIdx % BYTE_COLORS.length] }}
                >
                  <div className="text-[10px] font-mono text-[var(--text-muted)]">
                    0x{cell.address.toString(16).toUpperCase()}
                  </div>
                  <div
                    className="my-1.5 text-sm font-mono font-bold break-all"
                    style={{ color: BYTE_COLORS[colorIdx % BYTE_COLORS.length] }}
                  >
                    {formatByte(cell.byte)}
                  </div>
                  <div className="text-[10px] font-semibold text-[var(--text-secondary)]">
                    {cell.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

/* ============================================================================
 * LAB 3.4: DSP Playground
 * ========================================================================== */

const Lab34DspPlayground: React.FC = () => {
  const [freqHz, setFreqHz] = useState<number>(8);
  const [noiseAmp, setNoiseAmp] = useState<number>(0.65);
  const [sampleRateHz, setSampleRateHz] = useState<number>(320);
  const [windowSize, setWindowSize] = useState<number>(7);

  const dsp = useMemo(
    () => simulateDspFilter(freqHz, noiseAmp, sampleRateHz, windowSize, 42),
    [freqHz, noiseAmp, sampleRateHz, windowSize]
  );

  const handleReset = () => {
    setFreqHz(8);
    setNoiseAmp(0.65);
    setSampleRateHz(320);
    setWindowSize(7);
  };

  const w = 640;
  const h = 210;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxAmp = Math.max(1.4, 1 + noiseAmp);

  const toX = (i: number) =>
    padL + (dsp.samples.length <= 1 ? 0 : (i / (dsp.samples.length - 1)) * plotW);
  const toY = (v: number) => padT + ((maxAmp - v) / (2 * maxAmp)) * plotH;

  const makePath = (getter: (s: (typeof dsp.samples)[number]) => number) =>
    dsp.samples
      .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(getter(s)).toFixed(1)}`)
      .join(' ');

  return (
    <SimPanel
      id="lab-3-4"
      title="Lab 3.4 — DSP Playground (Moving-Average FIR Filter)"
      subtitle="See how a DSP Multiply-Accumulate (MAC) moving-average window attenuates noise while preserving the underlying signal."
      badge="Digital Signal Processing"
      onReset={handleReset}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Signal Freq</span>
            <span className="font-mono text-[var(--accent-cyan)]">{freqHz} Hz</span>
          </div>
          <input type="range" min={2} max={24} value={freqHz} onChange={(e) => setFreqHz(Number(e.target.value))} className="w-full cursor-pointer" />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Noise Amplitude</span>
            <span className="font-mono text-[var(--accent-amber)]">{noiseAmp.toFixed(2)}</span>
          </div>
          <input type="range" min={0} max={1.5} step={0.05} value={noiseAmp} onChange={(e) => setNoiseAmp(Number(e.target.value))} className="w-full cursor-pointer" />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Sample Rate (Fs)</span>
            <span className="font-mono text-[var(--accent-cyan)]">{sampleRateHz} Hz</span>
          </div>
          <input type="range" min={160} max={800} step={40} value={sampleRateHz} onChange={(e) => setSampleRateHz(Number(e.target.value))} className="w-full cursor-pointer" />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">MAC Window (N)</span>
            <span className="font-mono text-[var(--accent-green)]">{windowSize} taps</span>
          </div>
          <input type="range" min={1} max={25} step={2} value={windowSize} onChange={(e) => setWindowSize(Number(e.target.value))} className="w-full cursor-pointer" />
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3 mb-4 text-center">
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)]">Noisy RMS Error</div>
          <div className="text-base font-mono font-bold text-[var(--accent-amber)]">
            {dsp.noisyRmsError.toFixed(3)}
          </div>
        </div>
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)]">Filtered RMS Error</div>
          <div className="text-base font-mono font-bold text-[var(--accent-cyan)]">
            {dsp.filteredRmsError.toFixed(3)}
          </div>
        </div>
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)]">Noise Reduction</div>
          <div className="text-base font-mono font-bold text-[var(--accent-green)]">
            {Number.isFinite(dsp.noiseReductionRatio) ? `${dsp.noiseReductionRatio.toFixed(2)}×` : '∞'}
          </div>
        </div>
      </div>

      {/* SVG Waveform */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full min-w-[480px] h-auto" role="img" aria-label="DSP filter waveform">
          <line x1={padL} y1={toY(0)} x2={w - padR} y2={toY(0)} stroke="var(--border-strong)" strokeDasharray="3 3" />
          <path d={makePath((s) => s.noisy)} fill="none" stroke="var(--accent-amber)" strokeWidth={1.1} strokeOpacity={0.55} />
          <path d={makePath((s) => s.clean)} fill="none" stroke="var(--text-muted)" strokeWidth={1.4} strokeDasharray="5 3" />
          <path d={makePath((s) => s.filtered)} fill="none" stroke="var(--accent-cyan)" strokeWidth={2.4} />

          {/* Legend */}
          <g transform={`translate(${padL + 8}, ${padT + 6})`}>
            <line x1={0} y1={0} x2={16} y2={0} stroke="var(--text-muted)" strokeWidth={1.5} strokeDasharray="4 2" />
            <text x={22} y={4} fontSize={10} fill="var(--text-secondary)">Original Clean</text>
            <line x1={110} y1={0} x2={126} y2={0} stroke="var(--accent-amber)" strokeWidth={1.5} />
            <text x={132} y={4} fontSize={10} fill="var(--text-secondary)">Noisy Sampled</text>
            <line x1={225} y1={0} x2={241} y2={0} stroke="var(--accent-cyan)" strokeWidth={2.5} />
            <text x={247} y={4} fontSize={10} fill="var(--text-primary)">MAC Filtered</text>
          </g>
        </svg>
      </div>
    </SimPanel>
  );
};

/* ============================================================================
 * LAB 3.5: Electronic Components Lab (7 Tabbed Interactive Demos)
 * ========================================================================== */

type CompTab = 'led' | 'button' | 'sevenseg' | 'stepper' | 'relay' | 'buzzer' | 'optocoupler';

const COMP_TABS: Array<{ id: CompTab; label: string }> = [
  { id: 'led', label: '1. LED' },
  { id: 'button', label: '2. Push Button' },
  { id: 'sevenseg', label: '3. 7-Segment' },
  { id: 'stepper', label: '4. Stepper Motor' },
  { id: 'relay', label: '5. Relay' },
  { id: 'buzzer', label: '6. Piezo Buzzer' },
  { id: 'optocoupler', label: '7. Optocoupler' },
];

const SEG_HEX_MAP: Record<string, number> = {
  '0': 0b00111111,
  '1': 0b00000110,
  '2': 0b01011011,
  '3': 0b01001111,
  '4': 0b01100110,
  '5': 0b01101101,
  '6': 0b01111101,
  '7': 0b00000111,
  '8': 0b01111111,
  '9': 0b01101111,
  A: 0b01110111,
  B: 0b01111100,
  C: 0b00111001,
  D: 0b01011110,
  E: 0b01111001,
  F: 0b01110001,
};

const Lab35Components: React.FC = () => {
  const [tab, setTab] = useState<CompTab>('led');

  // 1. LED state
  const [ledVoltage, setLedVoltage] = useState<number>(5);
  const [ledResistor, setLedResistor] = useState<number>(220);
  const ledVf = 2.0;
  const ledCurrentMa =
    ledResistor === 0
      ? Infinity
      : Math.max(0, ((ledVoltage - ledVf) / ledResistor) * 1000);
  const ledBurned = ledCurrentMa > 30;
  const ledLit = !ledBurned && ledCurrentMa >= 2;

  // 2. Push Button state
  const [btnType, setBtnType] = useState<'NO' | 'NC'>('NO');
  const [btnPressed, setBtnPressed] = useState<boolean>(false);
  const btnCircuitClosed = btnType === 'NO' ? btnPressed : !btnPressed;

  // 3. 7-Segment state (bit0=A .. bit6=G, bit7=DP)
  const [segMask, setSegMask] = useState<number>(SEG_HEX_MAP['8']);
  const [segMode, setSegMode] = useState<'cathode' | 'anode'>('cathode');
  const toggleSeg = (bit: number) => setSegMask((m) => m ^ (1 << bit));
  const encodedByte = segMode === 'cathode' ? segMask : (~segMask) & 0xff;
  const matchedChar =
    Object.entries(SEG_HEX_MAP).find(([, v]) => v === (segMask & 0x7f))?.[0] ?? '?';

  // 4. Stepper Motor state
  const [stepperStep, setStepperStep] = useState<number>(0);
  const [stepperDir, setStepperDir] = useState<1 | -1>(1);
  const [stepperSpeed, setStepperSpeed] = useState<number>(450);
  const [stepperRun, setStepperRun] = useState<boolean>(false);

  useEffect(() => {
    if (!stepperRun || tab !== 'stepper') return;
    const id = window.setInterval(() => {
      setStepperStep((s) => (s + stepperDir + 4) % 4);
    }, stepperSpeed);
    return () => window.clearInterval(id);
  }, [stepperRun, stepperDir, stepperSpeed, tab]);

  // 5. Relay state
  const [relayEnergized, setRelayEnergized] = useState<boolean>(false);

  // 6. Piezo Buzzer state
  const [buzzerType, setBuzzerType] = useState<'active' | 'passive'>('active');
  const [buzzerDrive, setBuzzerDrive] = useState<'off' | 'dc' | 'pwm'>('dc');
  const [buzzerFreq, setBuzzerFreq] = useState<number>(2000);
  const buzzerSounding =
    (buzzerType === 'active' && (buzzerDrive === 'dc' || buzzerDrive === 'pwm')) ||
    (buzzerType === 'passive' && buzzerDrive === 'pwm');

  // 7. Optocoupler state
  const [optoInput, setOptoInput] = useState<boolean>(true);

  return (
    <SimPanel
      id="lab-3-5"
      title="Lab 3.5 — Electronic Components Interactive Lab"
      subtitle="Hands-on simulations of seven essential embedded I/O and isolation components."
      badge="7 Interactive Devices"
      onReset={() => {
        setLedVoltage(5);
        setLedResistor(220);
        setBtnType('NO');
        setBtnPressed(false);
        setSegMask(SEG_HEX_MAP['8']);
        setSegMode('cathode');
        setStepperRun(false);
        setStepperStep(0);
        setRelayEnergized(false);
        setBuzzerType('active');
        setBuzzerDrive('dc');
        setOptoInput(true);
      }}
    >
      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {COMP_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded border transition cursor-pointer ${
              tab === t.id
                ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. LED */}
      {tab === 'led' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="space-y-4 p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Supply Voltage (Vs)</span>
                <span className="font-mono font-bold text-[var(--accent-cyan)]">{ledVoltage.toFixed(1)} V</span>
              </div>
              <input type="range" min={1.5} max={9} step={0.5} value={ledVoltage} onChange={(e) => setLedVoltage(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Series Resistor (R)</span>
                <span className="font-mono font-bold text-[var(--accent-amber)]">{ledResistor} Ω</span>
              </div>
              <input type="range" min={0} max={1000} step={20} value={ledResistor} onChange={(e) => setLedResistor(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>
            <div className="p-2.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono text-xs">
              I = (Vs − Vf) / R = ({ledVoltage.toFixed(1)} − {ledVf.toFixed(1)}) / {ledResistor} ={' '}
              <strong style={{ color: ledBurned ? 'var(--accent-red)' : 'var(--accent-cyan)' }}>
                {Number.isFinite(ledCurrentMa) ? `${ledCurrentMa.toFixed(1)} mA` : '∞ (SHORT!)'}
              </strong>
            </div>
            {ledBurned && (
              <div className="flex items-center gap-2 p-2.5 rounded border border-red-500/50 bg-red-500/15 text-red-400 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Overcurrent! Without a proper current-limiting resistor (≥150 Ω at 5 V), the LED burns out.</span>
              </div>
            )}
          </div>
          <div className="flex flex-col items-center justify-center p-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <svg viewBox="0 0 240 160" className="w-60 h-40">
              <line x1={30} y1={80} x2={75} y2={80} stroke="var(--border-strong)" strokeWidth={2.5} />
              <rect x={75} y={68} width={48} height={24} rx={4} fill="var(--bg-elevated)" stroke="var(--accent-amber)" strokeWidth={2} />
              <text x={99} y={84} textAnchor="middle" fontSize={10} fontFamily="monospace" fill="var(--text-primary)">{ledResistor}Ω</text>
              <line x1={123} y1={80} x2={155} y2={80} stroke="var(--border-strong)" strokeWidth={2.5} />
              <circle
                cx={176}
                cy={80}
                r={22}
                fill={ledBurned ? '#ef4444' : ledLit ? '#22d3ee' : 'var(--bg-elevated)'}
                fillOpacity={ledBurned ? 0.25 : ledLit ? Math.min(1, ledCurrentMa / 20) : 0.6}
                stroke={ledBurned ? '#ef4444' : ledLit ? '#22d3ee' : 'var(--border-strong)'}
                strokeWidth={2.5}
              />
              <text x={176} y={84} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">
                {ledBurned ? 'BURNT' : ledLit ? 'ON' : 'OFF'}
              </text>
              <line x1={198} y1={80} x2={225} y2={80} stroke="var(--border-strong)" strokeWidth={2.5} />
            </svg>
          </div>
        </div>
      )}

      {/* 2. Push Button */}
      {tab === 'button' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="space-y-4 p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <div className="inline-flex rounded border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-surface)]">
              {(['NO', 'NC'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setBtnType(t)}
                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    btnType === t ? 'bg-[var(--accent-cyan)] text-slate-950' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {t === 'NO' ? 'Normally Open (NO)' : 'Normally Closed (NC)'}
                </button>
              ))}
            </div>
            <div>
              <button
                type="button"
                onClick={() => setBtnPressed((p) => !p)}
                className={`px-4 py-2 rounded text-xs font-bold border transition cursor-pointer ${
                  btnPressed
                    ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)]'
                }`}
              >
                {btnPressed ? 'Button PRESSED (Click to Release)' : 'Button RELEASED (Click to Press)'}
              </button>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              <strong>{btnType}:</strong> When {btnPressed ? 'pressed' : 'released'}, the contact is{' '}
              <strong className="text-[var(--accent-cyan)]">{btnCircuitClosed ? 'CLOSED (Conducting)' : 'OPEN (Disconnected)'}</strong>.
            </p>
          </div>
          <div className="flex items-center justify-center p-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <svg viewBox="0 0 260 120" className="w-64 h-32">
              <line x1={20} y1={70} x2={85} y2={70} stroke={btnCircuitClosed ? 'var(--accent-green)' : 'var(--border-strong)'} strokeWidth={3} />
              <circle cx={85} cy={70} r={4} fill="var(--text-primary)" />
              <circle cx={165} cy={70} r={4} fill="var(--text-primary)" />
              <line
                x1={85}
                y1={btnCircuitClosed ? 70 : 42}
                x2={165}
                y2={btnCircuitClosed ? 70 : 42}
                stroke={btnCircuitClosed ? 'var(--accent-green)' : 'var(--accent-amber)'}
                strokeWidth={3.5}
              />
              <line x1={125} y1={16} x2={125} y2={btnCircuitClosed ? 70 : 42} stroke="var(--text-muted)" strokeWidth={2} />
              <rect x={105} y={10} width={40} height={10} rx={3} fill="var(--accent-cyan)" />
              <line x1={165} y1={70} x2={240} y2={70} stroke={btnCircuitClosed ? 'var(--accent-green)' : 'var(--border-strong)'} strokeWidth={3} />
              <text x={130} y={105} textAnchor="middle" fontSize={11} fontFamily="monospace" fill="var(--text-primary)">
                Logic Output: {btnCircuitClosed ? 'HIGH (1)' : 'LOW (0)'}
              </text>
            </svg>
          </div>
        </div>
      )}

      {/* 3. 7-Segment Display */}
      {tab === 'sevenseg' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-5 flex flex-col items-center p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <svg viewBox="0 0 160 220" className="w-40 h-52">
              {/* A..G + DP clickable polygons */}
              {[
                { bit: 0, label: 'A', pts: '35,20 115,20 105,34 45,34' },
                { bit: 1, label: 'B', pts: '118,24 128,34 124,102 110,94' },
                { bit: 2, label: 'C', pts: '110,114 124,108 120,180 106,170' },
                { bit: 3, label: 'D', pts: '38,174 104,174 114,188 28,188' },
                { bit: 4, label: 'E', pts: '24,108 38,114 34,170 20,180' },
                { bit: 5, label: 'F', pts: '28,34 42,42 38,94 24,102' },
                { bit: 6, label: 'G', pts: '38,98 108,98 116,106 108,114 38,114 30,106' },
              ].map((seg) => {
                const on = Boolean(segMask & (1 << seg.bit));
                return (
                  <polygon
                    key={seg.label}
                    points={seg.pts}
                    onClick={() => toggleSeg(seg.bit)}
                    className="cursor-pointer transition"
                    fill={on ? 'var(--accent-cyan)' : 'var(--bg-elevated)'}
                    stroke="var(--border-strong)"
                    strokeWidth={1.2}
                  />
                );
              })}
              <circle
                cx={140}
                cy={182}
                r={9}
                onClick={() => toggleSeg(7)}
                className="cursor-pointer"
                fill={segMask & 0x80 ? 'var(--accent-cyan)' : 'var(--bg-elevated)'}
                stroke="var(--border-strong)"
                strokeWidth={1.2}
              />
            </svg>
            <span className="text-[11px] text-[var(--text-muted)]">Click segments A–G or DP directly</span>
          </div>

          <div className="md:col-span-7 space-y-3 p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-surface)]">
                <button
                  type="button"
                  onClick={() => setSegMode('cathode')}
                  className={`px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    segMode === 'cathode' ? 'bg-[var(--accent-cyan)] text-slate-950' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Common Cathode (1=ON)
                </button>
                <button
                  type="button"
                  onClick={() => setSegMode('anode')}
                  className={`px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    segMode === 'anode' ? 'bg-[var(--accent-amber)] text-slate-950' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Common Anode (0=ON)
                </button>
              </div>
              <span className="text-xs font-mono font-bold text-[var(--accent-cyan)]">
                Char: &apos;{matchedChar}&apos;
              </span>
            </div>

            <div className="p-2.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono text-xs space-y-1">
              <div>Bit Order: DP G F E D C B A</div>
              <div>
                Port Byte ({segMode === 'cathode' ? 'Active-High' : 'Active-Low'}):{' '}
                <strong className="text-[var(--accent-cyan)]">
                  0b{encodedByte.toString(2).padStart(8, '0')} (0x{encodedByte.toString(16).toUpperCase().padStart(2, '0')})
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {Object.entries(SEG_HEX_MAP).map(([ch, val]) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setSegMask((segMask & 0x80) | val)}
                  className="w-7 h-7 text-xs font-mono font-bold rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Stepper Motor */}
      {tab === 'stepper' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="space-y-4 p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <PlaybackControls
              isPlaying={stepperRun}
              onTogglePlay={() => setStepperRun((r) => !r)}
              onStepForward={() => {
                setStepperRun(false);
                setStepperStep((s) => (s + stepperDir + 4) % 4);
              }}
              onReset={() => {
                setStepperRun(false);
                setStepperStep(0);
              }}
              stepLabel={`Coil ${['A', 'B', 'C', 'D'][stepperStep]} (${stepperStep * 90}°)`}
            />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStepperDir((d) => (d === 1 ? -1 : 1))}
                className="px-3 py-1.5 text-xs font-semibold rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
              >
                Direction: {stepperDir === 1 ? 'Clockwise (A→B→C→D)' : 'Counter-CW (A→D→C→B)'}
              </button>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Step Interval</span>
                <span className="font-mono text-[var(--accent-cyan)]">{stepperSpeed} ms/step</span>
              </div>
              <input type="range" min={120} max={900} step={60} value={stepperSpeed} onChange={(e) => setStepperSpeed(Number(e.target.value))} className="w-full cursor-pointer" />
            </div>
          </div>

          <div className="flex items-center justify-center p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <svg viewBox="0 0 220 220" className="w-52 h-52">
              <circle cx={110} cy={110} r={76} fill="none" stroke="var(--border-strong)" strokeWidth={2} strokeDasharray="4 4" />
              {[
                { idx: 0, label: 'A', x: 110, y: 26 },
                { idx: 1, label: 'B', x: 194, y: 110 },
                { idx: 2, label: 'C', x: 110, y: 194 },
                { idx: 3, label: 'D', x: 26, y: 110 },
              ].map((coil) => {
                const active = stepperStep === coil.idx;
                return (
                  <g key={coil.label}>
                    <circle
                      cx={coil.x}
                      cy={coil.y}
                      r={18}
                      fill={active ? 'var(--accent-cyan)' : 'var(--bg-elevated)'}
                      stroke={active ? 'var(--accent-cyan)' : 'var(--border-strong)'}
                      strokeWidth={2}
                    />
                    <text
                      x={coil.x}
                      y={coil.y + 4}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={700}
                      fill={active ? '#04121f' : 'var(--text-primary)'}
                    >
                      {coil.label}
                    </text>
                  </g>
                );
              })}
              <g transform={`rotate(${stepperStep * 90}, 110, 110)`}>
                <circle cx={110} cy={110} r={34} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={2} />
                <line x1={110} y1={110} x2={110} y2={62} stroke="var(--accent-amber)" strokeWidth={4} strokeLinecap="round" />
                <circle cx={110} cy={110} r={6} fill="var(--accent-amber)" />
              </g>
            </svg>
          </div>
        </div>
      )}

      {/* 5. Relay */}
      {tab === 'relay' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="space-y-3 p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <button
              type="button"
              onClick={() => setRelayEnergized((e) => !e)}
              className={`px-4 py-2 rounded text-xs font-bold transition cursor-pointer ${
                relayEnergized
                  ? 'bg-[var(--accent-cyan)] text-slate-950'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)]'
              }`}
            >
              {relayEnergized ? 'Coil ENERGIZED (5V MCU) — Click to De-energize' : 'Coil OFF — Click to Energize'}
            </button>
            <p className="text-xs text-[var(--text-secondary)]">
              Energizing the low-voltage electromagnetic coil pulls the mechanical armature from the <strong>NC</strong> terminal to the <strong>NO</strong> terminal, safely switching a separate high-power load circuit.
            </p>
          </div>
          <div className="flex items-center justify-center p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <svg viewBox="0 0 280 140" className="w-72 h-36">
              {/* Coil */}
              <rect
                x={24}
                y={40}
                width={66}
                height={60}
                rx={6}
                fill={relayEnergized ? 'var(--accent-cyan-soft)' : 'var(--bg-elevated)'}
                stroke={relayEnergized ? 'var(--accent-cyan)' : 'var(--border-strong)'}
                strokeWidth={2}
              />
              <text x={57} y={74} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--text-primary)">
                5V Coil
              </text>
              {/* Magnetic flux */}
              {relayEnergized && (
                <text x={112} y={74} textAnchor="middle" fontSize={10} fill="var(--accent-cyan)" fontWeight={700}>
                  FLUX →
                </text>
              )}
              {/* Armature */}
              <circle cx={150} cy={100} r={5} fill="var(--text-primary)" />
              <text x={150} y={120} textAnchor="middle" fontSize={10} fill="var(--text-muted)">COM</text>
              <circle cx={225} cy={42} r={5} fill={relayEnergized ? 'var(--accent-green)' : 'var(--border-strong)'} />
              <text x={246} y={46} fontSize={10} fill="var(--text-primary)">NO</text>
              <circle cx={225} cy={98} r={5} fill={!relayEnergized ? 'var(--accent-amber)' : 'var(--border-strong)'} />
              <text x={246} y={102} fontSize={10} fill="var(--text-primary)">NC</text>
              <line
                x1={150}
                y1={100}
                x2={222}
                y2={relayEnergized ? 44 : 98}
                stroke={relayEnergized ? 'var(--accent-green)' : 'var(--accent-amber)'}
                strokeWidth={3.5}
              />
            </svg>
          </div>
        </div>
      )}

      {/* 6. Piezo Buzzer */}
      {tab === 'buzzer' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="space-y-3 p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <div className="inline-flex rounded border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-surface)]">
              <button
                type="button"
                onClick={() => setBuzzerType('active')}
                className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  buzzerType === 'active' ? 'bg-[var(--accent-cyan)] text-slate-950' : 'text-[var(--text-secondary)]'
                }`}
              >
                Self-Driving (Active)
              </button>
              <button
                type="button"
                onClick={() => setBuzzerType('passive')}
                className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  buzzerType === 'passive' ? 'bg-[var(--accent-cyan)] text-slate-950' : 'text-[var(--text-secondary)]'
                }`}
              >
                External Drive (Passive)
              </button>
            </div>
            <div className="flex gap-2">
              {(['off', 'dc', 'pwm'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setBuzzerDrive(d)}
                  className={`px-3 py-1 text-xs font-mono font-semibold uppercase rounded border cursor-pointer ${
                    buzzerDrive === d
                      ? 'border-[var(--accent-amber)] bg-amber-500/20 text-[var(--accent-amber)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            {buzzerDrive === 'pwm' && (
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Drive Frequency</span>
                  <span className="font-mono text-[var(--accent-cyan)]">{buzzerFreq} Hz</span>
                </div>
                <input type="range" min={500} max={4500} step={250} value={buzzerFreq} onChange={(e) => setBuzzerFreq(Number(e.target.value))} className="w-full cursor-pointer" />
              </div>
            )}
            <p className="text-xs text-[var(--text-secondary)]">
              {buzzerType === 'active'
                ? 'Active buzzers include an internal oscillator: applying steady DC produces a fixed tone.'
                : 'Passive buzzers have no internal oscillator: DC only clicks once; an external AC/PWM signal is required to play tones.'}
            </p>
          </div>
          <div className="flex flex-col items-center justify-center p-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <Volume2
              className={`w-14 h-14 transition ${
                buzzerSounding ? 'text-[var(--accent-cyan)] scale-110' : 'text-[var(--text-muted)]'
              }`}
            />
            <div className="mt-2 text-xs font-mono font-bold text-[var(--text-primary)]">
              {buzzerSounding
                ? buzzerType === 'active'
                  ? 'SOUNDING (Internal Oscillator ~2.4 kHz)'
                  : `SOUNDING (External PWM @ ${buzzerFreq} Hz)`
                : 'SILENT'}
            </div>
          </div>
        </div>
      )}

      {/* 7. Optocoupler */}
      {tab === 'optocoupler' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="space-y-3 p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <button
              type="button"
              onClick={() => setOptoInput((v) => !v)}
              className={`px-4 py-2 rounded text-xs font-bold transition cursor-pointer ${
                optoInput
                  ? 'bg-[var(--accent-cyan)] text-slate-950'
                  : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)]'
              }`}
            >
              {optoInput ? 'MCU Input LED: ON (Click to Turn Off)' : 'MCU Input LED: OFF (Click to Turn On)'}
            </button>
            <p className="text-xs text-[var(--text-secondary)]">
              An optocoupler transfers logic signals using infrared light across an internal dielectric gap, providing <strong>galvanic isolation</strong> so high-voltage spikes never reach the MCU.
            </p>
          </div>
          <div className="flex items-center justify-center p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            <svg viewBox="0 0 280 130" className="w-72 h-32">
              <rect x={16} y={18} width={248} height={94} rx={10} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={2} />
              <line x1={140} y1={18} x2={140} y2={112} stroke="var(--accent-amber)" strokeWidth={2} strokeDasharray="4 4" />
              <text x={140} y={124} textAnchor="middle" fontSize={9.5} fill="var(--accent-amber)">
                Optical Isolation Barrier
              </text>
              {/* Input IR LED */}
              <circle cx={72} cy={65} r={22} fill={optoInput ? 'var(--accent-cyan-soft)' : 'var(--bg-elevated)'} stroke={optoInput ? 'var(--accent-cyan)' : 'var(--border-strong)'} strokeWidth={2} />
              <text x={72} y={69} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--text-primary)">IR LED</text>
              {/* Photons */}
              {optoInput && (
                <g stroke="var(--accent-cyan)" strokeWidth={2}>
                  <line x1={102} y1={56} x2={176} y2={56} />
                  <line x1={102} y1={74} x2={176} y2={74} />
                </g>
              )}
              {/* Phototransistor */}
              <circle cx={208} cy={65} r={22} fill={optoInput ? 'rgba(16,185,129,0.2)' : 'var(--bg-elevated)'} stroke={optoInput ? 'var(--accent-green)' : 'var(--border-strong)'} strokeWidth={2} />
              <text x={208} y={69} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="var(--text-primary)">
                {optoInput ? 'CONDUCT' : 'BLOCKED'}
              </text>
            </svg>
          </div>
        </div>
      )}
    </SimPanel>
  );
};

/* ============================================================================
 * LAB 3.6: PCB Workflow (6-Stage Interactive Pipeline)
 * ========================================================================== */

interface PcbStage {
  id: number;
  title: string;
  deliverable: string;
  summary: string;
  checks: string[];
}

const PCB_STAGES: PcbStage[] = [
  {
    id: 1,
    title: 'Requirements',
    deliverable: 'System Spec & Power Budget',
    summary: 'Define functional goals, MCU/peripherals, voltage rails, mechanical envelope, and environmental constraints.',
    checks: ['Voltage & current budget', 'Pin count & interfaces', 'Board dimensions & mounting'],
  },
  {
    id: 2,
    title: 'Schematic',
    deliverable: 'Schematic Capture & Netlist',
    summary: 'Connect symbols logically, add decoupling capacitors, pull-ups, protection diodes, and run Electrical Rules Check (ERC).',
    checks: ['ERC zero errors', 'Decoupling caps near VDD pins', 'Verified footprints & BOM'],
  },
  {
    id: 3,
    title: 'PCB Layout',
    deliverable: 'Gerber + Drill + Pick-and-Place',
    summary: 'Place components for clean signal/power flow, route traces, pour ground planes, and pass Design Rules Check (DRC).',
    checks: ['Short crystal & high-speed traces', 'Solid ground reference plane', 'DRC clearance & trace width'],
  },
  {
    id: 4,
    title: 'Fabrication',
    deliverable: 'Bare Etched Copper Board',
    summary: 'Fab house manufactures fiberglass FR-4 stackup, etches copper layers, drills plated vias, applies solder mask & silkscreen.',
    checks: ['Layer stackup & impedance', 'Copper thickness (e.g. 1 oz)', 'Electrical bare-board continuity'],
  },
  {
    id: 5,
    title: 'Assembly',
    deliverable: 'Populated PCBA',
    summary: 'Solder paste stenciling, SMD pick-and-place, reflow oven soldering, plus through-hole hand/wave soldering.',
    checks: ['Component polarity & orientation', 'No solder bridges / tombstoning', 'Automated Optical Inspection (AOI)'],
  },
  {
    id: 6,
    title: 'Testing',
    deliverable: 'Validated Hardware Unit',
    summary: 'Smoke test power rails with current-limited supply, flash bring-up firmware, and verify sensors, comms, and thermal limits.',
    checks: ['Check for VDD-GND shorts first', 'Verify regulator voltages', 'Run functional & boundary tests'],
  },
];

const Lab36PcbWorkflow: React.FC = () => {
  const [stageIdx, setStageIdx] = useState<number>(0);
  const stage = PCB_STAGES[stageIdx];

  return (
    <SimPanel
      id="lab-3-6"
      title="Lab 3.6 — PCB Design & Manufacturing Workflow"
      subtitle="Walk through the six conceptual stages from embedded system requirements to a tested printed circuit board."
      badge="Conceptual Workflow"
      onReset={() => setStageIdx(0)}
      footer={
        <span>
          <strong>Conceptual Disclaimer:</strong> Simplified educational overview of a typical PCB lifecycle; production aerospace/automotive boards add formal compliance, EMI/EMC, and reliability qualification stages.
        </span>
      }
    >
      {/* 6-Stage Pipeline Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-5">
        {PCB_STAGES.map((s, idx) => {
          const active = idx === stageIdx;
          const done = idx < stageIdx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStageIdx(idx)}
              className={`p-2.5 rounded-lg border text-left transition cursor-pointer ${
                active
                  ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)]'
                  : done
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="text-[10px] font-mono text-[var(--text-muted)]">Stage {s.id}</div>
              <div className={`text-xs font-bold mt-0.5 ${active ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-primary)]'}`}>
                {s.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Inspection Card */}
      <div className="p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--accent-cyan)]" />
            Stage {stage.id}: {stage.title}
          </h4>
          <span className="px-2.5 py-0.5 text-[11px] font-mono rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-cyan)]">
            Output: {stage.deliverable}
          </span>
        </div>

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{stage.summary}</p>

        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
            Key Engineering Checks
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {stage.checks.map((chk) => (
              <div
                key={chk}
                className="px-3 py-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              >
                • {chk}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={stageIdx === 0}
            onClick={() => setStageIdx((i) => Math.max(0, i - 1))}
            className="px-3 py-1.5 text-xs font-medium rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
          >
            ← Previous Stage
          </button>
          <button
            type="button"
            disabled={stageIdx === PCB_STAGES.length - 1}
            onClick={() => setStageIdx((i) => Math.min(PCB_STAGES.length - 1, i + 1))}
            className="px-3 py-1.5 text-xs font-semibold rounded bg-[var(--accent-cyan)] text-slate-950 disabled:opacity-40 cursor-pointer"
          >
            Next Stage →
          </button>
        </div>
      </div>
    </SimPanel>
  );
};

export const Lecture03Labs: React.FC<Lecture03LabsProps> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-2">
      {show('lab-3-1') && <Lab31HarvardVsVonNeumann />}
      {show('lab-3-2') && <Lab32Pipeline />}
      {show('lab-3-3') && <Lab33Endianness />}
      {show('lab-3-4') && <Lab34DspPlayground />}
      {show('lab-3-5') && <Lab35Components />}
      {show('lab-3-6') && <Lab36PcbWorkflow />}
    </div>
  );
};
