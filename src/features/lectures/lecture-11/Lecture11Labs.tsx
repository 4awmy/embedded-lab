import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Cpu,
  Grid,
  Layers,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import { SimPanel, PlaybackControls, EquationBox } from '../../../components/simulation/SimPanel';
import {
  calculateTimingSlack,
  evaluateLut,
  identifyLutFunction,
  simulateDFlipFlop,
} from '../../../simulation/fpga/fpgaSim';

// ============================================================================
// Lab 11.1: FPGA Fabric Architecture Explorer
// ============================================================================

type FabricBlockType = 'CLB' | 'SWITCH' | 'BRAM' | 'DSP' | 'IO';

interface FabricBlockInfo {
  type: FabricBlockType;
  title: string;
  summary: string;
  details: string;
  color: string;
}

const FABRIC_INFO: Record<FabricBlockType, FabricBlockInfo> = {
  CLB: {
    type: 'CLB',
    title: 'Configurable Logic Block (CLB)',
    summary: 'Core programmable logic tile containing Look-Up Tables (LUTs), Carry Chains, and D Flip-Flops.',
    details: 'Implements arbitrary combinational logic via SRAM-backed LUTs and synchronous state via Flip-Flops.',
    color: '#22d3ee',
  },
  SWITCH: {
    type: 'SWITCH',
    title: 'Programmable Switch Box (Routing)',
    summary: 'SRAM-controlled pass-transistor matrix connecting horizontal and vertical routing tracks.',
    details: 'Routes signals between CLBs, BRAM, DSP slices, and I/O blocks. Routing delay often dominates STA critical paths.',
    color: '#94a3b8',
  },
  BRAM: {
    type: 'BRAM',
    title: 'Block RAM (BRAM)',
    summary: 'Dedicated dual-port synchronous SRAM columns (typically 18 Kb / 36 Kb per tile).',
    details: 'Provides high-bandwidth on-chip storage for FIFOs, frame buffers, and lookup tables without consuming LUTs.',
    color: '#10b981',
  },
  DSP: {
    type: 'DSP',
    title: 'DSP Slice (A × B + C)',
    summary: 'Hardened silicon multiply-accumulate (MAC) arithmetic block.',
    details: 'Executes high-speed fixed/floating-point filters, FFTs, and matrix operations far faster than LUT fabric.',
    color: '#f59e0b',
  },
  IO: {
    type: 'IO',
    title: 'Programmable I/O Block (IOB)',
    summary: 'Perimeter transceivers supporting LVCMOS, LVDS, DDR registers, and selectable pull-ups/impedance.',
    details: 'Interfaces the internal FPGA fabric to external pins, sensors, memory chips, and high-speed buses.',
    color: '#a78bfa',
  },
};

const FpgaFabricLab: React.FC = () => {
  const [selected, setSelected] = useState<{ type: FabricBlockType; x: number; y: number }>({
    type: 'DSP',
    x: 340,
    y: 120,
  });

  const info = FABRIC_INFO[selected.type];

  const blocks: { id: string; type: FabricBlockType; label: string; x: number; y: number; w: number; h: number }[] = [
    // Perimeter I/O
    { id: 'io-l1', type: 'IO', label: 'I/O', x: 16, y: 50, w: 46, h: 52 },
    { id: 'io-l2', type: 'IO', label: 'I/O', x: 16, y: 122, w: 46, h: 52 },
    { id: 'io-r1', type: 'IO', label: 'I/O', x: 538, y: 50, w: 46, h: 52 },
    { id: 'io-r2', type: 'IO', label: 'I/O', x: 538, y: 122, w: 46, h: 52 },
    // Column 1 CLBs
    { id: 'clb-1', type: 'CLB', label: 'CLB', x: 92, y: 42, w: 68, h: 54 },
    { id: 'clb-2', type: 'CLB', label: 'CLB', x: 92, y: 126, w: 68, h: 54 },
    // Switch Boxes
    { id: 'sw-1', type: 'SWITCH', label: 'SW', x: 174, y: 52, w: 34, h: 34 },
    { id: 'sw-2', type: 'SWITCH', label: 'SW', x: 174, y: 136, w: 34, h: 34 },
    // BRAM Column
    { id: 'bram-1', type: 'BRAM', label: 'BRAM', x: 224, y: 42, w: 66, h: 138 },
    // DSP Column
    { id: 'dsp-1', type: 'DSP', label: 'DSP A×B+C', x: 306, y: 42, w: 86, h: 138 },
    // Switch Boxes Right
    { id: 'sw-3', type: 'SWITCH', label: 'SW', x: 406, y: 52, w: 34, h: 34 },
    { id: 'sw-4', type: 'SWITCH', label: 'SW', x: 406, y: 136, w: 34, h: 34 },
    // Column 2 CLBs
    { id: 'clb-3', type: 'CLB', label: 'CLB', x: 454, y: 42, w: 68, h: 54 },
    { id: 'clb-4', type: 'CLB', label: 'CLB', x: 454, y: 126, w: 68, h: 54 },
  ];

  return (
    <SimPanel
      id="lab-11-1"
      title="Lab 11.1 — FPGA Fabric Architecture Explorer"
      subtitle="Click any CLB, Switch Box, BRAM, DSP slice, or I/O Block to inspect its role and trace a signal route."
      badge="Spatial Architecture"
      onReset={() => setSelected({ type: 'DSP', x: 340, y: 120 })}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
          <svg viewBox="0 0 600 220" className="w-full min-w-[480px] h-auto">
            {/* Routing bus grid */}
            <line x1="62" y1="69" x2="538" y2="69" stroke="var(--border-subtle)" strokeWidth="2" />
            <line x1="62" y1="153" x2="538" y2="153" stroke="var(--border-subtle)" strokeWidth="2" />
            <line x1="191" y1="24" x2="191" y2="198" stroke="var(--border-subtle)" strokeWidth="2" />
            <line x1="423" y1="24" x2="423" y2="198" stroke="var(--border-subtle)" strokeWidth="2" />

            {/* Animated signal highlight route from Left I/O -> Selected -> Right I/O */}
            <polyline
              points={`39,76 191,76 191,${selected.y} ${selected.x},${selected.y} 423,${selected.y} 423,148 561,148`}
              fill="none"
              stroke={info.color}
              strokeWidth="3"
              strokeDasharray="7 5"
              opacity="0.85"
            />

            {blocks.map((b) => {
              const c = FABRIC_INFO[b.type].color;
              const isSel = selected.type === b.type && Math.abs(selected.x - (b.x + b.w / 2)) < 45;
              return (
                <g
                  key={b.id}
                  onClick={() =>
                    setSelected({ type: b.type, x: b.x + b.w / 2, y: b.y + b.h / 2 })
                  }
                  className="cursor-pointer"
                >
                  <rect
                    x={b.x}
                    y={b.y}
                    width={b.w}
                    height={b.h}
                    rx={7}
                    fill={`${c}${isSel ? '33' : '1a'}`}
                    stroke={c}
                    strokeWidth={isSel ? 2.5 : 1.3}
                  />
                  <text
                    x={b.x + b.w / 2}
                    y={b.y + b.h / 2 + 4}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize={b.type === 'DSP' ? '10' : '11'}
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    {b.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <div
            className="inline-block px-2 py-0.5 rounded text-[11px] font-mono font-bold mb-2"
            style={{ backgroundColor: `${info.color}25`, color: info.color }}
          >
            {info.type}
          </div>
          <h4 className="text-sm font-bold text-[var(--text-primary)] mb-1.5">{info.title}</h4>
          <p className="text-xs text-[var(--text-secondary)] mb-3">{info.summary}</p>
          <p className="text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)] pt-2.5">
            {info.details}
          </p>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 11.2: 2/3-Input LUT Playground
// ============================================================================

const LutPlaygroundLab: React.FC = () => {
  const [numInputs, setNumInputs] = useState<2 | 3>(2);
  const [inputs, setInputs] = useState<(0 | 1)[]>([0, 1, 0]);
  const [table2, setTable2] = useState<(0 | 1)[]>([0, 1, 1, 0]); // XOR
  const [table3, setTable3] = useState<(0 | 1)[]>([0, 0, 0, 1, 0, 1, 1, 1]); // MAJORITY3

  const activeInputs = numInputs === 2 ? inputs.slice(0, 2) : inputs;
  const activeTable = numInputs === 2 ? table2 : table3;

  const evalRes = useMemo(
    () => evaluateLut(activeInputs, activeTable),
    [activeInputs, activeTable],
  );
  const fnName = useMemo(() => identifyLutFunction(activeTable), [activeTable]);

  const toggleBit = (idx: number) => {
    if (numInputs === 2) {
      setTable2((prev) => prev.map((b, i) => (i === idx ? (b ? 0 : 1) : b)));
    } else {
      setTable3((prev) => prev.map((b, i) => (i === idx ? (b ? 0 : 1) : b)));
    }
  };

  const toggleInput = (idx: number) => {
    setInputs((prev) => prev.map((b, i) => (i === idx ? (b ? 0 : 1) : b)));
  };

  const inputLabels = numInputs === 2 ? ['A', 'B'] : ['A', 'B', 'C'];

  return (
    <SimPanel
      id="lab-11-2"
      title="Lab 11.2 — 2/3-Input LUT Playground"
      subtitle="Program individual SRAM truth-table bits and toggle input switches to see how an FPGA LUT implements any Boolean gate."
      badge={`${numInputs}-Input LUT (${activeTable.length} SRAM bits)`}
      onReset={() => {
        setInputs([0, 1, 0]);
        setTable2([0, 1, 1, 0]);
        setTable3([0, 0, 0, 1, 0, 1, 1, 1]);
      }}
      actions={
        <div className="flex rounded border border-[var(--border-subtle)] overflow-hidden text-xs">
          {([2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNumInputs(n)}
              className={`px-2.5 py-1 cursor-pointer ${
                numInputs === n
                  ? 'bg-[var(--accent-cyan)] text-slate-950 font-semibold'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {n}-Input
            </button>
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Input Switches + Presets */}
        <div className="md:col-span-4 space-y-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <div className="text-xs font-bold uppercase text-[var(--text-muted)] mb-2">
              Input Select Lines (MUX)
            </div>
            <div className="flex gap-2">
              {inputLabels.map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => toggleInput(idx)}
                  className={`flex-1 py-2.5 rounded border font-mono text-sm font-bold transition cursor-pointer ${
                    activeInputs[idx]
                      ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {lbl} = {activeInputs[idx]}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <div className="text-xs font-bold uppercase text-[var(--text-muted)] mb-2">
              Gate Presets
            </div>
            <div className="flex flex-wrap gap-1.5">
              {numInputs === 2 ? (
                <>
                  {[
                    { name: 'AND', bits: [0, 0, 0, 1] as (0 | 1)[] },
                    { name: 'OR', bits: [0, 1, 1, 1] as (0 | 1)[] },
                    { name: 'XOR', bits: [0, 1, 1, 0] as (0 | 1)[] },
                    { name: 'NAND', bits: [1, 1, 1, 0] as (0 | 1)[] },
                  ].map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => setTable2(p.bits)}
                      className="px-2 py-1 text-xs font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
                    >
                      {p.name}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  {[
                    { name: 'MAJORITY3', bits: [0, 0, 0, 1, 0, 1, 1, 1] as (0 | 1)[] },
                    { name: 'XOR3', bits: [0, 1, 1, 0, 1, 0, 0, 1] as (0 | 1)[] },
                    { name: 'MUX_2TO1', bits: [0, 0, 1, 1, 0, 1, 0, 1] as (0 | 1)[] },
                  ].map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => setTable3(p.bits)}
                      className="px-2 py-1 text-xs font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
                    >
                      {p.name}
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-center">
            <div className="text-[11px] font-mono text-[var(--text-muted)]">Identified Gate</div>
            <div className="text-base font-mono font-bold text-[var(--accent-cyan)]">{fnName}</div>
            <div className="mt-2 text-[11px] font-mono text-[var(--text-muted)]">LUT Output Y</div>
            <div
              className={`text-2xl font-mono font-bold ${
                evalRes.output ? 'text-emerald-400' : 'text-[var(--text-secondary)]'
              }`}
            >
              {evalRes.output}
            </div>
          </div>
        </div>

        {/* Editable SRAM Truth Table */}
        <div className="md:col-span-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="text-xs font-bold uppercase text-[var(--text-muted)] mb-2">
            SRAM Configuration Table (Click output bit to toggle)
          </div>
          <table className="w-full text-xs font-mono border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="py-1.5 text-left">Addr</th>
                {inputLabels.map((l) => (
                  <th key={l} className="py-1.5 text-center">{l}</th>
                ))}
                <th className="py-1.5 text-right">SRAM Bit (Y)</th>
              </tr>
            </thead>
            <tbody>
              {activeTable.map((bit, rowIdx) => {
                const isSelected = rowIdx === evalRes.index;
                const rowBits = rowIdx.toString(2).padStart(numInputs, '0').split('');
                return (
                  <tr
                    key={rowIdx}
                    className={`border-b border-[var(--border-subtle)]/50 ${
                      isSelected ? 'bg-[var(--accent-cyan-soft)]' : ''
                    }`}
                  >
                    <td className="py-1.5 text-[var(--text-muted)]">
                      [{rowIdx}] {isSelected && <span className="text-[var(--accent-cyan)]">◀</span>}
                    </td>
                    {rowBits.map((b, i) => (
                      <td key={i} className="py-1.5 text-center text-[var(--text-primary)]">
                        {b}
                      </td>
                    ))}
                    <td className="py-1.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleBit(rowIdx)}
                        className={`px-3 py-0.5 rounded font-bold border transition cursor-pointer ${
                          bit
                            ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-400'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {bit}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 11.3: D Flip-Flop Simulator
// ============================================================================

const DFlipFlopLab: React.FC = () => {
  const [dInput, setDInput] = useState<0 | 1>(1);
  const [rstInput, setRstInput] = useState<0 | 1>(0);
  const [dHistory, setDHistory] = useState<(0 | 1)[]>([0, 1, 1, 0, 1]);
  const [rstHistory, setRstHistory] = useState<(0 | 1)[]>([0, 0, 0, 1, 0]);

  const sim = useMemo(
    () => simulateDFlipFlop(dHistory.length, dHistory, rstHistory),
    [dHistory, rstHistory],
  );

  const pulseClock = () => {
    setDHistory((prev) => [...prev, dInput].slice(-10));
    setRstHistory((prev) => [...prev, rstInput].slice(-10));
  };

  const reset = () => {
    setDInput(1);
    setRstInput(0);
    setDHistory([0, 1, 1, 0, 1]);
    setRstHistory([0, 0, 0, 1, 0]);
  };

  const stepW = 54;
  const svgW = Math.max(360, 70 + sim.steps.length * stepW);

  const buildWavePath = (vals: number[], yHigh: number, yLow: number) => {
    if (vals.length === 0) return '';
    let d = `M 60 ${vals[0] ? yHigh : yLow}`;
    vals.forEach((v, idx) => {
      const xStart = 60 + idx * stepW;
      const xEnd = xStart + stepW;
      const y = v ? yHigh : yLow;
      if (idx > 0) d += ` L ${xStart} ${y}`;
      d += ` L ${xEnd} ${y}`;
    });
    return d;
  };

  return (
    <SimPanel
      id="lab-11-3"
      title="Lab 11.3 — D Flip-Flop Timing Simulator"
      subtitle="Toggle D and active-high synchronous Reset, then pulse Rising Clock Edges (↑) to inspect Q."
      badge="Sequential Logic"
      onReset={reset}
      footer={
        <span>
          Clock Edges Sampled: <strong>{sim.clockEdges}</strong> | Current Output{' '}
          <code>Q = {sim.finalQ}</code>. Q only updates on rising edges of <code>CLK</code>.
        </span>
      }
    >
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <button
          type="button"
          onClick={() => setDInput((v) => (v ? 0 : 1))}
          className={`px-3 py-1.5 rounded border font-mono text-xs font-bold cursor-pointer ${
            dInput
              ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
          }`}
        >
          D Input = {dInput}
        </button>
        <button
          type="button"
          onClick={() => setRstInput((v) => (v ? 0 : 1))}
          className={`px-3 py-1.5 rounded border font-mono text-xs font-bold cursor-pointer ${
            rstInput
              ? 'border-red-500/50 bg-red-500/20 text-red-400'
              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
          }`}
        >
          Sync RST = {rstInput}
        </button>
        <button
          type="button"
          onClick={pulseClock}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-emerald-500 text-slate-950 font-mono text-xs font-bold hover:opacity-90 transition cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5" />
          Pulse Rising Edge (CLK ↑)
        </button>
      </div>

      {/* Live Timing Waveform SVG */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
        <svg viewBox={`0 0 ${svgW} 185`} className="w-full min-w-[440px] h-auto">
          {/* Signal Labels */}
          <text x="12" y="34" fill="#94a3b8" fontSize="11" fontFamily="monospace" fontWeight="700">CLK</text>
          <text x="12" y="76" fill="#ef4444" fontSize="11" fontFamily="monospace" fontWeight="700">RST</text>
          <text x="12" y="118" fill="#22d3ee" fontSize="11" fontFamily="monospace" fontWeight="700">D</text>
          <text x="12" y="160" fill="#10b981" fontSize="11" fontFamily="monospace" fontWeight="700">Q</text>

          {/* Clock pulses & rising edge guidelines */}
          {sim.steps.map((s, idx) => {
            const x = 60 + idx * stepW;
            const mid = x + stepW / 2;
            return (
              <g key={s.edge}>
                <line
                  x1={x}
                  y1={14}
                  x2={x}
                  y2={174}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 3"
                />
                <path
                  d={`M ${x} 40 L ${x} 20 L ${mid} 20 L ${mid} 40 L ${x + stepW} 40`}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
                <text x={x - 3} y="15" fill="#22d3ee" fontSize="10" fontFamily="monospace">
                  ↑
                </text>
              </g>
            );
          })}

          {/* RST waveform */}
          <path
            d={buildWavePath(sim.steps.map((s) => s.reset), 62, 82)}
            fill="none"
            stroke="#ef4444"
            strokeWidth="2.2"
          />
          {/* D waveform */}
          <path
            d={buildWavePath(sim.steps.map((s) => s.d), 104, 124)}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2.2"
          />
          {/* Q waveform */}
          <path
            d={buildWavePath(sim.qSequence, 146, 166)}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
          />
        </svg>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 11.4: Conceptual Programmable Routing Grid
// ============================================================================

const RoutingGridLab: React.FC = () => {
  const SIZE = 4;
  const srcKey = '0,0';
  const dstKey = '3,3';

  const [activeNodes, setActiveNodes] = useState<string[]>([
    '0,0',
    '0,1',
    '1,1',
    '1,2',
    '2,2',
    '2,3',
    '3,3',
  ]);

  const toggleNode = (key: string) => {
    if (key === srcKey || key === dstKey) return;
    setActiveNodes((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  // BFS connectivity check from srcKey to dstKey
  const { connected, hopCount } = useMemo(() => {
    const set = new Set(activeNodes);
    const visited = new Set<string>([srcKey]);
    const queue: { k: string; dist: number }[] = [{ k: srcKey, dist: 0 }];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur.k === dstKey) return { connected: true, hopCount: cur.dist };
      const [r, c] = cur.k.split(',').map(Number);
      for (const [dr, dc] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const nk = `${r + dr},${c + dc}`;
        if (set.has(nk) && !visited.has(nk)) {
          visited.add(nk);
          queue.push({ k: nk, dist: cur.dist + 1 });
        }
      }
    }
    return { connected: false, hopCount: 0 };
  }, [activeNodes]);

  return (
    <SimPanel
      id="lab-11-4"
      title="Lab 11.4 — Conceptual Programmable Routing Grid"
      subtitle="Click switch-matrix nodes to route a signal from Source CLB (0,0) to Target CLB (3,3). (Conceptual Educational Model)"
      badge="Conceptual Educational Model"
      onReset={() => setActiveNodes([srcKey, dstKey])}
      actions={
        <button
          type="button"
          onClick={() => setActiveNodes(['0,0', '0,1', '0,2', '0,3', '1,3', '2,3', '3,3'])}
          className="px-2.5 py-1 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
        >
          Auto-Route
        </button>
      }
      footer={
        <span>
          Status:{' '}
          <strong className={connected ? 'text-emerald-400' : 'text-amber-400'}>
            {connected ? `ROUTED (${hopCount} switch hops)` : 'DISCONNECTED — click adjacent tiles to complete path'}
          </strong>
        </span>
      }
    >
      <div className="grid grid-cols-4 gap-2 max-w-md mx-auto">
        {Array.from({ length: SIZE * SIZE }).map((_, idx) => {
          const r = Math.floor(idx / SIZE);
          const c = idx % SIZE;
          const key = `${r},${c}`;
          const isSrc = key === srcKey;
          const isDst = key === dstKey;
          const isOn = activeNodes.includes(key);

          return (
            <button
              key={key}
              type="button"
              onClick={() => toggleNode(key)}
              className={`h-16 rounded-lg border font-mono text-xs font-bold transition flex flex-col items-center justify-center cursor-pointer ${
                isSrc
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                  : isDst
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                    : isOn
                      ? connected
                        ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                        : 'border-sky-500/50 bg-sky-500/15 text-sky-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span>{isSrc ? 'SRC CLB' : isDst ? 'DST CLB' : `SW (${r},${c})`}</span>
              <span className="text-[10px] opacity-80">{isOn ? 'ON' : 'OFF'}</span>
            </button>
          );
        })}
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 11.5: VHDL / Verilog HDL Visualizer (6 Presets)
// ============================================================================

interface HdlPreset {
  id: string;
  name: string;
  vhdl: string;
  verilog: string;
  hardwareSummary: string;
  evalOutput: (a: number, b: number, c: number, clkCount: number) => string;
}

const HDL_PRESETS: HdlPreset[] = [
  {
    id: 'gate',
    name: '1. Logic Gate (XOR)',
    vhdl: `Y <= A xor B;`,
    verilog: `assign Y = A ^ B;`,
    hardwareSummary: 'Inferred Hardware: Single 2-input LUT configured as XOR gate.',
    evalOutput: (a, b) => `Y = ${a ^ b}`,
  },
  {
    id: 'mux',
    name: '2. 2:1 MUX',
    vhdl: `Y <= B when SEL = '1' else A;`,
    verilog: `assign Y = SEL ? B : A;`,
    hardwareSummary: 'Inferred Hardware: 3-input LUT (inputs: SEL, A, B) implementing 2:1 multiplexer.',
    evalOutput: (a, b, sel) => `Y = ${sel ? b : a} (selected ${sel ? 'B' : 'A'})`,
  },
  {
    id: 'half-adder',
    name: '3. Half Adder',
    vhdl: `SUM   <= A xor B;\nCARRY <= A and B;`,
    verilog: `assign SUM   = A ^ B;\nassign CARRY = A & B;`,
    hardwareSummary: 'Inferred Hardware: 2 LUTs in parallel (XOR for SUM, AND for CARRY).',
    evalOutput: (a, b) => `SUM = ${a ^ b}, CARRY = ${a & b}`,
  },
  {
    id: 'full-adder',
    name: '4. Full Adder',
    vhdl: `SUM  <= A xor B xor Cin;\nCout <= (A and B) or (Cin and (A xor B));`,
    verilog: `assign {Cout, SUM} = A + B + Cin;`,
    hardwareSummary: 'Inferred Hardware: CLB LUT + dedicated fast Carry Chain.',
    evalOutput: (a, b, cin) => {
      const total = a + b + cin;
      return `SUM = ${total & 1}, Cout = ${(total >> 1) & 1}`;
    },
  },
  {
    id: 'dff',
    name: '5. D Flip-Flop',
    vhdl: `process(CLK) begin\n  if rising_edge(CLK) then\n    Q <= D;\n  end if;\nend process;`,
    verilog: `always @(posedge CLK) begin\n  Q <= D;\nend`,
    hardwareSummary: 'Inferred Hardware: Rising-edge D Flip-Flop inside CLB register slice.',
    evalOutput: (a, _b, _c, clk) => `Latched on edge #${clk}: Q = ${a}`,
  },
  {
    id: 'blink27',
    name: "6. Instructor's 27-bit VHDL LED Blink",
    vhdl: `process(CLK_50MHz) begin\n  if rising_edge(CLK_50MHz) then\n    counter <= counter + 1; -- unsigned(26 downto 0)\n  end if;\nend process;\nLED <= counter(26); -- MSB toggles ~0.37 Hz`,
    verilog: `reg [26:0] counter = 0;\nalways @(posedge CLK_50MHz) counter <= counter + 1;\nassign LED = counter[26];`,
    hardwareSummary: 'Inferred Hardware: 27-bit synchronous binary counter (27 Flip-Flops + Carry Chain); bit 26 drives LED.',
    evalOutput: (_a, _b, _c, clk) => {
      const msb = (clk >> 2) & 1;
      return `Simulated Counter Step #${clk} -> LED (MSB) = ${msb ? 'ON' : 'OFF'}`;
    },
  },
];

const HdlVisualizerLab: React.FC = () => {
  const [presetIdx, setPresetIdx] = useState(5);
  const [lang, setLang] = useState<'vhdl' | 'verilog'>('vhdl');
  const [inA, setInA] = useState(1);
  const [inB, setInB] = useState(0);
  const [inC, setInC] = useState(0);
  const [clkSteps, setClkSteps] = useState(0);

  const preset = HDL_PRESETS[presetIdx];
  const outputText = preset.evalOutput(inA, inB, inC, clkSteps);

  return (
    <SimPanel
      id="lab-11-5"
      title="Lab 11.5 — VHDL / Verilog HDL Visualizer"
      subtitle="Explore 6 hardware description presets — HDL describes concurrent circuits, not sequential software instructions."
      badge={lang.toUpperCase()}
      onReset={() => {
        setInA(1);
        setInB(0);
        setInC(0);
        setClkSteps(0);
      }}
      actions={
        <div className="flex rounded border border-[var(--border-subtle)] overflow-hidden text-xs">
          {(['vhdl', 'verilog'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`px-2.5 py-1 uppercase cursor-pointer ${
                lang === l
                  ? 'bg-[var(--accent-cyan)] text-slate-950 font-semibold'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      }
    >
      <div className="flex flex-wrap gap-1.5 mb-4">
        {HDL_PRESETS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPresetIdx(idx)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded border transition cursor-pointer ${
              idx === presetIdx
                ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3.5 overflow-x-auto">
          <div className="text-[10px] font-mono uppercase text-cyan-400 mb-2">
            {lang.toUpperCase()} Source — {preset.name}
          </div>
          <pre className="text-xs font-mono text-slate-100 leading-relaxed whitespace-pre">
            {lang === 'vhdl' ? preset.vhdl : preset.verilog}
          </pre>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 flex flex-col justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[var(--text-primary)] mb-1">
              Inferred Hardware Circuit
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{preset.hardwareSummary}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setInA((v) => (v ? 0 : 1))}
              className="px-2.5 py-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-xs text-[var(--text-primary)] cursor-pointer"
            >
              A / D = {inA}
            </button>
            <button
              type="button"
              onClick={() => setInB((v) => (v ? 0 : 1))}
              className="px-2.5 py-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-xs text-[var(--text-primary)] cursor-pointer"
            >
              B = {inB}
            </button>
            <button
              type="button"
              onClick={() => setInC((v) => (v ? 0 : 1))}
              className="px-2.5 py-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-xs text-[var(--text-primary)] cursor-pointer"
            >
              SEL / Cin = {inC}
            </button>
            <button
              type="button"
              onClick={() => setClkSteps((c) => c + 1)}
              className="px-2.5 py-1.5 rounded bg-emerald-500 text-slate-950 font-mono text-xs font-bold cursor-pointer"
            >
              CLK ↑ ({clkSteps})
            </button>
          </div>

          <div className="rounded border border-[var(--accent-cyan)]/40 bg-[var(--bg-canvas)] p-2.5 font-mono text-xs font-bold text-[var(--accent-cyan)]">
            Output: {outputText}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 11.6: FPGA Design Flow & STA Slack Calculator
// ============================================================================

const DESIGN_STAGES = [
  { id: 1, title: '1. Spec', desc: 'Define functional requirements, pinout, clock frequency, and resource budget.' },
  { id: 2, title: '2. HDL', desc: 'Author RTL hardware description in VHDL or Verilog.' },
  { id: 3, title: '3. Sim', desc: 'Verify logic behavior with testbenches before touching hardware.' },
  { id: 4, title: '4. Synthesis', desc: 'Translate RTL into a technology-mapped netlist of LUTs, FFs, BRAM, and DSPs.' },
  { id: 5, title: '5. Place & Route', desc: 'Assign netlist elements to physical fabric tiles and wire switch boxes.' },
  { id: 6, title: '6. STA', desc: 'Verify every register-to-register path meets setup & hold timing constraints.' },
  { id: 7, title: '7. Bitstream', desc: 'Generate binary configuration file encoding all SRAM LUT & routing bits.' },
  { id: 8, title: '8. Configure', desc: 'Load bitstream via JTAG or SPI flash to instantiate the hardware circuit.' },
];

const DesignFlowStaLab: React.FC = () => {
  const [stageIdx, setStageIdx] = useState(5); // STA selected by default
  const [clockPeriodNs, setClockPeriodNs] = useState(10);
  const [pathDelayNs, setPathDelayNs] = useState(7.5);
  const [setupTimeNs, setSetupTimeNs] = useState(0.5);

  const sta = useMemo(
    () => calculateTimingSlack(clockPeriodNs, pathDelayNs, setupTimeNs),
    [clockPeriodNs, pathDelayNs, setupTimeNs],
  );

  const totalPathPct = Math.min(100, ((pathDelayNs + setupTimeNs) / Math.max(clockPeriodNs, pathDelayNs + setupTimeNs)) * 100);
  const clkPct = Math.min(100, (clockPeriodNs / Math.max(clockPeriodNs, pathDelayNs + setupTimeNs)) * 100);

  return (
    <SimPanel
      id="lab-11-6"
      title="Lab 11.6 — FPGA Design Flow & STA Slack Calculator"
      subtitle="Step through the 8-stage FPGA toolchain and calculate Static Timing Analysis (STA) setup slack."
      badge={sta.met ? 'TIMING PASS' : 'TIMING VIOLATION'}
      onReset={() => {
        setStageIdx(5);
        setClockPeriodNs(10);
        setPathDelayNs(7.5);
        setSetupTimeNs(0.5);
      }}
    >
      {/* 8-Stage Pipeline */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5 mb-3">
        {DESIGN_STAGES.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setStageIdx(idx)}
            className={`px-2 py-2 rounded border text-xs font-semibold text-center transition cursor-pointer ${
              idx === stageIdx
                ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
            }`}
          >
            {st.title}
          </button>
        ))}
      </div>
      <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)] mb-5">
        <strong className="text-[var(--text-primary)]">{DESIGN_STAGES[stageIdx].title}:</strong>{' '}
        {DESIGN_STAGES[stageIdx].desc}
      </div>

      {/* Live STA Slack Calculator */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-1">
            <span>Clock Period (T_clk)</span>
            <span className="font-mono text-[var(--accent-cyan)]">{clockPeriodNs.toFixed(1)} ns</span>
          </div>
          <input
            type="range"
            min={2}
            max={25}
            step={0.5}
            value={clockPeriodNs}
            onChange={(e) => setClockPeriodNs(Number(e.target.value))}
            className="w-full"
          />
        </label>
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-1">
            <span>Critical Path Delay</span>
            <span className="font-mono text-amber-400">{pathDelayNs.toFixed(1)} ns</span>
          </div>
          <input
            type="range"
            min={1}
            max={24}
            step={0.5}
            value={pathDelayNs}
            onChange={(e) => setPathDelayNs(Number(e.target.value))}
            className="w-full"
          />
        </label>
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-1">
            <span>FF Setup Time (T_setup)</span>
            <span className="font-mono text-[var(--text-primary)]">{setupTimeNs.toFixed(1)} ns</span>
          </div>
          <input
            type="range"
            min={0}
            max={2}
            step={0.1}
            value={setupTimeNs}
            onChange={(e) => setSetupTimeNs(Number(e.target.value))}
            className="w-full"
          />
        </label>
      </div>

      <EquationBox label="Setup Slack Formula">
        Slack = T_clk − (T_path + T_setup) = {clockPeriodNs.toFixed(1)} − ({pathDelayNs.toFixed(1)} +{' '}
        {setupTimeNs.toFixed(1)}) ={' '}
        <strong className={sta.met ? 'text-emerald-400' : 'text-red-400'}>
          {sta.slackNs >= 0 ? '+' : ''}
          {sta.slackNs.toFixed(2)} ns ({sta.status})
        </strong>
      </EquationBox>

      {/* Timing Bar Comparison */}
      <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
        <div>
          <div className="flex justify-between text-[11px] font-mono text-[var(--text-muted)] mb-1">
            <span>Clock Period Budget ({sta.targetFrequencyMHz.toFixed(1)} MHz)</span>
            <span>{clockPeriodNs.toFixed(1)} ns</span>
          </div>
          <div className="h-4 rounded bg-[var(--bg-elevated)] overflow-hidden">
            <div className="h-full bg-cyan-500/70" style={{ width: `${clkPct}%` }} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-[11px] font-mono text-[var(--text-muted)] mb-1">
            <span>Path + Setup Delay (Max Fmax: {sta.maxFrequencyMHz.toFixed(1)} MHz)</span>
            <span>{(pathDelayNs + setupTimeNs).toFixed(1)} ns</span>
          </div>
          <div className="h-4 rounded bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className={`h-full ${sta.met ? 'bg-emerald-500' : 'bg-red-500'}`}
              style={{ width: `${totalPathPct}%` }}
            />
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 11.7: CPU vs GPU vs FPGA vs ASIC Comparison
// ============================================================================

const ArchitectureComparisonLab: React.FC = () => {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % 8), 650);
    return () => window.clearInterval(t);
  }, [isPlaying]);

  return (
    <SimPanel
      id="lab-11-7"
      title="Lab 11.7 — CPU vs GPU vs FPGA vs ASIC Comparison"
      subtitle="Compare execution concurrency models (Sequential vs SIMD vs Spatial Pipeline vs Fixed Silicon) and engineering trade-offs."
      badge="Compute Paradigms"
      onReset={() => {
        setIsPlaying(false);
        setStep(0);
      }}
    >
      <div className="mb-4">
        <PlaybackControls
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStepForward={() => setStep((s) => (s + 1) % 8)}
          onReset={() => {
            setIsPlaying(false);
            setStep(0);
          }}
          stepLabel={`Cycle ${step + 1} / 8`}
        />
      </div>

      {/* Visual Concurrency Animation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {/* CPU */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="text-xs font-bold text-[var(--accent-cyan)] mb-1">CPU (Sequential)</div>
          <div className="text-[11px] text-[var(--text-muted)] mb-2">1 instruction stream</div>
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`h-7 rounded font-mono text-[10px] flex items-center justify-center ${
                  i === step
                    ? 'bg-cyan-400 text-slate-950 font-bold'
                    : i < step
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                }`}
              >
                D{i}
              </div>
            ))}
          </div>
        </div>

        {/* GPU */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="text-xs font-bold text-emerald-400 mb-1">GPU (SIMD Warps)</div>
          <div className="text-[11px] text-[var(--text-muted)] mb-2">4-wide lockstep batch</div>
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: 8 }).map((_, i) => {
              const activeBatch = step % 2 === 0 ? i < 4 : i >= 4;
              return (
                <div
                  key={i}
                  className={`h-7 rounded font-mono text-[10px] flex items-center justify-center ${
                    activeBatch
                      ? 'bg-emerald-400 text-slate-950 font-bold'
                      : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  D{i}
                </div>
              );
            })}
          </div>
        </div>

        {/* FPGA */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="text-xs font-bold text-amber-400 mb-1">FPGA (Spatial Pipeline)</div>
          <div className="text-[11px] text-[var(--text-muted)] mb-2">All stages run concurrently</div>
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-7 rounded font-mono text-[10px] flex items-center justify-center bg-amber-400 text-slate-950 font-bold"
              >
                S{(i + step) % 8}
              </div>
            ))}
          </div>
        </div>

        {/* ASIC */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <div className="text-xs font-bold text-purple-400 mb-1">ASIC (Fixed Silicon)</div>
          <div className="text-[11px] text-[var(--text-muted)] mb-2">Hardwired optimal datapath</div>
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-7 rounded font-mono text-[10px] flex items-center justify-center bg-purple-400 text-slate-950 font-bold"
              >
                HW{i}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Qualitative Trade-off Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)] text-left">
              <th className="py-2 pr-3">Dimension</th>
              <th className="py-2 px-3">CPU</th>
              <th className="py-2 px-3">GPU</th>
              <th className="py-2 px-3">FPGA</th>
              <th className="py-2 pl-3">ASIC</th>
            </tr>
          </thead>
          <tbody className="text-[var(--text-secondary)]">
            {[
              ['Reconfigurability', 'Software (instant)', 'Software (kernels)', 'Hardware (bitstream)', 'None (fixed mask)'],
              ['Parallelism Model', 'Control / few cores', 'Massive SIMD / SIMT', 'Spatial custom pipeline', 'Custom hardwired'],
              ['Latency Determinism', 'Moderate (caches/OS)', 'Batch-oriented', 'Ultra-low & deterministic', 'Lowest & deterministic'],
              ['Power Efficiency', 'Moderate', 'High throughput / W', 'High for custom DSP/IO', 'Highest possible'],
              ['NRE & Time-to-Market', 'Lowest / Fast', 'Low / Fast', 'Moderate / Medium', 'Very High / Slow'],
            ].map((row) => (
              <tr key={row[0]} className="border-b border-[var(--border-subtle)]/60">
                <td className="py-2 pr-3 font-semibold text-[var(--text-primary)]">{row[0]}</td>
                <td className="py-2 px-3">{row[1]}</td>
                <td className="py-2 px-3">{row[2]}</td>
                <td className="py-2 px-3">{row[3]}</td>
                <td className="py-2 pl-3">{row[4]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Exported Container
// ============================================================================

export const Lecture11Labs: React.FC<{ onlyLab?: string }> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-6">
      {show('lab-11-1') && <FpgaFabricLab />}
      {show('lab-11-2') && <LutPlaygroundLab />}
      {show('lab-11-3') && <DFlipFlopLab />}
      {show('lab-11-4') && <RoutingGridLab />}
      {show('lab-11-5') && <HdlVisualizerLab />}
      {show('lab-11-6') && <DesignFlowStaLab />}
      {show('lab-11-7') && <ArchitectureComparisonLab />}
    </div>
  );
};
