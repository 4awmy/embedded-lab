import { clamp, mulberry32, toHex } from '../core/types';

export interface EndianByte {
  address: number;
  addressHex: string;
  byte: number;
  byteHex: string;
  label: string;
}

export interface EndiannessResult {
  value: number;
  valueHex: string;
  bits: 16 | 32;
  baseAddress: number;
  bigEndian: EndianByte[];
  littleEndian: EndianByte[];
  bigEndianBytes: number[];
  littleEndianBytes: number[];
}

/**
 * Convert a 16-bit or 32-bit integer into Big-Endian and Little-Endian byte layouts
 * starting at baseAddress.
 */
export function convertEndianness(
  value: number,
  bits: 16 | 32,
  baseAddress: number = 0x20000000,
): EndiannessResult {
  const byteCount = bits / 8;
  const masked = bits === 16 ? value & 0xffff : value >>> 0;
  const base = baseAddress >>> 0;

  const bigEndianBytes: number[] = [];
  for (let i = byteCount - 1; i >= 0; i--) {
    bigEndianBytes.push((masked >>> (i * 8)) & 0xff);
  }
  const littleEndianBytes = [...bigEndianBytes].reverse();

  const bigEndian: EndianByte[] = bigEndianBytes.map((byte, idx) => ({
    address: (base + idx) >>> 0,
    addressHex: toHex((base + idx) >>> 0, 8),
    byte,
    byteHex: toHex(byte, 2),
    label: idx === 0 ? 'MSB' : idx === byteCount - 1 ? 'LSB' : `Byte ${byteCount - 1 - idx}`,
  }));

  const littleEndian: EndianByte[] = littleEndianBytes.map((byte, idx) => ({
    address: (base + idx) >>> 0,
    addressHex: toHex((base + idx) >>> 0, 8),
    byte,
    byteHex: toHex(byte, 2),
    label: idx === 0 ? 'LSB' : idx === byteCount - 1 ? 'MSB' : `Byte ${idx}`,
  }));

  return {
    value: masked,
    valueHex: toHex(masked, byteCount * 2),
    bits,
    baseAddress: base,
    bigEndian,
    littleEndian,
    bigEndianBytes,
    littleEndianBytes,
  };
}

export interface PipelineCycle {
  cycle: number;
  stages: Record<string, string | null>;
  stalled: boolean;
  completedThisCycle: string | null;
  completedCount: number;
}

export interface PipelineResult {
  stageNames: string[];
  cycles: PipelineCycle[];
  totalCycles: number;
  completedCount: number;
  stallAtCycle: number | null;
  cpi: number;
}

function getStageNames(stages: number): string[] {
  if (stages === 3) return ['Fetch', 'Decode', 'Execute'];
  if (stages === 5) return ['Fetch', 'Decode', 'Execute', 'Memory', 'Writeback'];
  const count = Math.max(1, Math.floor(stages));
  return Array.from({ length: count }, (_, i) => `Stage ${i + 1}`);
}

/**
 * Simulate an instruction pipeline (default 3-stage Fetch/Decode/Execute, or 5-stage).
 * If stallAtCycle is specified (1-indexed), the pipeline freezes during that cycle.
 */
export function simulatePipeline(
  instructions: string[],
  stallAtCycle?: number,
  stages: number = 3,
): PipelineResult {
  const stageNames = getStageNames(stages);
  const stageCount = stageNames.length;
  const validStall =
    stallAtCycle !== undefined && Number.isInteger(stallAtCycle) && stallAtCycle >= 1
      ? stallAtCycle
      : null;

  if (instructions.length === 0) {
    return {
      stageNames,
      cycles: [],
      totalCycles: 0,
      completedCount: 0,
      stallAtCycle: validStall,
      cpi: 0,
    };
  }

  const slots: Array<string | null> = Array(stageCount).fill(null);
  let nextInstrIndex = 0;
  let completedCount = 0;
  let cycle = 0;
  const cycles: PipelineCycle[] = [];

  while (completedCount < instructions.length) {
    cycle++;
    const isStalled = validStall === cycle;

    if (!isStalled) {
      // Advance pipeline from last stage backwards
      for (let s = stageCount - 1; s > 0; s--) {
        slots[s] = slots[s - 1];
      }
      slots[0] = nextInstrIndex < instructions.length ? instructions[nextInstrIndex++] : null;
    }

    const completedThisCycle = !isStalled ? slots[stageCount - 1] : null;
    if (completedThisCycle !== null) {
      completedCount++;
    }

    const stageMap: Record<string, string | null> = {};
    for (let s = 0; s < stageCount; s++) {
      stageMap[stageNames[s]] = slots[s];
    }

    cycles.push({
      cycle,
      stages: stageMap,
      stalled: isStalled,
      completedThisCycle,
      completedCount,
    });
  }

  return {
    stageNames,
    cycles,
    totalCycles: cycles.length,
    completedCount,
    stallAtCycle: validStall,
    cpi: cycles.length / instructions.length,
  };
}

export interface DeadlineResult {
  arrival: number;
  execution: number;
  deadline: number;
  mode: 'hard' | 'soft';
  completionTime: number;
  responseTime: number;
  slack: number;
  met: boolean;
  severity: 'ok' | 'degraded' | 'catastrophic';
}

/**
 * Evaluate a real-time task's deadline compliance and slack.
 */
export function evaluateDeadline(
  arrival: number,
  execution: number,
  deadline: number,
  mode: 'hard' | 'soft',
): DeadlineResult {
  const completionTime = arrival + execution;
  const responseTime = completionTime - arrival;
  const slack = deadline - completionTime;
  const met = slack >= 0;
  const severity: 'ok' | 'degraded' | 'catastrophic' = met
    ? 'ok'
    : mode === 'hard'
      ? 'catastrophic'
      : 'degraded';

  return {
    arrival,
    execution,
    deadline,
    mode,
    completionTime,
    responseTime,
    slack,
    met,
    severity,
  };
}

export interface DspSample {
  index: number;
  timeSec: number;
  clean: number;
  noisy: number;
  filtered: number;
}

export interface DspFilterResult {
  freqHz: number;
  noiseAmp: number;
  sampleRateHz: number;
  windowSize: number;
  seed: number;
  samples: DspSample[];
  noisyRmsError: number;
  filteredRmsError: number;
  noiseReductionRatio: number;
}

/**
 * Simulate a causal moving-average FIR filter on a noisy sinusoid using deterministic PRNG.
 */
export function simulateDspFilter(
  freqHz: number,
  noiseAmp: number,
  sampleRateHz: number,
  windowSize: number,
  seed: number = 42,
): DspFilterResult {
  const safeFs = Math.max(1, sampleRateHz);
  const safeWindow = Math.max(1, Math.floor(windowSize));
  const numSamples = clamp(Math.round(safeFs * 0.25), 32, 512);
  const rand = mulberry32(seed);

  const noisyBuf: number[] = [];
  const cleanBuf: number[] = [];

  for (let i = 0; i < numSamples; i++) {
    const t = i / safeFs;
    const clean = Math.sin(2 * Math.PI * freqHz * t);
    const noise = (rand() * 2 - 1) * noiseAmp;
    cleanBuf.push(clean);
    noisyBuf.push(clean + noise);
  }

  const samples: DspSample[] = [];
  let sumSqNoisy = 0;
  let sumSqFiltered = 0;

  const half = Math.floor(safeWindow / 2);
  for (let i = 0; i < numSamples; i++) {
    const start = Math.max(0, i - half);
    const end = Math.min(numSamples - 1, start + safeWindow - 1);
    let acc = 0;
    const count = end - start + 1;
    for (let j = start; j <= end; j++) {
      acc += noisyBuf[j];
    }
    const filtered = acc / count;
    const clean = cleanBuf[i];
    const noisy = noisyBuf[i];

    sumSqNoisy += (noisy - clean) ** 2;
    sumSqFiltered += (filtered - clean) ** 2;

    samples.push({
      index: i,
      timeSec: i / safeFs,
      clean,
      noisy,
      filtered,
    });
  }

  const noisyRmsError = Math.sqrt(sumSqNoisy / numSamples);
  const filteredRmsError = Math.sqrt(sumSqFiltered / numSamples);
  const noiseReductionRatio =
    filteredRmsError > 1e-12 ? noisyRmsError / filteredRmsError : noisyRmsError === 0 ? 1 : Infinity;

  return {
    freqHz,
    noiseAmp,
    sampleRateHz: safeFs,
    windowSize: safeWindow,
    seed,
    samples,
    noisyRmsError,
    filteredRmsError,
    noiseReductionRatio,
  };
}
