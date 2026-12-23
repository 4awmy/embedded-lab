import { clamp, toBin, toHex } from '../core/types';

export interface ClockTreeResult {
  sourceHz: number;
  mainDiv: number;
  subDiv: number;
  auxDiv: number;
  mainClockHz: number;
  subClockHz: number;
  auxClockHz: number;
  mainPeriodNs: number;
}

/**
 * Compute derived system, peripheral, and auxiliary clock frequencies from a clock tree.
 */
export function computeClockTree(
  sourceHz: number,
  mainDiv: number,
  subDiv: number,
  auxDiv: number,
): ClockTreeResult {
  const safeSrc = Math.max(0, sourceHz);
  const dMain = Math.max(1, Math.floor(mainDiv));
  const dSub = Math.max(1, Math.floor(subDiv));
  const dAux = Math.max(1, Math.floor(auxDiv));

  const mainClockHz = safeSrc / dMain;
  const subClockHz = mainClockHz / dSub;
  const auxClockHz = safeSrc / dAux;
  const mainPeriodNs = mainClockHz > 0 ? 1e9 / mainClockHz : Infinity;

  return {
    sourceHz: safeSrc,
    mainDiv: dMain,
    subDiv: dSub,
    auxDiv: dAux,
    mainClockHz,
    subClockHz,
    auxClockHz,
    mainPeriodNs,
  };
}

export interface FrequencyPlanResult {
  targetHz: number;
  maxMainHz: number;
  bestDivider: number;
  achievedHz: number;
  errorHz: number;
  errorPct: number;
  exact: boolean;
}

/**
 * Find the divider that achieves the closest clock frequency to targetHz from maxMainHz.
 */
export function planFrequency(
  targetHz: number,
  maxMainHz: number,
  dividers: number[] = [1, 2, 4, 5, 8, 10, 16, 20, 32, 64],
): FrequencyPlanResult {
  const validDivs = dividers.filter((d) => d > 0);
  if (validDivs.length === 0) {
    return {
      targetHz,
      maxMainHz,
      bestDivider: 1,
      achievedHz: maxMainHz,
      errorHz: Math.abs(maxMainHz - targetHz),
      errorPct: targetHz > 0 ? (Math.abs(maxMainHz - targetHz) / targetHz) * 100 : 0,
      exact: maxMainHz === targetHz,
    };
  }

  let bestDivider = validDivs[0];
  let bestAchieved = maxMainHz / bestDivider;
  let bestErr = Math.abs(bestAchieved - targetHz);

  for (const div of validDivs) {
    const achieved = maxMainHz / div;
    const err = Math.abs(achieved - targetHz);
    if (err < bestErr) {
      bestErr = err;
      bestDivider = div;
      bestAchieved = achieved;
    }
  }

  return {
    targetHz,
    maxMainHz,
    bestDivider,
    achievedHz: bestAchieved,
    errorHz: bestErr,
    errorPct: targetHz > 0 ? (bestErr / targetHz) * 100 : 0,
    exact: bestErr < 1e-6,
  };
}

export interface AdcResult {
  vin: number;
  clampedVin: number;
  vref: number;
  bits: number;
  levels: number;
  maxCode: number;
  lsbStep: number;
  idealFloorCode: number;
  instructorScaledCode: number;
  reconstructedIdealV: number;
  reconstructedInstructorV: number;
  quantizationErrorV: number;
  maxQuantizationErrorV: number;
  clipped: boolean;
  idealBinary: string;
  idealHex: string;
  instructorBinary: string;
  instructorHex: string;
}

/**
 * Convert an analog input voltage into digital ADC codes using both
 * standard ideal floor quantization (floor(Vin/Vref * 2^N)) and
 * instructor full-scale rounded scaling (round(Vin/Vref * (2^N - 1))).
 */
export function calculateAdc(vin: number, vref: number, bits: number): AdcResult {
  const safeBits = clamp(Math.floor(bits), 1, 24);
  const safeVref = vref > 0 ? vref : 3.3;
  const levels = 2 ** safeBits;
  const maxCode = levels - 1;
  const lsbStep = safeVref / levels;

  const clipped = vin < 0 || vin > safeVref;
  const clampedVin = clamp(vin, 0, safeVref);

  const idealFloorCode = clamp(Math.floor((vin / safeVref) * levels), 0, maxCode);
  const instructorScaledCode = clamp(Math.round((vin / safeVref) * maxCode), 0, maxCode);

  const reconstructedIdealV = idealFloorCode * lsbStep;
  const reconstructedInstructorV = (instructorScaledCode / maxCode) * safeVref;
  const quantizationErrorV = clampedVin - reconstructedIdealV;
  const maxQuantizationErrorV = lsbStep / 2;

  const hexDigits = Math.ceil(safeBits / 4);

  return {
    vin,
    clampedVin,
    vref: safeVref,
    bits: safeBits,
    levels,
    maxCode,
    lsbStep,
    idealFloorCode,
    instructorScaledCode,
    reconstructedIdealV,
    reconstructedInstructorV,
    quantizationErrorV,
    maxQuantizationErrorV,
    clipped,
    idealBinary: toBin(idealFloorCode, safeBits),
    idealHex: toHex(idealFloorCode, hexDigits),
    instructorBinary: toBin(instructorScaledCode, safeBits),
    instructorHex: toHex(instructorScaledCode, hexDigits),
  };
}

export interface WaveformPoint {
  timeSec: number;
  analogV: number;
}

export interface SampledPoint {
  index: number;
  timeSec: number;
  analogV: number;
  adcCode: number;
  quantizedV: number;
  clipped: boolean;
}

export interface WaveformSamplingResult {
  signalFreqHz: number;
  sampleRateHz: number;
  nyquistHz: number;
  isAliased: boolean;
  aliasedFreqHz: number;
  bits: number;
  vref: number;
  durationSec: number;
  continuous: WaveformPoint[];
  samples: SampledPoint[];
  rmsQuantizationErrorV: number;
}

/**
 * Sample an analog sinusoid (offsetV + amplitudeV * sin(2*pi*f*t)) at sampleRateHz
 * with an N-bit ADC, computing Nyquist aliasing and quantized sample points.
 */
export function sampleAnalogWaveform(
  signalFreqHz: number,
  amplitudeV: number,
  offsetV: number,
  sampleRateHz: number,
  bits: number,
  vref: number,
  durationSec: number,
): WaveformSamplingResult {
  const safeFs = Math.max(1, sampleRateHz);
  const safeDur = Math.max(1 / safeFs, durationSec);
  const nyquistHz = safeFs / 2;
  const isAliased = signalFreqHz > nyquistHz;

  // Fold frequency into [0, Fs/2]
  const modFs = ((signalFreqHz % safeFs) + safeFs) % safeFs;
  const aliasedFreqHz = modFs > nyquistHz ? safeFs - modFs : modFs;

  const evalSignal = (t: number) => offsetV + amplitudeV * Math.sin(2 * Math.PI * signalFreqHz * t);

  const continuousCount = 200;
  const continuous: WaveformPoint[] = [];
  for (let i = 0; i <= continuousCount; i++) {
    const t = (i / continuousCount) * safeDur;
    continuous.push({ timeSec: t, analogV: evalSignal(t) });
  }

  const sampleCount = Math.min(2048, Math.floor(safeDur * safeFs) + 1);
  const samples: SampledPoint[] = [];
  let sumSqErr = 0;

  for (let i = 0; i < sampleCount; i++) {
    const t = i / safeFs;
    const analogV = evalSignal(t);
    const adc = calculateAdc(analogV, vref, bits);
    sumSqErr += (adc.clampedVin - adc.reconstructedIdealV) ** 2;
    samples.push({
      index: i,
      timeSec: t,
      analogV,
      adcCode: adc.idealFloorCode,
      quantizedV: adc.reconstructedIdealV,
      clipped: adc.clipped,
    });
  }

  return {
    signalFreqHz,
    sampleRateHz: safeFs,
    nyquistHz,
    isAliased,
    aliasedFreqHz,
    bits,
    vref,
    durationSec: safeDur,
    continuous,
    samples,
    rmsQuantizationErrorV: samples.length > 0 ? Math.sqrt(sumSqErr / samples.length) : 0,
  };
}
