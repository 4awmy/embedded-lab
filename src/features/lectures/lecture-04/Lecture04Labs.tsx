import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  GitBranch,
  Plus,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import type { Bit } from '../../../simulation/core/types';
import {
  ALL_GATES,
  evaluateBooleanExpr,
  evaluateCircuit,
  evaluateGate,
  generateExprTruthTable,
  generateGateTruthTable,
  simplifyKMap,
  type CircuitEdge,
  type CircuitNode,
  type GateType,
} from '../../../simulation/logic/logicSim';
import { EquationBox, SimPanel } from '../../../components/simulation/SimPanel';

const GATE_META: Record<
  GateType,
  { equation: string; summary: string; isUnary?: boolean }
> = {
  AND: { equation: 'Y = A · B', summary: 'Output is 1 only when all inputs are 1.' },
  OR: { equation: 'Y = A + B', summary: 'Output is 1 when at least one input is 1.' },
  NOT: { equation: "Y = A'", summary: 'Inverts the single input bit (0 → 1, 1 → 0).', isUnary: true },
  NAND: { equation: "Y = (A · B)'", summary: 'Universal gate: inverted AND (0 only when all inputs are 1).' },
  NOR: { equation: "Y = (A + B)'", summary: 'Universal gate: inverted OR (1 only when all inputs are 0).' },
  XOR: { equation: 'Y = A ⊕ B', summary: 'Output is 1 when inputs differ (odd parity).' },
  XNOR: { equation: "Y = (A ⊕ B)'", summary: 'Equivalence gate: output is 1 when inputs are equal.' },
};

const GateSvg: React.FC<{ gate: GateType; a: Bit; b: Bit; y: Bit }> = ({ gate, a, b, y }) => {
  const isUnary = gate === 'NOT';
  const wireColor = (v: Bit) => (v === 1 ? 'var(--accent-green)' : 'var(--border-strong)');
  const textColor = (v: Bit) => (v === 1 ? 'var(--accent-green)' : 'var(--text-muted)');

  return (
    <svg
      viewBox="0 0 320 140"
      className="w-full max-w-md mx-auto select-none"
      role="img"
      aria-label={`${gate} logic gate diagram`}
    >
      {/* Input A wire */}
      <line
        x1="28"
        y1={isUnary ? 70 : 48}
        x2="112"
        y2={isUnary ? 70 : 48}
        stroke={wireColor(a)}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="28" cy={isUnary ? 70 : 48} r="5" fill={wireColor(a)} />
      <text
        x="14"
        y={isUnary ? 54 : 34}
        fill={textColor(a)}
        fontSize="12"
        fontWeight="700"
        fontFamily="monospace"
      >
        A = {a}
      </text>

      {/* Input B wire */}
      {!isUnary && (
        <>
          <line
            x1="28"
            y1="92"
            x2="112"
            y2="92"
            stroke={wireColor(b)}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="28" cy="92" r="5" fill={wireColor(b)} />
          <text
            x="14"
            y="114"
            fill={textColor(b)}
            fontSize="12"
            fontWeight="700"
            fontFamily="monospace"
          >
            B = {b}
          </text>
        </>
      )}

      {/* Output Y wire */}
      <line
        x1={gate === 'NAND' || gate === 'NOR' || gate === 'XNOR' || gate === 'NOT' ? 216 : 204}
        y1="70"
        x2="288"
        y2="70"
        stroke={wireColor(y)}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="288" cy="70" r="6" fill={wireColor(y)} />
      <text
        x="246"
        y="52"
        fill={textColor(y)}
        fontSize="12"
        fontWeight="700"
        fontFamily="monospace"
      >
        Y = {y}
      </text>

      {/* Gate Body */}
      {gate === 'AND' || gate === 'NAND' ? (
        <path
          d="M 110 30 L 158 30 A 40 40 0 0 1 158 110 L 110 110 Z"
          fill="var(--bg-elevated)"
          stroke="var(--accent-cyan)"
          strokeWidth="2.5"
        />
      ) : null}

      {gate === 'OR' || gate === 'NOR' ? (
        <path
          d="M 106 30 Q 124 70 106 110 L 146 110 Q 186 108 204 70 Q 186 32 146 30 Z"
          fill="var(--bg-elevated)"
          stroke="var(--accent-cyan)"
          strokeWidth="2.5"
        />
      ) : null}

      {gate === 'XOR' || gate === 'XNOR' ? (
        <>
          <path
            d="M 98 30 Q 116 70 98 110"
            fill="none"
            stroke="var(--accent-cyan)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M 110 30 Q 128 70 110 110 L 148 110 Q 186 108 204 70 Q 186 32 148 30 Z"
            fill="var(--bg-elevated)"
            stroke="var(--accent-cyan)"
            strokeWidth="2.5"
          />
        </>
      ) : null}

      {gate === 'NOT' ? (
        <path
          d="M 112 34 L 198 70 L 112 106 Z"
          fill="var(--bg-elevated)"
          stroke="var(--accent-cyan)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      ) : null}

      {/* Inversion bubble */}
      {gate === 'NOT' || gate === 'NAND' || gate === 'NOR' || gate === 'XNOR' ? (
        <circle
          cx={gate === 'NOT' ? 206 : gate === 'NAND' ? 206 : 210}
          cy="70"
          r="7"
          fill="var(--bg-surface)"
          stroke="var(--accent-cyan)"
          strokeWidth="2.5"
        />
      ) : null}

      {/* Gate label */}
      <text
        x={gate === 'NOT' ? 142 : 154}
        y="74"
        textAnchor="middle"
        fill="var(--text-primary)"
        fontSize="13"
        fontWeight="700"
        fontFamily="monospace"
      >
        {gate}
      </text>
    </svg>
  );
};

// --- Lab 4.1: Logic Gates ---
const Lab41LogicGates: React.FC = () => {
  const [gate, setGate] = useState<GateType>('AND');
  const [inputA, setInputA] = useState<Bit>(1);
  const [inputB, setInputB] = useState<Bit>(0);

  const isUnary = gate === 'NOT';
  const output = evaluateGate(gate, isUnary ? [inputA] : [inputA, inputB]);
  const truthTable = useMemo(() => generateGateTruthTable(gate), [gate]);
  const meta = GATE_META[gate];

  return (
    <SimPanel
      id="lab-4-1"
      title="Lab 4.1 — Logic Gates Explorer"
      subtitle="Toggle inputs A and B across all 7 fundamental digital logic gates and observe live truth-table evaluation."
      badge="Lecture 4 · Gates"
      onReset={() => {
        setGate('AND');
        setInputA(1);
        setInputB(0);
      }}
    >
      <div className="flex flex-wrap gap-2 mb-4">
        {ALL_GATES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGate(g)}
            className={`px-3 py-1.5 rounded text-xs font-mono font-semibold border transition cursor-pointer ${
              gate === g
                ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)]'
                : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-5 items-start">
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 pcb-grid">
            <GateSvg gate={gate} a={inputA} b={inputB} y={output} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setInputA((v) => (v === 1 ? 0 : 1))}
              className={`px-4 py-2 rounded font-mono text-xs font-bold border transition cursor-pointer ${
                inputA === 1
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              Toggle A: {inputA}
            </button>

            {!isUnary && (
              <button
                type="button"
                onClick={() => setInputB((v) => (v === 1 ? 0 : 1))}
                className={`px-4 py-2 rounded font-mono text-xs font-bold border transition cursor-pointer ${
                  inputB === 1
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Toggle B: {inputB}
              </button>
            )}

            <div className="ml-auto flex items-center gap-2 px-3 py-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs">
              <span className="text-[var(--text-secondary)]">Output Y:</span>
              <span
                className={`font-bold text-sm ${
                  output === 1 ? 'text-[var(--accent-green)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {output} ({output === 1 ? 'HIGH' : 'LOW'})
              </span>
            </div>
          </div>

          <EquationBox label={`${gate} Boolean Function`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[var(--accent-cyan)]">{meta.equation}</span>
              <span className="text-xs font-sans text-[var(--text-secondary)]">{meta.summary}</span>
            </div>
          </EquationBox>
        </div>

        <div className="lg:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden">
          <div className="px-3 py-2 border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)]">
            Live Truth Table ({gate})
          </div>
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="py-2 px-3 text-left">A</th>
                {!isUnary && <th className="py-2 px-3 text-left">B</th>}
                <th className="py-2 px-3 text-right">Y ({gate})</th>
              </tr>
            </thead>
            <tbody>
              {truthTable.map((row) => {
                const isActive = isUnary
                  ? row.inputs.A === inputA
                  : row.inputs.A === inputA && row.inputs.B === inputB;
                return (
                  <tr
                    key={row.index}
                    onClick={() => {
                      setInputA(row.inputs.A);
                      if (!isUnary) setInputB(row.inputs.B);
                    }}
                    className={`border-b border-[var(--border-subtle)] last:border-b-0 cursor-pointer transition ${
                      isActive
                        ? 'bg-[var(--accent-cyan-soft)] text-[var(--text-primary)] font-bold'
                        : 'hover:bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <td className="py-2 px-3">{row.inputs.A}</td>
                    {!isUnary && <td className="py-2 px-3">{row.inputs.B}</td>}
                    <td
                      className={`py-2 px-3 text-right ${
                        row.output === 1 ? 'text-[var(--accent-green)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {row.output}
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

// --- Lab 4.2: Interactive Digital Circuit Builder ---
interface CircuitPreset {
  id: string;
  name: string;
  description: string;
  nodes: CircuitNode[];
  edges: CircuitEdge[];
}

const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: 'half-adder',
    name: 'Half Adder',
    description: 'Sum = A ⊕ B, Carry = A · B',
    nodes: [
      { id: 'inA', type: 'INPUT', label: 'A', value: 1 },
      { id: 'inB', type: 'INPUT', label: 'B', value: 1 },
      { id: 'gXor', type: 'XOR', label: 'XOR1' },
      { id: 'gAnd', type: 'AND', label: 'AND1' },
      { id: 'outSum', type: 'OUTPUT', label: 'Sum' },
      { id: 'outCarry', type: 'OUTPUT', label: 'Carry' },
    ],
    edges: [
      { id: 'e1', from: 'inA', to: 'gXor', toPort: 0 },
      { id: 'e2', from: 'inB', to: 'gXor', toPort: 1 },
      { id: 'e3', from: 'inA', to: 'gAnd', toPort: 0 },
      { id: 'e4', from: 'inB', to: 'gAnd', toPort: 1 },
      { id: 'e5', from: 'gXor', to: 'outSum', toPort: 0 },
      { id: 'e6', from: 'gAnd', to: 'outCarry', toPort: 0 },
    ],
  },
  {
    id: 'mux-2to1',
    name: '2-to-1 MUX',
    description: "Y = (D0 · S') + (D1 · S)",
    nodes: [
      { id: 'inD0', type: 'INPUT', label: 'D0', value: 1 },
      { id: 'inD1', type: 'INPUT', label: 'D1', value: 0 },
      { id: 'inS', type: 'INPUT', label: 'Sel', value: 0 },
      { id: 'gNot', type: 'NOT', label: 'NOT_S' },
      { id: 'gAnd0', type: 'AND', label: 'AND_0' },
      { id: 'gAnd1', type: 'AND', label: 'AND_1' },
      { id: 'gOr', type: 'OR', label: 'OR_Out' },
      { id: 'outY', type: 'OUTPUT', label: 'Y' },
    ],
    edges: [
      { id: 'm1', from: 'inS', to: 'gNot', toPort: 0 },
      { id: 'm2', from: 'inD0', to: 'gAnd0', toPort: 0 },
      { id: 'm3', from: 'gNot', to: 'gAnd0', toPort: 1 },
      { id: 'm4', from: 'inD1', to: 'gAnd1', toPort: 0 },
      { id: 'm5', from: 'inS', to: 'gAnd1', toPort: 1 },
      { id: 'm6', from: 'gAnd0', to: 'gOr', toPort: 0 },
      { id: 'm7', from: 'gAnd1', to: 'gOr', toPort: 1 },
      { id: 'm8', from: 'gOr', to: 'outY', toPort: 0 },
    ],
  },
  {
    id: 'feedback-cycle',
    name: 'Feedback Cycle Demo',
    description: 'Demonstrates combinational cycle detection (OR → NOT → OR)',
    nodes: [
      { id: 'inA', type: 'INPUT', label: 'A', value: 0 },
      { id: 'gOr', type: 'OR', label: 'OR_Loop' },
      { id: 'gNot', type: 'NOT', label: 'NOT_Loop' },
      { id: 'outQ', type: 'OUTPUT', label: 'Q' },
    ],
    edges: [
      { id: 'c1', from: 'inA', to: 'gOr', toPort: 0 },
      { id: 'c2', from: 'gNot', to: 'gOr', toPort: 1 },
      { id: 'c3', from: 'gOr', to: 'gNot', toPort: 0 },
      { id: 'c4', from: 'gOr', to: 'outQ', toPort: 0 },
    ],
  },
];

const Lab42CircuitBuilder: React.FC = () => {
  const [nodes, setNodes] = useState<CircuitNode[]>(CIRCUIT_PRESETS[0].nodes);
  const [edges, setEdges] = useState<CircuitEdge[]>(CIRCUIT_PRESETS[0].edges);
  const [activePreset, setActivePreset] = useState<string>('half-adder');
  const [newGateType, setNewGateType] = useState<GateType>('AND');
  const [wireFrom, setWireFrom] = useState<string>('inA');
  const [wireTo, setWireTo] = useState<string>('gXor');
  const [nextId, setNextId] = useState<number>(10);

  const evalResult = useMemo(() => evaluateCircuit(nodes, edges), [nodes, edges]);

  const loadPreset = (preset: CircuitPreset) => {
    setNodes(preset.nodes.map((n) => ({ ...n })));
    setEdges(preset.edges.map((e) => ({ ...e })));
    setActivePreset(preset.id);
    if (preset.nodes.length >= 2) {
      setWireFrom(preset.nodes[0].id);
      setWireTo(preset.nodes[preset.nodes.length - 1].id);
    }
  };

  const toggleInput = (id: string) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, value: n.value === 1 ? 0 : 1 } : n)),
    );
  };

  const addNode = (type: CircuitNode['type']) => {
    const id = `${type.toLowerCase()}_${nextId}`;
    const label =
      type === 'INPUT'
        ? `IN${nextId}`
        : type === 'OUTPUT'
          ? `OUT${nextId}`
          : `${type}${nextId}`;
    const node: CircuitNode =
      type === 'INPUT' ? { id, type, label, value: 0 } : { id, type, label };
    setNodes((prev) => [...prev, node]);
    setNextId((n) => n + 1);
  };

  const removeNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((e) => e.from !== id && e.to !== id));
  };

  const addEdge = () => {
    if (!wireFrom || !wireTo || wireFrom === wireTo) return;
    const exists = edges.some((e) => e.from === wireFrom && e.to === wireTo);
    if (exists) return;
    const targetInCount = edges.filter((e) => e.to === wireTo).length;
    setEdges((prev) => [
      ...prev,
      { id: `e_${Date.now()}_${Math.random()}`, from: wireFrom, to: wireTo, toPort: targetInCount },
    ]);
  };

  const removeEdge = (id: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== id));
  };

  const inputs = nodes.filter((n) => n.type === 'INPUT');
  const gates = nodes.filter((n) => n.type !== 'INPUT' && n.type !== 'OUTPUT');
  const outputs = nodes.filter((n) => n.type === 'OUTPUT');

  const nodeLabel = (id: string) => {
    const found = nodes.find((n) => n.id === id);
    return found ? found.label || found.id : id;
  };

  return (
    <SimPanel
      id="lab-4-2"
      title="Lab 4.2 — Interactive Digital Circuit Builder"
      subtitle="Build combinational circuits, connect wires, and inspect live topological signal propagation, unconnected inputs, and feedback cycle detection."
      badge="Lecture 4 · DAG Simulator"
      onReset={() => loadPreset(CIRCUIT_PRESETS[0])}
    >
      {/* Preset bar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">Presets:</span>
        {CIRCUIT_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => loadPreset(preset)}
            className={`px-3 py-1.5 rounded text-xs font-medium border transition cursor-pointer ${
              activePreset === preset.id
                ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)] font-semibold'
                : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]'
            }`}
          >
            {preset.name}
          </button>
        ))}
      </div>

      {/* Diagnostic banners */}
      {evalResult.hasCycle && (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-xs text-[var(--accent-red)]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Feedback Cycle Detected!</div>
            <p className="text-[var(--text-primary)] mt-0.5">
              Combinational DAG evaluation halted for cyclic nodes:{' '}
              <span className="font-mono font-semibold">
                {evalResult.cycleNodes.map(nodeLabel).join(', ')}
              </span>
              . Remove a feedback wire to restore acyclic propagation.
            </p>
          </div>
        </div>
      )}

      {evalResult.unconnectedInputs.length > 0 && (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-xs text-[var(--accent-amber)]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Unconnected Input Warning</div>
            <p className="text-[var(--text-primary)] mt-0.5">
              Nodes missing required inputs:{' '}
              <span className="font-mono font-semibold">
                {evalResult.unconnectedInputs.map(nodeLabel).join(', ')}
              </span>
              . Connect sufficient source wires below.
            </p>
          </div>
        </div>
      )}

      {/* 3-Column Live Schematic Stage */}
      <div className="grid md:grid-cols-3 gap-4 mb-5 p-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pcb-grid">
        {/* Column 1: Inputs */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
            1. Inputs ({inputs.length})
          </div>
          {inputs.map((node) => {
            const val = evalResult.nodeValues[node.id];
            return (
              <div
                key={node.id}
                className="flex items-center justify-between gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
              >
                <button
                  type="button"
                  onClick={() => toggleInput(node.id)}
                  className="flex items-center gap-2 font-mono text-xs font-bold cursor-pointer"
                >
                  <span
                    className={`w-6 h-6 rounded flex items-center justify-center ${
                      val === 1
                        ? 'bg-emerald-500/20 text-[var(--accent-green)] border border-emerald-500/50'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {val ?? '?'}
                  </span>
                  <span className="text-[var(--text-primary)]">{node.label || node.id}</span>
                </button>
                <button
                  type="button"
                  onClick={() => removeNode(node.id)}
                  className="text-[var(--text-muted)] hover:text-[var(--accent-red)] cursor-pointer"
                  title="Remove input"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Column 2: Logic Gates */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
            2. Logic Gates ({gates.length})
          </div>
          {gates.map((node) => {
            const val = evalResult.nodeValues[node.id];
            const inCycle = evalResult.cycleNodes.includes(node.id);
            const unconnected = evalResult.unconnectedInputs.includes(node.id);
            return (
              <div
                key={node.id}
                className={`flex items-center justify-between gap-2 rounded border px-3 py-2 bg-[var(--bg-surface)] ${
                  inCycle
                    ? 'border-red-500/70'
                    : unconnected
                      ? 'border-amber-500/70'
                      : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-1.5 py-0.5 rounded bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] font-mono text-[11px] font-bold">
                    {node.type}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-primary)] truncate">
                    {node.label || node.id}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                      val === 1
                        ? 'bg-emerald-500/20 text-[var(--accent-green)]'
                        : val === 0
                          ? 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                          : 'bg-amber-500/20 text-[var(--accent-amber)]'
                    }`}
                  >
                    {val === null ? '?' : val}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeNode(node.id)}
                    className="text-[var(--text-muted)] hover:text-[var(--accent-red)] cursor-pointer"
                    title="Remove gate"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Column 3: Outputs */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
            3. Outputs ({outputs.length})
          </div>
          {outputs.map((node) => {
            const val = evalResult.outputs[node.id];
            return (
              <div
                key={node.id}
                className="flex items-center justify-between gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-3.5 h-3.5 rounded-full border ${
                      val === 1
                        ? 'bg-emerald-400 border-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.7)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-strong)]'
                    }`}
                  />
                  <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                    {node.label || node.id}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--accent-cyan)]">
                    {val === null || val === undefined ? '?' : val}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeNode(node.id)}
                    className="text-[var(--text-muted)] hover:text-[var(--accent-red)] cursor-pointer"
                    title="Remove output"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Nodes & Wire Editor */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-3">
          <div className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
            Add Components
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => addNode('INPUT')}
              className="px-2.5 py-1.5 rounded text-xs font-mono border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
            >
              + Input
            </button>
            <select
              value={newGateType}
              onChange={(e) => setNewGateType(e.target.value as GateType)}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-mono text-[var(--text-primary)]"
            >
              {ALL_GATES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => addNode(newGateType)}
              className="px-2.5 py-1.5 rounded text-xs font-mono border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
            >
              + Gate
            </button>
            <button
              type="button"
              onClick={() => addNode('OUTPUT')}
              className="px-2.5 py-1.5 rounded text-xs font-mono border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
            >
              + Output
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-3">
          <div className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <GitBranch className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
            Connect Wire ({edges.length} active)
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={wireFrom}
              onChange={(e) => setWireFrom(e.target.value)}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-mono text-[var(--text-primary)]"
            >
              {nodes
                .filter((n) => n.type !== 'OUTPUT')
                .map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label || n.id}
                  </option>
                ))}
            </select>
            <span className="text-xs font-mono text-[var(--text-muted)]">→</span>
            <select
              value={wireTo}
              onChange={(e) => setWireTo(e.target.value)}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-mono text-[var(--text-primary)]"
            >
              {nodes
                .filter((n) => n.type !== 'INPUT')
                .map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label || n.id}
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={addEdge}
              className="px-3 py-1.5 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:opacity-90 cursor-pointer"
            >
              Wire
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1">
            {edges.map((edge) => {
              const sig = evalResult.nodeValues[edge.from];
              return (
                <span
                  key={edge.id}
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[11px] border ${
                    sig === 1
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-[var(--accent-green)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {nodeLabel(edge.from)} → {nodeLabel(edge.to)} ({sig ?? '?'})
                  <button
                    type="button"
                    onClick={() => removeEdge(edge.id)}
                    className="hover:text-[var(--accent-red)] cursor-pointer"
                    title="Disconnect wire"
                  >
                    ×
                  </button>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// --- Lab 4.3: Boolean Expression Visualizer ---
const EXPR_PRESETS = [
  { label: 'Absorption / Complement', expr: 'A & B | A & !B', note: 'Reduces via A(B + B\') = A' },
  { label: "De Morgan's NOR", expr: '!(A | B)', note: "Equivalent to A' · B'" },
  { label: "De Morgan's NAND", expr: '!(A & B)', note: "Equivalent to A' + B'" },
  { label: '3-Var Majority', expr: 'A&B | B&C | A&C', note: 'Output is 1 when ≥ 2 inputs are 1' },
  { label: 'XOR Expanded', expr: '(A & !B) | (!A & B)', note: 'Standard SOP form of A ⊕ B' },
];

const Lab43BooleanExpr: React.FC = () => {
  const [expr, setExpr] = useState<string>('A & B | A & !B');

  const analysis = useMemo(() => {
    try {
      const vars = Array.from(new Set((expr.toUpperCase().match(/[A-Z]/g) ?? ['A', 'B']).sort()));
      const safeVars = vars.length > 0 ? vars.slice(0, 4) : ['A'];
      const table = generateExprTruthTable(expr, safeVars);
      const minterms = table.filter((r) => r.output === 1).map((r) => r.index);

      let simplified = expr;
      let verified = true;
      if (safeVars.length >= 2 && safeVars.length <= 4) {
        const kmap = simplifyKMap(safeVars.length as 2 | 3 | 4, minterms);
        // Map A,B,C,D back to actual variable names if they differ
        let mapped = kmap.expression;
        const std = ['A', 'B', 'C', 'D'];
        if (safeVars.some((v, idx) => v !== std[idx])) {
          mapped = mapped.replace(/[A-D]/g, (ch) => safeVars[std.indexOf(ch)] ?? ch);
        }
        simplified = mapped;
        verified = table.every(
          (row) => evaluateBooleanExpr(simplified, row.inputs) === row.output,
        );
      } else if (safeVars.length === 1) {
        if (minterms.length === 0) simplified = '0';
        else if (minterms.length === 2) simplified = '1';
        else simplified = minterms[0] === 1 ? safeVars[0] : `${safeVars[0]}'`;
      }

      return { error: null, vars: safeVars, table, minterms, simplified, verified };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : 'Invalid Boolean expression',
        vars: [] as string[],
        table: [],
        minterms: [] as number[],
        simplified: '',
        verified: false,
      };
    }
  }, [expr]);

  return (
    <SimPanel
      id="lab-4-3"
      title="Lab 4.3 — Boolean Expression Visualizer & Simplifier"
      subtitle="Enter any Boolean expression using !, ', &, |, +, ^, and parentheses to generate its truth table and verified minimal SOP."
      badge="Lecture 4 · Boolean Algebra"
      onReset={() => setExpr('A & B | A & !B')}
    >
      <div className="flex flex-wrap gap-2 mb-3">
        {EXPR_PRESETS.map((p) => (
          <button
            key={p.expr}
            type="button"
            onClick={() => setExpr(p.expr)}
            className={`px-2.5 py-1 rounded text-xs font-mono border transition cursor-pointer ${
              expr === p.expr
                ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)] font-semibold'
                : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="e.g. A & B | A & !B"
          className="flex-1 rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
        />
        <div className="flex items-center gap-2 px-3 py-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs">
          <span className="text-[var(--text-muted)]">Minterms:</span>
          <span className="text-[var(--accent-cyan)] font-semibold">
            Σm({analysis.minterms.join(', ') || '∅'})
          </span>
        </div>
      </div>

      {analysis.error ? (
        <div className="rounded border border-red-500/50 bg-red-500/10 p-3 text-xs font-mono text-[var(--accent-red)]">
          {analysis.error}
        </div>
      ) : (
        <div className="grid lg:grid-cols-5 gap-4 items-start">
          <div className="lg:col-span-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <th className="py-2 px-3 text-left">m</th>
                  {analysis.vars.map((v) => (
                    <th key={v} className="py-2 px-3 text-center">
                      {v}
                    </th>
                  ))}
                  <th className="py-2 px-3 text-right">F</th>
                </tr>
              </thead>
              <tbody>
                {analysis.table.map((row) => (
                  <tr
                    key={row.index}
                    className={`border-b border-[var(--border-subtle)] last:border-b-0 ${
                      row.output === 1 ? 'bg-emerald-500/10' : ''
                    }`}
                  >
                    <td className="py-1.5 px-3 text-[var(--text-muted)]">m{row.index}</td>
                    {analysis.vars.map((v) => (
                      <td key={v} className="py-1.5 px-3 text-center text-[var(--text-primary)]">
                        {row.inputs[v]}
                      </td>
                    ))}
                    <td
                      className={`py-1.5 px-3 text-right font-bold ${
                        row.output === 1 ? 'text-[var(--accent-green)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {row.output}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <EquationBox label="Original Expression">{expr}</EquationBox>
            <EquationBox label="Verified Minimal SOP">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold text-[var(--accent-cyan)]">
                  F = {analysis.simplified}
                </span>
                {analysis.verified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-[var(--accent-green)] text-[11px] font-sans font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Equivalent
                  </span>
                )}
              </div>
            </EquationBox>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Every row of the simplified Sum-of-Products expression is checked exhaustively against
              the parsed expression truth table.
            </p>
          </div>
        </div>
      )}
    </SimPanel>
  );
};

// --- Lab 4.4: Karnaugh Map (2, 3, and 4 variables) ---
const GROUP_COLORS = [
  { border: 'border-cyan-400', bg: 'bg-cyan-500/20', text: 'text-cyan-400', dot: 'bg-cyan-400' },
  { border: 'border-emerald-400', bg: 'bg-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  { border: 'border-amber-400', bg: 'bg-amber-500/20', text: 'text-amber-400', dot: 'bg-amber-400' },
  { border: 'border-fuchsia-400', bg: 'bg-fuchsia-500/20', text: 'text-fuchsia-400', dot: 'bg-fuchsia-400' },
  { border: 'border-rose-400', bg: 'bg-rose-500/20', text: 'text-rose-400', dot: 'bg-rose-400' },
];

const Lab44KMap: React.FC = () => {
  const [vars, setVars] = useState<2 | 3 | 4>(4);
  const [cellValues, setCellValues] = useState<Record<number, 0 | 1 | 'X'>>({
    0: 1,
    1: 1,
    4: 1,
    5: 1,
    10: 1,
    11: 1,
    14: 'X',
    15: 1,
  });
  const [hoveredGroup, setHoveredGroup] = useState<number | null>(null);

  const minterms = useMemo(
    () =>
      Object.entries(cellValues)
        .filter(([, v]) => v === 1)
        .map(([k]) => Number(k)),
    [cellValues],
  );
  const dontCares = useMemo(
    () =>
      Object.entries(cellValues)
        .filter(([, v]) => v === 'X')
        .map(([k]) => Number(k)),
    [cellValues],
  );

  const result = useMemo(
    () => simplifyKMap(vars, minterms, dontCares),
    [vars, minterms, dontCares],
  );

  const cycleCell = (minterm: number) => {
    setCellValues((prev) => {
      const curr = prev[minterm] ?? 0;
      const next: 0 | 1 | 'X' = curr === 0 ? 1 : curr === 1 ? 'X' : 0;
      return { ...prev, [minterm]: next };
    });
  };

  const switchVars = (v: 2 | 3 | 4) => {
    setVars(v);
    setHoveredGroup(null);
    if (v === 2) setCellValues({ 1: 1, 3: 1 });
    else if (v === 3) setCellValues({ 0: 1, 2: 1, 4: 1, 6: 1 });
    else setCellValues({ 0: 1, 1: 1, 4: 1, 5: 1, 10: 1, 11: 1, 14: 'X', 15: 1 });
  };

  const rowHeaderLabel = vars === 4 ? 'AB' : 'A';
  const colHeaderLabel = vars === 2 ? 'B' : vars === 3 ? 'BC' : 'CD';

  return (
    <SimPanel
      id="lab-4-4"
      title="Lab 4.4 — Interactive Karnaugh Map (2, 3 & 4 Variables)"
      subtitle="Click any Gray-code cell to cycle 0 → 1 → X (don't-care). Prime implicant groups and eliminated variables update live."
      badge="Lecture 4 · K-Map"
      onReset={() => switchVars(4)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          {([2, 3, 4] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => switchVars(v)}
              className={`px-3 py-1.5 rounded text-xs font-mono font-semibold border transition cursor-pointer ${
                vars === v
                  ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]'
              }`}
            >
              {v}-Var ({['A', 'B', 'C', 'D'].slice(0, v).join(',')})
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCellValues({})}
            className="px-2.5 py-1 rounded text-xs font-mono border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Clear All (0)
          </button>
          <button
            type="button"
            onClick={() => {
              const all: Record<number, 1> = {};
              for (let i = 0; i < 1 << vars; i++) all[i] = 1;
              setCellValues(all);
            }}
            className="px-2.5 py-1 rounded text-xs font-mono border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Fill All (1)
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-5 items-start">
        {/* K-Map Grid */}
        <div className="lg:col-span-3 overflow-x-auto">
          <div className="inline-block min-w-[280px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <table className="border-collapse font-mono text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-xs text-[var(--text-muted)] border-b border-r border-[var(--border-subtle)]">
                    {rowHeaderLabel} \ {colHeaderLabel}
                  </th>
                  {result.colLabels.map((col) => (
                    <th
                      key={col}
                      className="p-2 text-xs text-[var(--accent-cyan)] border-b border-[var(--border-subtle)] min-w-[64px]"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.grid.map((row, rIdx) => (
                  <tr key={result.rowLabels[rIdx]}>
                    <th className="p-2 text-xs text-[var(--accent-cyan)] border-r border-[var(--border-subtle)]">
                      {result.rowLabels[rIdx]}
                    </th>
                    {row.map((cell) => {
                      const coveringGroups = result.groups
                        .map((g, idx) => (g.cells.includes(cell.minterm) ? idx : -1))
                        .filter((idx) => idx >= 0);
                      const isFocused =
                        hoveredGroup !== null && coveringGroups.includes(hoveredGroup);
                      const primaryColor =
                        coveringGroups.length > 0
                          ? GROUP_COLORS[coveringGroups[0] % GROUP_COLORS.length]
                          : null;

                      return (
                        <td key={cell.minterm} className="p-1.5">
                          <button
                            type="button"
                            onClick={() => cycleCell(cell.minterm)}
                            className={`relative w-16 h-14 rounded-lg border-2 flex flex-col items-center justify-center transition cursor-pointer ${
                              isFocused && primaryColor
                                ? `${primaryColor.border} ${primaryColor.bg} scale-105`
                                : primaryColor
                                  ? `${primaryColor.border} bg-[var(--bg-surface)]`
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                            }`}
                            title={`Minterm m${cell.minterm} (${cell.rowGray}${cell.colGray}) — click to cycle 0 / 1 / X`}
                          >
                            <span className="absolute top-1 left-1.5 text-[9px] text-[var(--text-muted)]">
                              m{cell.minterm}
                            </span>
                            <span
                              className={`text-base font-bold ${
                                cell.value === 1
                                  ? 'text-[var(--accent-green)]'
                                  : cell.value === 'X'
                                    ? 'text-[var(--accent-amber)]'
                                    : 'text-[var(--text-muted)]'
                              }`}
                            >
                              {cell.value}
                            </span>
                            {coveringGroups.length > 0 && (
                              <div className="flex gap-1 mt-0.5">
                                {coveringGroups.map((gIdx) => (
                                  <span
                                    key={gIdx}
                                    className={`w-1.5 h-1.5 rounded-full ${GROUP_COLORS[gIdx % GROUP_COLORS.length].dot}`}
                                  />
                                ))}
                              </div>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Simplified Expression & Prime Implicant Groups */}
        <div className="lg:col-span-2 space-y-3">
          <EquationBox label="Simplified Minimal SOP">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-base font-bold text-[var(--accent-cyan)]">
                F = {result.expression}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-sans font-semibold ${
                  result.verifiedEquivalent
                    ? 'bg-emerald-500/15 text-[var(--accent-green)]'
                    : 'bg-red-500/15 text-[var(--accent-red)]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {result.verifiedEquivalent ? 'Verified Equivalent' : 'Check Failed'}
              </span>
            </div>
          </EquationBox>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Prime Implicant Groups ({result.groups.length})
            </div>
            {result.groups.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No 1-cells selected. Click K-Map cells to form groups.
              </p>
            ) : (
              <div className="space-y-2">
                {result.groups.map((grp, idx) => {
                  const color = GROUP_COLORS[idx % GROUP_COLORS.length];
                  return (
                    <div
                      key={`${grp.mask}-${idx}`}
                      onMouseEnter={() => setHoveredGroup(idx)}
                      onMouseLeave={() => setHoveredGroup(null)}
                      className={`rounded border p-2.5 text-xs transition cursor-pointer ${color.border} ${
                        hoveredGroup === idx ? color.bg : 'bg-[var(--bg-surface)]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono">
                        <span className={`font-bold ${color.text}`}>
                          Group {idx + 1}: {grp.term}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          size {grp.cells.length}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-[var(--text-secondary)]">
                        Cells:{' '}
                        <span className="font-mono">
                          {grp.cells.map((c) => `m${c}`).join(', ')}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        Eliminated:{' '}
                        <span className="font-mono font-semibold text-[var(--text-primary)]">
                          {grp.eliminatedVars.length > 0 ? grp.eliminatedVars.join(', ') : 'None'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// --- Lab 4.5: Logic Optimization Comparison ---
interface OptimizationCase {
  id: string;
  title: string;
  vars: string[];
  originalExpr: string;
  simplifiedExpr: string;
  originalMetrics: { notGates: number; andGates: number; orGates: number; depth: number };
  simplifiedMetrics: { notGates: number; andGates: number; orGates: number; depth: number };
  explanation: string;
}

const OPTIMIZATION_CASES: OptimizationCase[] = [
  {
    id: 'case-xyz',
    title: 'Lecture 4 Example 1 (!X·Y·Z + !X·Y·!Z + X·Z)',
    vars: ['X', 'Y', 'Z'],
    originalExpr: '!X&Y&Z | !X&Y&!Z | X&Z',
    simplifiedExpr: '!X&Y | X&Z',
    originalMetrics: { notGates: 2, andGates: 3, orGates: 1, depth: 3 },
    simplifiedMetrics: { notGates: 1, andGates: 2, orGates: 1, depth: 3 },
    explanation:
      'Combining !X·Y·Z and !X·Y·!Z eliminates Z (since Z + !Z = 1), saving 1 NOT gate, 1 AND gate, and reducing literals from 8 to 4.',
  },
  {
    id: 'case-abc',
    title: 'Lecture 4 Example 2 (A·B·C + A·!B·C + !A·B·C)',
    vars: ['A', 'B', 'C'],
    originalExpr: 'A&B&C | A&!B&C | !A&B&C',
    simplifiedExpr: 'A&C | B&C',
    originalMetrics: { notGates: 2, andGates: 3, orGates: 1, depth: 3 },
    simplifiedMetrics: { notGates: 0, andGates: 2, orGates: 1, depth: 2 },
    explanation:
      'Grouping m7 (A·B·C) with both m5 (A·!B·C) and m3 (!A·B·C) eliminates both NOT gates and drops logic depth from 3 to 2!',
  },
];

const Lab45Optimization: React.FC = () => {
  const [caseIdx, setCaseIdx] = useState(0);
  const current = OPTIMIZATION_CASES[caseIdx];

  const comparison = useMemo(() => {
    const origTable = generateExprTruthTable(current.originalExpr, current.vars);
    const simpTable = generateExprTruthTable(current.simplifiedExpr, current.vars);
    const equivalent = origTable.every((row, idx) => row.output === simpTable[idx]?.output);
    const origTotal =
      current.originalMetrics.notGates +
      current.originalMetrics.andGates +
      current.originalMetrics.orGates;
    const simpTotal =
      current.simplifiedMetrics.notGates +
      current.simplifiedMetrics.andGates +
      current.simplifiedMetrics.orGates;
    const savedPct = Math.round(((origTotal - simpTotal) / origTotal) * 100);
    return { origTable, simpTable, equivalent, origTotal, simpTotal, savedPct };
  }, [current]);

  return (
    <SimPanel
      id="lab-4-5"
      title="Lab 4.5 — Logic Optimization Comparison"
      subtitle="Compare unoptimized vs simplified expressions side-by-side in gate count, logic depth, and exhaustive truth-table equivalence."
      badge="Lecture 4 · Optimization"
      onReset={() => setCaseIdx(0)}
    >
      <div className="flex flex-wrap gap-2 mb-4">
        {OPTIMIZATION_CASES.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCaseIdx(idx)}
            className={`px-3 py-1.5 rounded text-xs font-medium border transition cursor-pointer ${
              caseIdx === idx
                ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)] font-semibold'
                : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]'
            }`}
          >
            {c.title}
          </button>
        ))}
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-amber)]">
              Original Expression
            </span>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {comparison.origTotal} gates · Depth {current.originalMetrics.depth}
            </span>
          </div>
          <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]">
            F = {current.originalExpr}
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center">
            <div className="rounded bg-[var(--bg-surface)] p-2 border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">NOT</div>
              <div className="text-base font-bold text-[var(--text-primary)]">
                {current.originalMetrics.notGates}
              </div>
            </div>
            <div className="rounded bg-[var(--bg-surface)] p-2 border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">AND</div>
              <div className="text-base font-bold text-[var(--text-primary)]">
                {current.originalMetrics.andGates}
              </div>
            </div>
            <div className="rounded bg-[var(--bg-surface)] p-2 border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">OR</div>
              <div className="text-base font-bold text-[var(--text-primary)]">
                {current.originalMetrics.orGates}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-green)] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Simplified Expression
            </span>
            <span className="font-mono text-xs font-bold text-[var(--accent-green)]">
              {comparison.simpTotal} gates (-{comparison.savedPct}%) · Depth{' '}
              {current.simplifiedMetrics.depth}
            </span>
          </div>
          <div className="rounded bg-[var(--bg-surface)] border border-emerald-500/40 px-3 py-2 font-mono text-sm font-bold text-[var(--accent-cyan)]">
            F = {current.simplifiedExpr}
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center">
            <div className="rounded bg-[var(--bg-surface)] p-2 border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">NOT</div>
              <div className="text-base font-bold text-[var(--accent-green)]">
                {current.simplifiedMetrics.notGates}
              </div>
            </div>
            <div className="rounded bg-[var(--bg-surface)] p-2 border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">AND</div>
              <div className="text-base font-bold text-[var(--accent-green)]">
                {current.simplifiedMetrics.andGates}
              </div>
            </div>
            <div className="rounded bg-[var(--bg-surface)] p-2 border border-[var(--border-subtle)]">
              <div className="text-[var(--text-muted)]">OR</div>
              <div className="text-base font-bold text-[var(--accent-green)]">
                {current.simplifiedMetrics.orGates}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-[var(--text-secondary)] mb-4 flex items-start gap-2">
        <Zap className="w-4 h-4 text-[var(--accent-cyan)] shrink-0 mt-0.5" />
        <span>{current.explanation}</span>
      </p>

      {/* Exhaustive Truth Table Equivalence Verification */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-x-auto">
        <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border-subtle)]">
          <span className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
            Exhaustive Truth-Table Equivalence Check
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
              comparison.equivalent
                ? 'bg-emerald-500/15 text-[var(--accent-green)]'
                : 'bg-red-500/15 text-[var(--accent-red)]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {comparison.equivalent ? '100% Equivalent (All 8 Rows Match)' : 'Mismatch Detected'}
          </span>
        </div>
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
              {current.vars.map((v) => (
                <th key={v} className="py-1.5 px-3 text-center">
                  {v}
                </th>
              ))}
              <th className="py-1.5 px-3 text-center">Original F</th>
              <th className="py-1.5 px-3 text-center">Simplified F</th>
              <th className="py-1.5 px-3 text-right">Match</th>
            </tr>
          </thead>
          <tbody>
            {comparison.origTable.map((row, idx) => {
              const simpOut = comparison.simpTable[idx].output;
              const match = row.output === simpOut;
              return (
                <tr
                  key={row.index}
                  className={`border-b border-[var(--border-subtle)] last:border-b-0 ${
                    row.output === 1 ? 'bg-emerald-500/10' : ''
                  }`}
                >
                  {current.vars.map((v) => (
                    <td key={v} className="py-1.5 px-3 text-center text-[var(--text-primary)]">
                      {row.inputs[v]}
                    </td>
                  ))}
                  <td className="py-1.5 px-3 text-center font-bold text-[var(--text-primary)]">
                    {row.output}
                  </td>
                  <td className="py-1.5 px-3 text-center font-bold text-[var(--accent-cyan)]">
                    {simpOut}
                  </td>
                  <td className="py-1.5 px-3 text-right text-[var(--accent-green)]">
                    {match ? '✓' : '✗'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SimPanel>
  );
};

export const Lecture04Labs: React.FC<{ onlyLab?: string }> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-6">
      {show('lab-4-1') && <Lab41LogicGates />}
      {show('lab-4-2') && <Lab42CircuitBuilder />}
      {show('lab-4-3') && <Lab43BooleanExpr />}
      {show('lab-4-4') && <Lab44KMap />}
      {show('lab-4-5') && <Lab45Optimization />}
    </div>
  );
};
