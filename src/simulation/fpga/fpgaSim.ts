import type { Bit } from '../core/types';

export interface LutEvalResult {
  inputs: Bit[];
  index: number;
  output: Bit;
  tableLength: number;
  functionName: string;
}

const KNOWN_2_INPUT_LUTS: Record<string, string> = {
  '0000': 'CONST_0',
  '0001': 'AND',
  '0010': 'A_AND_NOT_B',
  '0011': 'BUF_A',
  '0100': 'NOT_A_AND_B',
  '0101': 'BUF_B',
  '0110': 'XOR',
  '0111': 'OR',
  '1000': 'NOR',
  '1001': 'XNOR',
  '1010': 'NOT_B',
  '1011': 'A_OR_NOT_B',
  '1100': 'NOT_A',
  '1101': 'NOT_A_OR_B',
  '1110': 'NAND',
  '1111': 'CONST_1',
};

const KNOWN_3_INPUT_LUTS: Record<string, string> = {
  '00000000': 'CONST_0',
  '11111111': 'CONST_1',
  '00000001': 'AND3',
  '01111111': 'OR3',
  '10000000': 'NOR3',
  '11111110': 'NAND3',
  '01101001': 'XOR3 (Odd Parity)',
  '10010110': 'XNOR3 (Even Parity)',
  '00010111': 'MAJORITY3',
  '00110101': 'MUX_2TO1',
};

/**
 * Identify a standard Boolean function name from a 2-input (4-entry) or 3-input (8-entry) LUT table.
 */
export function identifyLutFunction(table: (0 | 1)[]): string {
  const key = table.map((b) => (b ? '1' : '0')).join('');
  if (table.length === 4) {
    return KNOWN_2_INPUT_LUTS[key] ?? 'CUSTOM';
  }
  if (table.length === 8) {
    return KNOWN_3_INPUT_LUTS[key] ?? 'CUSTOM';
  }
  if (table.length > 0 && table.every((b) => b === 0)) return 'CONST_0';
  if (table.length > 0 && table.every((b) => b === 1)) return 'CONST_1';
  return 'CUSTOM';
}

/**
 * Evaluate an FPGA Look-Up Table (LUT) for a given binary input vector (MSB-first).
 */
export function evaluateLut(inputs: number[], table: (0 | 1)[]): LutEvalResult {
  const bits: Bit[] = inputs.map((v) => (v ? 1 : 0) as Bit);
  let index = 0;
  for (let i = 0; i < bits.length; i++) {
    index = (index << 1) | bits[i];
  }
  const output: Bit = index >= 0 && index < table.length ? (table[index] ? 1 : 0) : 0;

  return {
    inputs: bits,
    index,
    output,
    tableLength: table.length,
    functionName: identifyLutFunction(table),
  };
}

// --- D Flip-Flop Timing Simulator ---

export interface DffEdgeStep {
  edge: number;
  d: Bit;
  reset: Bit;
  qPrev: Bit;
  qNext: Bit;
  changed: boolean;
}

export interface DffSimulationResult {
  clockEdges: number;
  steps: DffEdgeStep[];
  qSequence: Bit[];
  finalQ: Bit;
}

/**
 * Simulate a rising-edge-triggered D Flip-Flop with active-high synchronous reset.
 */
export function simulateDFlipFlop(
  clockEdges: number,
  dSequence: (0 | 1)[],
  resetSequence: (0 | 1)[] = [],
): DffSimulationResult {
  const edges = Math.max(0, Math.floor(clockEdges));
  const steps: DffEdgeStep[] = [];
  const qSequence: Bit[] = [];
  let q: Bit = 0;

  for (let i = 0; i < edges; i++) {
    const d: Bit = (dSequence[i] ? 1 : 0) as Bit;
    const reset: Bit = (resetSequence[i] ? 1 : 0) as Bit;
    const qPrev = q;
    const qNext: Bit = reset === 1 ? 0 : d;
    steps.push({
      edge: i + 1,
      d,
      reset,
      qPrev,
      qNext,
      changed: qNext !== qPrev,
    });
    q = qNext;
    qSequence.push(q);
  }

  return {
    clockEdges: edges,
    steps,
    qSequence,
    finalQ: q,
  };
}

// --- Static Timing Analysis (STA) Slack Calculator ---

export interface TimingSlackResult {
  clockPeriodNs: number;
  pathDelayNs: number;
  setupTimeNs: number;
  slackNs: number;
  met: boolean;
  status: 'PASS' | 'TIMING_VIOLATION';
  targetFrequencyMHz: number;
  maxFrequencyMHz: number;
}

/**
 * Compute Static Timing Analysis (STA) setup slack:
 *   slack = T_clk - (T_path + T_setup)
 */
export function calculateTimingSlack(
  clockPeriodNs: number,
  pathDelayNs: number,
  setupTimeNs: number = 0,
): TimingSlackResult {
  const requiredTime = clockPeriodNs - setupTimeNs;
  const slackNs = requiredTime - pathDelayNs;
  const met = slackNs >= 0;
  const totalDelay = pathDelayNs + setupTimeNs;

  return {
    clockPeriodNs,
    pathDelayNs,
    setupTimeNs,
    slackNs,
    met,
    status: met ? 'PASS' : 'TIMING_VIOLATION',
    targetFrequencyMHz: clockPeriodNs > 0 ? 1000 / clockPeriodNs : Infinity,
    maxFrequencyMHz: totalDelay > 0 ? 1000 / totalDelay : Infinity,
  };
}
