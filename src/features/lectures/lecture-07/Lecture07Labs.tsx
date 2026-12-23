import React, { useMemo, useState } from 'react';
import { AlertTriangle, Cpu, Gauge, Radio, Sliders, Waves } from 'lucide-react';
import { SimPanel, EquationBox } from '../../../components/simulation/SimPanel';
import {
  calculateAdc,
  computeClockTree,
  planFrequency,
  sampleAnalogWaveform,
} from '../../../simulation/adc/adcSim';
import { toBin } from '../../../simulation/core/types';

function formatHz(hz: number): string {
  if (!Number.isFinite(hz)) return '0 Hz';
  if (hz >= 1_000_000) return `${(hz / 1_000_000).toFixed(3).replace(/\.?0+$/, '')} MHz`;
  if (hz >= 1_000) return `${(hz / 1_000).toFixed(3).replace(/\.?0+$/, '')} kHz`;
  return `${hz.toFixed(2).replace(/\.?0+$/, '')} Hz`;
}

// ============================================================================
// Lab 7.1 — Clock Tree & Backwards Frequency Planner
// ============================================================================
type ClockSourceKey = 'xt1' | 'dco' | 'lfosc';

const CLOCK_SOURCES: Record<ClockSourceKey, { label: string; short: string; hz: number; note: string }> = {
  xt1: { label: 'External Crystal (XT1)', short: 'XT1 16 MHz', hz: 16_000_000, note: 'High-accuracy quartz oscillator' },
  dco: { label: 'Internal DCO / PLL', short: 'DCO 24 MHz', hz: 24_000_000, note: 'Programmable internal high-speed clock' },
  lfosc: { label: 'Low-Freq Oscillator (LFOSC)', short: 'LFOSC 32.768 kHz', hz: 32_768, note: 'Ultra-low-power RTC / sleep clock' },
};

const ClockTreeLab: React.FC = () => {
  const [sourceKey, setSourceKey] = useState<ClockSourceKey>('dco');
  const [mainDiv, setMainDiv] = useState<number>(2);
  const [subDiv, setSubDiv] = useState<number>(2);
  const [auxDiv, setAuxDiv] = useState<number>(4);

  // Backwards Frequency Planner state
  const [targetMHz, setTargetMHz] = useState<number>(10);
  const [maxMainMHz, setMaxMainMHz] = useState<number>(24);

  const source = CLOCK_SOURCES[sourceKey];
  const tree = useMemo(
    () => computeClockTree(source.hz, mainDiv, subDiv, auxDiv),
    [source.hz, mainDiv, subDiv, auxDiv],
  );

  const plan = useMemo(
    () => planFrequency(targetMHz * 1e6, maxMainMHz * 1e6, [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 32, 64]),
    [targetMHz, maxMainMHz],
  );

  // Backwards integer synthesis: find largest integer divider N such that target * N <= maxMain
  const backwardsN = Math.max(1, Math.floor(maxMainMHz / Math.max(0.1, targetMHz)));
  const backwardsSourceMHz = targetMHz * backwardsN;

  const handleReset = () => {
    setSourceKey('dco');
    setMainDiv(2);
    setSubDiv(2);
    setAuxDiv(4);
    setTargetMHz(10);
    setMaxMainMHz(24);
  };

  return (
    <SimPanel
      id="lab-7-1"
      title="Lab 7.1 — Clock Tree & Backwards Frequency Planner"
      subtitle="Route oscillator sources through dividers (MCLK, SMCLK, ACLK) and plan exact target frequencies backwards from the maximum clock limit."
      badge="Clocking"
      onReset={handleReset}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
              1. Clock Source MUX
            </div>
            <div className="grid grid-cols-1 gap-2">
              {(Object.keys(CLOCK_SOURCES) as ClockSourceKey[]).map((key) => {
                const item = CLOCK_SOURCES[key];
                const active = sourceKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSourceKey(key)}
                    className={`flex items-center justify-between px-3 py-2 rounded border text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold">{item.label}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{item.note}</div>
                    </div>
                    <span className="font-mono text-xs font-bold text-[var(--accent-cyan)] tabular-nums">
                      {formatHz(item.hz)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)]">
              2. Prescaler Dividers
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <label className="space-y-1">
                <span className="text-[11px] text-[var(--text-secondary)] block">Main (/M)</span>
                <select
                  value={mainDiv}
                  onChange={(e) => setMainDiv(Number(e.target.value))}
                  className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-mono text-[var(--text-primary)]"
                >
                  {[1, 2, 4, 8, 16].map((d) => (
                    <option key={d} value={d}>÷ {d}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-[var(--text-secondary)] block">Sub-main (/S)</span>
                <select
                  value={subDiv}
                  onChange={(e) => setSubDiv(Number(e.target.value))}
                  className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-mono text-[var(--text-primary)]"
                >
                  {[1, 2, 4, 8, 16].map((d) => (
                    <option key={d} value={d}>÷ {d}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-[var(--text-secondary)] block">Aux (/A)</span>
                <select
                  value={auxDiv}
                  onChange={(e) => setAuxDiv(Number(e.target.value))}
                  className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs font-mono text-[var(--text-primary)]"
                >
                  {[1, 2, 4, 8, 16, 32].map((d) => (
                    <option key={d} value={d}>÷ {d}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        {/* SVG Clock Tree */}
        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between">
          <svg viewBox="0 0 640 270" className="w-full h-auto" role="img" aria-label="Interactive Clock Tree Diagram">
            {/* Source boxes */}
            {(['xt1', 'dco', 'lfosc'] as ClockSourceKey[]).map((key, idx) => {
              const y = 24 + idx * 82;
              const active = sourceKey === key;
              return (
                <g key={key} onClick={() => setSourceKey(key)} className="cursor-pointer">
                  <rect
                    x={16}
                    y={y}
                    width={136}
                    height={54}
                    rx={8}
                    fill={active ? 'var(--accent-cyan-soft)' : 'var(--bg-surface)'}
                    stroke={active ? 'var(--accent-cyan)' : 'var(--border-strong)'}
                    strokeWidth={active ? 2 : 1.2}
                  />
                  <text x={84} y={y + 22} textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700">
                    {key.toUpperCase()}
                  </text>
                  <text x={84} y={y + 40} textAnchor="middle" fill="var(--accent-cyan)" fontSize="11" fontFamily="monospace">
                    {formatHz(CLOCK_SOURCES[key].hz)}
                  </text>
                  <line
                    x1={152}
                    y1={y + 27}
                    x2={208}
                    y2={y + 27}
                    stroke={active ? 'var(--accent-cyan)' : 'var(--border-subtle)'}
                    strokeWidth={active ? 2.5 : 1.5}
                  />
                </g>
              );
            })}

            {/* MUX trapezoid */}
            <polygon
              points="208,35 256,60 256,210 208,235"
              fill="var(--bg-elevated)"
              stroke="var(--accent-cyan)"
              strokeWidth={1.8}
            />
            <text x={232} y={132} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">
              MUX
            </text>
            <text x={232} y={148} textAnchor="middle" fill="var(--accent-cyan)" fontSize="9.5" fontFamily="monospace">
              {sourceKey.toUpperCase()}
            </text>

            {/* Bus from MUX to dividers */}
            <line x1={256} y1={135} x2={296} y2={135} stroke="var(--accent-cyan)" strokeWidth={2.5} />
            <line x1={296} y1={56} x2={296} y2={216} stroke="var(--accent-cyan)" strokeWidth={2} />

            {/* Branch 1: Main Divider -> MCLK */}
            <line x1={296} y1={56} x2={334} y2={56} stroke="var(--accent-cyan)" strokeWidth={2} />
            <rect x={334} y={32} width={88} height={48} rx={7} fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth={1.6} />
            <text x={378} y={51} textAnchor="middle" fill="var(--text-secondary)" fontSize="10">Main Div</text>
            <text x={378} y={69} textAnchor="middle" fill="var(--accent-cyan)" fontSize="13" fontWeight="700" fontFamily="monospace">÷ {mainDiv}</text>
            <line x1={422} y1={56} x2={474} y2={56} stroke="var(--accent-cyan)" strokeWidth={2.2} />
            <rect x={474} y={28} width={150} height={56} rx={8} fill="var(--bg-surface)" stroke="var(--accent-green)" strokeWidth={1.8} />
            <text x={549} y={48} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">MCLK (CPU)</text>
            <text x={549} y={65} textAnchor="middle" fill="var(--accent-green)" fontSize="12" fontWeight="700" fontFamily="monospace">
              {formatHz(tree.mainClockHz)}
            </text>
            <text x={549} y={78} textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">
              T = {tree.mainPeriodNs >= 1000 ? `${(tree.mainPeriodNs / 1000).toFixed(2)} µs` : `${tree.mainPeriodNs.toFixed(1)} ns`}
            </text>

            {/* Branch 2: MCLK -> Sub-main Divider -> SMCLK */}
            <line x1={448} y1={56} x2={448} y2={136} stroke="var(--accent-amber)" strokeWidth={2} strokeDasharray="4 2" />
            <line x1={448} y1={136} x2={334} y2={136} stroke="var(--accent-amber)" strokeWidth={2} />
            <rect x={334} y={112} width={88} height={48} rx={7} fill="var(--bg-surface)" stroke="var(--accent-amber)" strokeWidth={1.6} />
            <text x={378} y={131} textAnchor="middle" fill="var(--text-secondary)" fontSize="10">Sub Div</text>
            <text x={378} y={149} textAnchor="middle" fill="var(--accent-amber)" fontSize="13" fontWeight="700" fontFamily="monospace">÷ {subDiv}</text>
            <line x1={422} y1={136} x2={474} y2={136} stroke="var(--accent-amber)" strokeWidth={2} />
            <rect x={474} y={108} width={150} height={56} rx={8} fill="var(--bg-surface)" stroke="var(--accent-amber)" strokeWidth={1.8} />
            <text x={549} y={128} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">SMCLK (Peripherals)</text>
            <text x={549} y={147} textAnchor="middle" fill="var(--accent-amber)" fontSize="12" fontWeight="700" fontFamily="monospace">
              {formatHz(tree.subClockHz)}
            </text>

            {/* Branch 3: Aux Divider -> ACLK */}
            <line x1={296} y1={216} x2={334} y2={216} stroke="var(--border-strong)" strokeWidth={2} />
            <rect x={334} y={192} width={88} height={48} rx={7} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.6} />
            <text x={378} y={211} textAnchor="middle" fill="var(--text-secondary)" fontSize="10">Aux Div</text>
            <text x={378} y={229} textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700" fontFamily="monospace">÷ {auxDiv}</text>
            <line x1={422} y1={216} x2={474} y2={216} stroke="var(--border-strong)" strokeWidth={2} />
            <rect x={474} y={188} width={150} height={56} rx={8} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.6} />
            <text x={549} y={208} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">ACLK (Timers/Low-Pwr)</text>
            <text x={549} y={227} textAnchor="middle" fill="var(--text-secondary)" fontSize="12" fontWeight="700" fontFamily="monospace">
              {formatHz(tree.auxClockHz)}
            </text>
          </svg>
        </div>
      </div>

      {/* Backwards Frequency Planner */}
      <div className="mt-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[var(--accent-cyan)]" />
            <h4 className="text-sm font-bold text-[var(--text-primary)]">
              Backwards Frequency Planner
            </h4>
          </div>
          <button
            type="button"
            onClick={() => {
              setTargetMHz(10);
              setMaxMainMHz(24);
            }}
            className="px-2.5 py-1 text-[11px] font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-cyan)] hover:border-[var(--accent-cyan)] cursor-pointer"
          >
            Preset: Target 10 MHz, Max 24 MHz
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
          <label className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Target Peripheral / CPU Clock</span>
              <span className="font-mono font-bold text-[var(--accent-cyan)] tabular-nums">{targetMHz} MHz</span>
            </div>
            <input
              type="range"
              min={1}
              max={24}
              step={1}
              value={targetMHz}
              onChange={(e) => setTargetMHz(Number(e.target.value))}
              className="w-full"
            />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Max Allowed Main Clock (f_max)</span>
              <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">{maxMainMHz} MHz</span>
            </div>
            <input
              type="range"
              min={8}
              max={80}
              step={4}
              value={maxMainMHz}
              onChange={(e) => setMaxMainMHz(Number(e.target.value))}
              className="w-full"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <EquationBox label="Backwards Synthesis (Exact Integer Multiple)">
            <div>
              N = floor({maxMainMHz} / {targetMHz}) = <strong className="text-[var(--accent-cyan)]">{backwardsN}</strong>
            </div>
            <div className="mt-1">
              Set PLL/DCO = {targetMHz} × {backwardsN} ={' '}
              <strong className="text-[var(--accent-green)]">{backwardsSourceMHz} MHz</strong> ≤ {maxMainMHz} MHz →{' '}
              <strong>{backwardsSourceMHz} MHz / {backwardsN} = {targetMHz} MHz</strong>
            </div>
          </EquationBox>
          <EquationBox label="Fixed-Source Best Divider (planFrequency)">
            <div>
              {maxMainMHz} MHz ÷ <strong className="text-[var(--accent-cyan)]">{plan.bestDivider}</strong> ={' '}
              <strong className={plan.exact ? 'text-[var(--accent-green)]' : 'text-[var(--accent-amber)]'}>
                {formatHz(plan.achievedHz)}
              </strong>
            </div>
            <div className="mt-1 text-xs text-[var(--text-secondary)]">
              Error: {formatHz(plan.errorHz)} ({plan.errorPct.toFixed(2)}%) —{' '}
              {plan.exact ? 'Exact match!' : 'Use backwards PLL tuning for 0% error.'}
            </div>
          </EquationBox>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 7.2 — ADC Oscilloscope (Sample -> Quantize -> Encode)
// ============================================================================
const AdcOscilloscopeLab: React.FC = () => {
  const [signalFreq, setSignalFreq] = useState<number>(2);
  const [amplitude, setAmplitude] = useState<number>(1.4);
  const [offset, setOffset] = useState<number>(1.65);
  const [sampleRate, setSampleRate] = useState<number>(16);
  const [bits, setBits] = useState<number>(4);
  const [vref, setVref] = useState<number>(3.3);

  const durationSec = 1.0;

  const sim = useMemo(
    () => sampleAnalogWaveform(signalFreq, amplitude, offset, sampleRate, bits, vref, durationSec),
    [signalFreq, amplitude, offset, sampleRate, bits, vref],
  );

  const lsb = vref / 2 ** bits;
  const anyClipped = sim.samples.some((s) => s.clipped);

  const handleReset = () => {
    setSignalFreq(2);
    setAmplitude(1.4);
    setOffset(1.65);
    setSampleRate(16);
    setBits(4);
    setVref(3.3);
  };

  // SVG plot geometry
  const W = 680;
  const H = 260;
  const padL = 48;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (t: number) => padL + (t / durationSec) * plotW;
  const yOf = (v: number) => padT + plotH - (Math.max(-0.2, Math.min(vref + 0.2, v)) / (vref + 0.4) + 0.2 / (vref + 0.4)) * plotH;
  // Cleaner y mapping: 0..vref spans inner 88%, leaving small headroom for clipping
  const yMin = -0.15 * vref;
  const yMax = 1.15 * vref;
  const yMap = (v: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, v));
    return padT + plotH - ((clamped - yMin) / (yMax - yMin)) * plotH;
  };
  void yOf;

  const analogPath = sim.continuous
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xOf(pt.timeSec).toFixed(1)} ${yMap(pt.analogV).toFixed(1)}`)
    .join(' ');

  const staircasePath = sim.samples
    .map((s, idx) => {
      const x = xOf(s.timeSec);
      const y = yMap(s.quantizedV);
      if (idx === 0) return `M ${x.toFixed(1)} ${y.toFixed(1)}`;
      const prevY = yMap(sim.samples[idx - 1].quantizedV);
      return `L ${x.toFixed(1)} ${prevY.toFixed(1)} L ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const gridLevels = bits <= 4 ? 2 ** bits : 8;
  const labelStride = sim.samples.length > 18 ? Math.ceil(sim.samples.length / 12) : 1;

  return (
    <SimPanel
      id="lab-7-2"
      title="Lab 7.2 — ADC Oscilloscope (Sample → Quantize → Encode)"
      subtitle="Observe continuous analog waveforms converted into discrete samples, quantized staircase steps, binary codes, and quantization error."
      badge={`${bits}-bit ADC`}
      onReset={handleReset}
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[var(--text-secondary)]">Freq</span>
            <span className="font-mono font-bold text-[var(--accent-cyan)]">{signalFreq} Hz</span>
          </div>
          <input type="range" min={1} max={12} step={1} value={signalFreq} onChange={(e) => setSignalFreq(Number(e.target.value))} className="w-full" />
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[var(--text-secondary)]">Amplitude</span>
            <span className="font-mono font-bold text-[var(--accent-cyan)]">{amplitude.toFixed(2)} V</span>
          </div>
          <input type="range" min={0.2} max={2.5} step={0.05} value={amplitude} onChange={(e) => setAmplitude(Number(e.target.value))} className="w-full" />
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[var(--text-secondary)]">DC Offset</span>
            <span className="font-mono font-bold text-[var(--accent-cyan)]">{offset.toFixed(2)} V</span>
          </div>
          <input type="range" min={0} max={3.5} step={0.05} value={offset} onChange={(e) => setOffset(Number(e.target.value))} className="w-full" />
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[var(--text-secondary)]">Sample fs</span>
            <span className="font-mono font-bold text-[var(--accent-green)]">{sampleRate} Hz</span>
          </div>
          <input type="range" min={6} max={48} step={2} value={sampleRate} onChange={(e) => setSampleRate(Number(e.target.value))} className="w-full" />
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[var(--text-secondary)]">ADC Bits</span>
            <span className="font-mono font-bold text-[var(--accent-amber)]">{bits}-bit</span>
          </div>
          <input type="range" min={3} max={12} step={1} value={bits} onChange={(e) => setBits(Number(e.target.value))} className="w-full" />
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[var(--text-secondary)]">Vref</span>
            <span className="font-mono font-bold text-[var(--text-primary)]">{vref.toFixed(1)} V</span>
          </div>
          <select
            value={vref}
            onChange={(e) => setVref(Number(e.target.value))}
            className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs font-mono text-[var(--text-primary)]"
          >
            {[1.2, 2.5, 3.3, 5.0].map((v) => (
              <option key={v} value={v}>{v.toFixed(1)} V</option>
            ))}
          </select>
        </label>
      </div>

      {anyClipped && (
        <div className="mb-3 flex items-center gap-2 rounded border border-[var(--accent-red)]/50 bg-[var(--accent-red)]/10 px-3 py-2 text-xs text-[var(--accent-red)]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Input signal exceeds [0 V, {vref.toFixed(1)} V] range — clipped samples are clamped to 0 or {2 ** bits - 1}.</span>
        </div>
      )}

      {/* Main Oscilloscope SVG */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[520px] h-auto" role="img" aria-label="ADC Oscilloscope Plot">
          {/* Quantization gridlines */}
          {Array.from({ length: gridLevels + 1 }).map((_, idx) => {
            const v = (idx / gridLevels) * vref;
            const y = yMap(v);
            return (
              <g key={idx}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="var(--border-subtle)" strokeWidth={idx === 0 || idx === gridLevels ? 1.2 : 0.7} strokeDasharray={idx === 0 || idx === gridLevels ? undefined : '3 3'} />
                {(idx === 0 || idx === gridLevels || idx === Math.floor(gridLevels / 2)) && (
                  <text x={padL - 6} y={y + 3} textAnchor="end" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">
                    {v.toFixed(1)}V
                  </text>
                )}
              </g>
            );
          })}

          {/* Analog waveform */}
          <path d={analogPath} fill="none" stroke="var(--accent-cyan)" strokeWidth={2} opacity={0.85} />

          {/* Quantized staircase */}
          <path d={staircasePath} fill="none" stroke="var(--accent-green)" strokeWidth={2.2} />

          {/* Sample stems, markers, and binary codes */}
          {sim.samples.map((s, idx) => {
            const x = xOf(s.timeSec);
            const yAnalog = yMap(s.analogV);
            const yQuant = yMap(s.quantizedV);
            return (
              <g key={s.index}>
                <line x1={x} y1={yAnalog} x2={x} y2={yQuant} stroke="var(--accent-red)" strokeWidth={1.3} opacity={0.8} />
                <circle
                  cx={x}
                  cy={yAnalog}
                  r={3.2}
                  fill={s.clipped ? 'var(--accent-red)' : 'var(--accent-amber)'}
                  stroke="var(--bg-canvas)"
                  strokeWidth={1}
                />
                {idx % labelStride === 0 && bits <= 6 && (
                  <text
                    x={x}
                    y={Math.max(12, Math.min(yQuant, yAnalog) - 7)}
                    textAnchor="middle"
                    fill="var(--text-secondary)"
                    fontSize="8.5"
                    fontFamily="monospace"
                  >
                    {toBin(s.adcCode, bits)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Axes labels */}
          <text x={W / 2} y={H - 6} textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">
            Time (0.0 s → 1.0 s) — Cyan: Analog Vin | Green: Quantized Staircase | Red stem: Quantization Error
          </text>
        </svg>
      </div>

      {/* Quantization Error Bar & Metrics */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-[var(--text-primary)]">Per-Sample Quantization Error (Vin − Vq)</span>
            <span className="font-mono text-[var(--text-muted)]">1 LSB = {(lsb * 1000).toFixed(2)} mV</span>
          </div>
          <div className="flex items-end gap-1 h-16 px-1 pt-2 border-b border-[var(--border-strong)]">
            {sim.samples.slice(0, 32).map((s) => {
              const err = Math.max(0, Math.min(vref, s.analogV)) - s.quantizedV;
              const pct = lsb > 0 ? Math.min(100, (Math.abs(err) / lsb) * 100) : 0;
              return (
                <div key={s.index} className="flex-1 flex flex-col items-center justify-end h-full" title={`Sample #${s.index}: ${(err * 1000).toFixed(2)} mV`}>
                  <div
                    className="w-full rounded-t bg-[var(--accent-red)]/80 min-h-[2px]"
                    style={{ height: `${Math.max(4, pct)}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)] mt-1">
            <span>Sample 0</span>
            <span>RMS Error: {(sim.rmsQuantizationErrorV * 1000).toFixed(2)} mV</span>
            <span>Sample {Math.min(31, sim.samples.length - 1)}</span>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 overflow-x-auto">
          <div className="text-xs font-semibold text-[var(--text-primary)] mb-1.5">Encoded Digital Output (First 5 Samples)</div>
          <table className="w-full text-[11px] font-mono">
            <thead>
              <tr className="text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                <th className="text-left py-1">#</th>
                <th className="text-right py-1">Vin</th>
                <th className="text-right py-1">Dec</th>
                <th className="text-right py-1">Binary ({bits}b)</th>
              </tr>
            </thead>
            <tbody>
              {sim.samples.slice(0, 5).map((s) => (
                <tr key={s.index} className="border-b border-[var(--border-subtle)]/50 text-[var(--text-primary)]">
                  <td className="py-1 text-[var(--text-muted)]">{s.index}</td>
                  <td className="py-1 text-right">{s.analogV.toFixed(2)}V</td>
                  <td className="py-1 text-right text-[var(--accent-cyan)]">{s.adcCode}</td>
                  <td className="py-1 text-right text-[var(--accent-green)]">{toBin(s.adcCode, bits)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 7.3 — Dual-Convention ADC Calculator
// ============================================================================
const DualConventionAdcLab: React.FC = () => {
  const [vref, setVref] = useState<number>(3.3);
  const [bits, setBits] = useState<number>(12);
  const [vin, setVin] = useState<number>(1.65);

  const result = useMemo(() => calculateAdc(vin, vref, bits), [vin, vref, bits]);

  const handleReset = () => {
    setVref(3.3);
    setBits(12);
    setVin(1.65);
  };

  const maxSliderVin = Number((vref + 0.7).toFixed(2));
  const fillPct = Math.min(100, Math.max(0, (vin / vref) * 100));

  return (
    <SimPanel
      id="lab-7-3"
      title="Lab 7.3 — Dual-Convention ADC Calculator"
      subtitle="Compare the textbook ideal floor convention against Dr. Ehab Elsehely's Lecture 7 full-scale rounded formula."
      badge="Exam Formula"
      onReset={handleReset}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Input Voltage (Vin)</span>
            <span className={`font-mono font-bold tabular-nums ${result.clipped ? 'text-[var(--accent-red)]' : 'text-[var(--accent-cyan)]'}`}>
              {vin.toFixed(2)} V
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={maxSliderVin}
            step={0.01}
            value={vin}
            onChange={(e) => setVin(Number(e.target.value))}
            className="w-full"
          />
          <div className="h-2 rounded-full bg-[var(--bg-surface)] overflow-hidden border border-[var(--border-subtle)]">
            <div
              className={`h-full transition-all ${result.clipped ? 'bg-[var(--accent-red)]' : 'bg-[var(--accent-cyan)]'}`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-[var(--text-muted)]">
            <span>0.00 V</span>
            <span>Vref = {vref.toFixed(1)} V</span>
            <span>{maxSliderVin.toFixed(1)} V</span>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
          <div className="text-xs text-[var(--text-secondary)]">Reference Voltage (Vref)</div>
          <div className="grid grid-cols-4 gap-1.5">
            {[1.2, 2.5, 3.3, 5.0].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setVref(v);
                  if (vin > v + 0.7) setVin(Number((v / 2).toFixed(2)));
                }}
                className={`py-1.5 rounded border text-xs font-mono font-semibold transition cursor-pointer ${
                  vref === v
                    ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {v.toFixed(1)}V
              </button>
            ))}
          </div>
          <div className="text-[11px] font-mono text-[var(--text-muted)]">
            LSB Step = {(result.lsbStep * 1000).toFixed(4)} mV
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Resolution (N bits)</span>
            <span className="font-mono font-bold text-[var(--accent-amber)]">{bits} bits</span>
          </div>
          <input
            type="range"
            min={3}
            max={14}
            step={1}
            value={bits}
            onChange={(e) => setBits(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-[11px] font-mono text-[var(--text-muted)]">
            <span>2^N = {result.levels.toLocaleString()}</span>
            <span>Max = {result.maxCode.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {result.clipped && (
        <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-[var(--accent-red)] bg-[var(--accent-red)]/15 px-4 py-2.5 text-xs font-medium text-[var(--accent-red)]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            <strong>CLIPPING ALERT:</strong> Vin ({vin.toFixed(2)} V) exceeds Vref ({vref.toFixed(1)} V)! Output saturates at maximum code{' '}
            <code className="font-mono font-bold">{result.maxCode}</code> ({result.idealHex}).
          </span>
        </div>
      )}

      {/* Dual Convention Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[var(--accent-cyan)]/40 bg-[var(--bg-elevated)] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-cyan)]">
              Ideal Floor Convention
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">floor(Vin / Vref × 2^N)</span>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono">
            <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">Decimal</div>
              <div className="text-xl font-bold text-[var(--text-primary)] tabular-nums">{result.idealFloorCode}</div>
            </div>
            <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">Hexadecimal</div>
              <div className="text-xl font-bold text-[var(--accent-cyan)] tabular-nums">{result.idealHex}</div>
            </div>
          </div>
          <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] break-all">
            <span className="text-[var(--text-muted)] mr-2">BIN:</span>0b{result.idealBinary}
          </div>
          <div className="flex justify-between text-xs font-mono text-[var(--text-secondary)]">
            <span>Reconstructed: {result.reconstructedIdealV.toFixed(4)} V</span>
            <span>Err: {(result.quantizationErrorV * 1000).toFixed(2)} mV</span>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--accent-amber)]/40 bg-[var(--bg-elevated)] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-amber)]">
              Lecture 7 Convention (Dr. Ehab Elsehely)
            </span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">round(Vin / Vref × (2^N − 1))</span>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono">
            <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">Decimal</div>
              <div className="text-xl font-bold text-[var(--text-primary)] tabular-nums">{result.instructorScaledCode}</div>
            </div>
            <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">Hexadecimal</div>
              <div className="text-xl font-bold text-[var(--accent-amber)] tabular-nums">{result.instructorHex}</div>
            </div>
          </div>
          <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] break-all">
            <span className="text-[var(--text-muted)] mr-2">BIN:</span>0b{result.instructorBinary}
          </div>
          <div className="flex justify-between text-xs font-mono text-[var(--text-secondary)]">
            <span>Reconstructed: {result.reconstructedInstructorV.toFixed(4)} V</span>
            <span>Δ vs Ideal: {result.instructorScaledCode - result.idealFloorCode} LSB</span>
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 7.4 — Virtual Potentiometer (PE3 / AIN0)
// ============================================================================
const VirtualPotentiometerLab: React.FC = () => {
  const [wiperPct, setWiperPct] = useState<number>(50);

  const vref = 3.3;
  const vin = (wiperPct / 100) * vref;
  const adc = useMemo(() => calculateAdc(vin, vref, 12), [vin]);

  // Dial rotation from -135 deg (0%) to +135 deg (100%)
  const angleDeg = -135 + (wiperPct / 100) * 270;

  return (
    <SimPanel
      id="lab-7-4"
      title="Lab 7.4 — Virtual Potentiometer (TM4C123 PE3 / AIN0)"
      subtitle="Turn the potentiometer wiper wired to PE3 (AIN0, Pin 6) and trace the analog voltage through 12-bit ADC0 to the CPU readout."
      badge="TM4C123 ADC0"
      onReset={() => setWiperPct(50)}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Rotary Potentiometer Control */}
        <div className="lg:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 flex flex-col items-center gap-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-cyan)] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" />
            <span>10 kΩ Potentiometer</span>
          </div>
          <svg viewBox="0 0 160 140" className="w-36 h-32" role="img" aria-label="Rotary Potentiometer Knob">
            <circle cx={80} cy={72} r={50} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={3} />
            <circle cx={80} cy={72} r={38} fill="var(--bg-canvas)" stroke="var(--accent-cyan)" strokeWidth={1.8} />
            <g transform={`rotate(${angleDeg} 80 72)`}>
              <line x1={80} y1={72} x2={80} y2={38} stroke="var(--accent-amber)" strokeWidth={4} strokeLinecap="round" />
              <circle cx={80} cy={72} r={6} fill="var(--accent-cyan)" />
            </g>
            <text x={24} y={128} fill="var(--text-muted)" fontSize="10" fontFamily="monospace">GND</text>
            <text x={112} y={128} fill="var(--accent-red)" fontSize="10" fontFamily="monospace">3.3V</text>
          </svg>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={wiperPct}
            onChange={(e) => setWiperPct(Number(e.target.value))}
            className="w-full"
            aria-label="Potentiometer wiper percentage"
          />
          <div className="flex gap-1.5 flex-wrap justify-center">
            {[0, 25, 50, 75, 100].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setWiperPct(p)}
                className={`px-2 py-0.5 text-[11px] font-mono rounded border cursor-pointer ${
                  wiperPct === p
                    ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {p}%
              </button>
            ))}
          </div>
        </div>

        {/* Visual Hardware Signal Path */}
        <div className="lg:col-span-8 space-y-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
            <svg viewBox="0 0 600 130" className="w-full min-w-[460px] h-auto" role="img" aria-label="Potentiometer to TM4C123 PE3 ADC0 Signal Chain">
              {/* Node 1: Potentiometer */}
              <rect x={10} y={24} width={118} height={80} rx={8} fill="var(--bg-surface)" stroke="var(--accent-amber)" strokeWidth={1.6} />
              <text x={69} y={46} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">Pot Wiper</text>
              <text x={69} y={68} textAnchor="middle" fill="var(--accent-amber)" fontSize="14" fontWeight="700" fontFamily="monospace">{vin.toFixed(2)} V</text>
              <text x={69} y={88} textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">{wiperPct}% of 3.3V</text>

              <line x1={128} y1={64} x2={168} y2={64} stroke="var(--accent-amber)" strokeWidth={2.5} />

              {/* Node 2: PE3 Pin 6 */}
              <rect x={168} y={24} width={120} height={80} rx={8} fill="var(--bg-surface)" stroke="var(--accent-cyan)" strokeWidth={1.6} />
              <text x={228} y={46} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">PE3 / AIN0</text>
              <text x={228} y={66} textAnchor="middle" fill="var(--accent-cyan)" fontSize="11" fontFamily="monospace">TM4C Pin 6</text>
              <text x={228} y={86} textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">AMSEL=1, DEN=0</text>

              <line x1={288} y1={64} x2={328} y2={64} stroke="var(--accent-cyan)" strokeWidth={2.5} />

              {/* Node 3: 12-bit ADC0 */}
              <rect x={328} y={24} width={118} height={80} rx={8} fill="var(--bg-surface)" stroke="var(--accent-green)" strokeWidth={1.6} />
              <text x={387} y={46} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700">ADC0 (SS3)</text>
              <text x={387} y={67} textAnchor="middle" fill="var(--accent-green)" fontSize="12" fontWeight="700" fontFamily="monospace">12-bit SAR</text>
              <text x={387} y={86} textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">0..4095</text>

              <line x1={446} y1={64} x2={476} y2={64} stroke="var(--accent-green)" strokeWidth={2.5} />

              {/* Node 4: CPU Readout */}
              <rect x={476} y={24} width={114} height={80} rx={8} fill="var(--accent-cyan-soft)" stroke="var(--accent-cyan)" strokeWidth={1.8} />
              <text x={533} y={44} textAnchor="middle" fill="var(--text-primary)" fontSize="10.5" fontWeight="700">CPU Readout</text>
              <text x={533} y={67} textAnchor="middle" fill="var(--accent-cyan)" fontSize="15" fontWeight="700" fontFamily="monospace">{adc.instructorScaledCode}</text>
              <text x={533} y={87} textAnchor="middle" fill="var(--text-secondary)" fontSize="11" fontFamily="monospace">{adc.instructorHex}</text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-xs">
            <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">ADC0_SSFIFO3_R (Dec)</div>
              <div className="text-base font-bold text-[var(--text-primary)]">{adc.instructorScaledCode} / 4095</div>
            </div>
            <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">12-bit Binary</div>
              <div className="text-sm font-bold text-[var(--accent-green)]">{toBin(adc.instructorScaledCode, 12, 4)}</div>
            </div>
            <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
              <div className="text-[10px] text-[var(--text-muted)]">CPU Reconstructed V</div>
              <div className="text-base font-bold text-[var(--accent-cyan)]">{adc.reconstructedInstructorV.toFixed(3)} V</div>
            </div>
          </div>

          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-code)] text-slate-200 px-3 py-2 font-mono text-[11px] overflow-x-auto">
            <span className="text-cyan-400">uint32_t</span> raw = ADC0_SSFIFO3_R &amp; 0xFFF;{' '}
            <span className="text-slate-400">// {adc.instructorScaledCode} ({adc.instructorHex})</span>
            <br />
            <span className="text-cyan-400">float</span> volts = (raw * 3.3f) / 4095.0f;{' '}
            <span className="text-slate-400">// {adc.reconstructedInstructorV.toFixed(3)} V</span>
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 7.5 — Sampling & Aliasing (Nyquist Lab)
// ============================================================================
const NyquistAliasingLab: React.FC = () => {
  const [signalFreq, setSignalFreq] = useState<number>(9);
  const [sampleRate, setSampleRate] = useState<number>(10);

  const durationSec = 1.0;
  const sim = useMemo(
    () => sampleAnalogWaveform(signalFreq, 1.0, 1.5, sampleRate, 12, 3.3, durationSec),
    [signalFreq, sampleRate],
  );

  // Nyquist strictly requires fs > 2 * f_sig
  const nyquistViolated = sampleRate <= 2 * signalFreq;

  // Signed aliased frequency so sin(2*pi*f_signed*t) matches every sampled point's exact phase
  const kFold = Math.round(signalFreq / sampleRate);
  const signedAliasFreq = signalFreq - kFold * sampleRate;

  const W = 680;
  const H = 230;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (t: number) => padL + (t / durationSec) * plotW;
  const yOf = (v: number) => padT + plotH - ((v - 0.2) / 2.6) * plotH;

  const origPath = sim.continuous
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xOf(pt.timeSec).toFixed(1)} ${yOf(pt.analogV).toFixed(1)}`)
    .join(' ');

  const aliasPath = Array.from({ length: 201 })
    .map((_, i) => {
      const t = (i / 200) * durationSec;
      const v = 1.5 + Math.sin(2 * Math.PI * signedAliasFreq * t);
      return `${i === 0 ? 'M' : 'L'} ${xOf(t).toFixed(1)} ${yOf(v).toFixed(1)}`;
    })
    .join(' ');

  const handleReset = () => {
    setSignalFreq(9);
    setSampleRate(10);
  };

  return (
    <SimPanel
      id="lab-7-5"
      title="Lab 7.5 — Sampling & Aliasing (Nyquist Lab)"
      subtitle="Compare the true analog signal frequency against the sampling rate fs to see how undersampling folds high frequencies into false low-frequency aliases."
      badge="Nyquist Theorem"
      onReset={handleReset}
    >
      <div className="flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          onClick={() => { setSignalFreq(3); setSampleRate(24); }}
          className="px-2.5 py-1 text-xs font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-green)] cursor-pointer"
        >
          Safe: f=3 Hz, fs=24 Hz
        </button>
        <button
          type="button"
          onClick={() => { setSignalFreq(5); setSampleRate(10); }}
          className="px-2.5 py-1 text-xs font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-amber)] cursor-pointer"
        >
          Boundary: f=5 Hz, fs=10 Hz (fs = 2f)
        </button>
        <button
          type="button"
          onClick={() => { setSignalFreq(9); setSampleRate(10); }}
          className="px-2.5 py-1 text-xs font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-red)] cursor-pointer"
        >
          Aliased: f=9 Hz, fs=10 Hz → 1 Hz
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Signal Frequency (f_sig)</span>
            <span className="font-mono font-bold text-[var(--accent-cyan)]">{signalFreq} Hz</span>
          </div>
          <input type="range" min={1} max={25} step={1} value={signalFreq} onChange={(e) => setSignalFreq(Number(e.target.value))} className="w-full" />
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Sampling Frequency (fs)</span>
            <span className="font-mono font-bold text-[var(--accent-green)]">{sampleRate} Hz</span>
          </div>
          <input type="range" min={4} max={40} step={1} value={sampleRate} onChange={(e) => setSampleRate(Number(e.target.value))} className="w-full" />
        </label>
      </div>

      {/* Nyquist Status Banner */}
      <div
        className={`mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-xs ${
          nyquistViolated
            ? 'border-[var(--accent-red)] bg-[var(--accent-red)]/12 text-[var(--accent-red)]'
            : 'border-[var(--accent-green)]/50 bg-[var(--accent-green)]/10 text-[var(--accent-green)]'
        }`}
      >
        <div className="flex items-center gap-2 font-semibold">
          {nyquistViolated ? <AlertTriangle className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
          <span>
            {nyquistViolated
              ? `NYQUIST WARNING: fs (${sampleRate} Hz) ≤ 2 × f_sig (${2 * signalFreq} Hz) — Aliasing occurs!`
              : `Nyquist Satisfied: fs (${sampleRate} Hz) > 2 × f_sig (${2 * signalFreq} Hz)`}
          </span>
        </div>
        <div className="font-mono font-bold">
          Nyquist Limit: {(sampleRate / 2).toFixed(1)} Hz | Reconstructed: {Math.abs(signedAliasFreq).toFixed(1)} Hz
        </div>
      </div>

      {/* SVG Plot */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[500px] h-auto" role="img" aria-label="Nyquist Sampling and Aliasing Plot">
          <line x1={padL} y1={yOf(1.5)} x2={W - padR} y2={yOf(1.5)} stroke="var(--border-subtle)" strokeDasharray="4 4" />
          {/* Original wave */}
          <path d={origPath} fill="none" stroke="var(--accent-cyan)" strokeWidth={1.8} strokeDasharray="5 3" opacity={0.75} />
          {/* Reconstructed / Aliased wave */}
          <path
            d={aliasPath}
            fill="none"
            stroke={nyquistViolated ? 'var(--accent-red)' : 'var(--accent-green)'}
            strokeWidth={2.4}
          />
          {/* Sample points */}
          {sim.samples.map((s) => (
            <circle
              key={s.index}
              cx={xOf(s.timeSec)}
              cy={yOf(s.analogV)}
              r={4}
              fill="var(--accent-amber)"
              stroke="var(--bg-canvas)"
              strokeWidth={1.2}
            />
          ))}
          <text x={W / 2} y={H - 6} textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">
            Dashed Cyan: Original ({signalFreq} Hz) | Solid {nyquistViolated ? 'Red: Aliased' : 'Green: Reconstructed'} ({Math.abs(signedAliasFreq).toFixed(1)} Hz) | Amber Dots: Samples (fs = {sampleRate} Hz)
          </text>
        </svg>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Exported Wrapper
// ============================================================================
export const Lecture07Labs: React.FC<{ onlyLab?: string }> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-6">
      {!onlyLab && (
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
          <Waves className="w-4 h-4 text-[var(--accent-cyan)]" />
          <span>Lecture 7 Interactive Laboratories — Clock Trees, ADC Quantization &amp; Nyquist Sampling</span>
          <Cpu className="w-4 h-4 text-[var(--accent-cyan)] ml-auto" />
        </div>
      )}
      {show('lab-7-1') && <ClockTreeLab />}
      {show('lab-7-2') && <AdcOscilloscopeLab />}
      {show('lab-7-3') && <DualConventionAdcLab />}
      {show('lab-7-4') && <VirtualPotentiometerLab />}
      {show('lab-7-5') && <NyquistAliasingLab />}
    </div>
  );
};
