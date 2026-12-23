import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Radio,
  Terminal,
  Wrench,
  XCircle,
} from 'lucide-react';
import { SimPanel, EquationBox } from '../../../components/simulation/SimPanel';
import {
  simulateI2c,
  simulateSpi,
  simulateUart,
  type I2cOwner,
  type SpiBitOrder,
  type UartParity,
} from '../../../simulation/protocols/protocolsSim';
import { calculateAdc } from '../../../simulation/adc/adcSim';
import { toBin, toHex } from '../../../simulation/core/types';

function parseHexByte(raw: string, fallback: number, max = 0xff): number {
  const cleaned = raw.replace(/^0x/i, '').trim();
  const parsed = Number.parseInt(cleaned, 16);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(0, Math.min(max, parsed));
}

// ============================================================================
// Lab 8.1 — SPI 4-Mode Logic Analyzer
// ============================================================================
const SpiLogicAnalyzerLab: React.FC = () => {
  const [txInput, setTxInput] = useState<string>('A5');
  const [rxInput, setRxInput] = useState<string>('3C');
  const [cpol, setCpol] = useState<0 | 1>(0);
  const [cpha, setCpha] = useState<0 | 1>(0);
  const [bitOrder, setBitOrder] = useState<SpiBitOrder>('MSB');
  const [selectedSs, setSelectedSs] = useState<'SS1' | 'SS2' | 'SS3'>('SS1');

  const txByte = parseHexByte(txInput, 0xa5);
  const rxByte = parseHexByte(rxInput, 0x3c);

  const sim = useMemo(
    () => simulateSpi(txByte, rxByte, cpol, cpha, bitOrder),
    [txByte, rxByte, cpol, cpha, bitOrder],
  );

  const applyAds1118Preset = () => {
    setCpol(0);
    setCpha(1);
    setBitOrder('MSB');
    setSelectedSs('SS1');
    setTxInput('85');
    setRxInput('4E');
  };

  const handleReset = () => {
    setTxInput('A5');
    setRxInput('3C');
    setCpol(0);
    setCpha(0);
    setBitOrder('MSB');
    setSelectedSs('SS1');
  };

  // Build crisp 4-channel SVG waveforms from sim.timeline
  const W = 740;
  const H = 250;
  const labelW = 68;
  const stepW = (W - labelW - 18) / sim.timeline.length;

  const buildWavePath = (values: (0 | 1)[], yHigh: number, yLow: number) => {
    let d = '';
    values.forEach((v, i) => {
      const x0 = labelW + i * stepW;
      const x1 = x0 + stepW;
      const y = v === 1 ? yHigh : yLow;
      if (i === 0) {
        d += `M ${x0.toFixed(1)} ${y} L ${x1.toFixed(1)} ${y}`;
      } else {
        const prevY = values[i - 1] === 1 ? yHigh : yLow;
        if (prevY !== y) d += ` L ${x0.toFixed(1)} ${y}`;
        d += ` L ${x1.toFixed(1)} ${y}`;
      }
    });
    return d;
  };

  const csPath = buildWavePath(sim.timeline.map((s) => s.cs), 26, 52);
  const sckPath = buildWavePath(sim.timeline.map((s) => s.sck), 78, 104);
  const mosiPath = buildWavePath(sim.timeline.map((s) => s.mosi), 132, 158);
  const misoPath = buildWavePath(sim.timeline.map((s) => s.miso), 186, 212);

  return (
    <SimPanel
      id="lab-8-1"
      title="Lab 8.1 — SPI 4-Mode Logic Analyzer"
      subtitle="Inspect full-duplex CS, SCK, MOSI, and MISO waveforms across all 4 SPI clock modes (CPOL/CPHA) and bit orders."
      badge={`SPI Mode ${sim.mode}`}
      onReset={handleReset}
      actions={
        <button
          type="button"
          onClick={applyAds1118Preset}
          className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded border border-[var(--accent-amber)]/60 bg-[var(--accent-amber)]/15 text-[var(--accent-amber)] hover:opacity-90 transition cursor-pointer"
        >
          ADS1118 Mode 1 Preset
        </button>
      }
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">TX Byte (Hex)</span>
          <div className="flex items-center gap-1">
            <span className="font-mono text-xs text-[var(--text-muted)]">0x</span>
            <input
              type="text"
              maxLength={2}
              value={txInput}
              onChange={(e) => setTxInput(e.target.value.toUpperCase())}
              className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-mono text-[var(--text-primary)]"
            />
          </div>
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">RX Byte (Hex)</span>
          <div className="flex items-center gap-1">
            <span className="font-mono text-xs text-[var(--text-muted)]">0x</span>
            <input
              type="text"
              maxLength={2}
              value={rxInput}
              onChange={(e) => setRxInput(e.target.value.toUpperCase())}
              className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-mono text-[var(--text-primary)]"
            />
          </div>
        </label>

        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">CPOL (Idle SCK)</span>
          <div className="grid grid-cols-2 gap-1">
            {([0, 1] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setCpol(v)}
                className={`py-1 rounded text-xs font-mono font-bold border cursor-pointer ${
                  cpol === v
                    ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">CPHA (Phase)</span>
          <div className="grid grid-cols-2 gap-1">
            {([0, 1] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setCpha(v)}
                className={`py-1 rounded text-xs font-mono font-bold border cursor-pointer ${
                  cpha === v
                    ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Bit Order</span>
          <div className="grid grid-cols-2 gap-1">
            {(['MSB', 'LSB'] as SpiBitOrder[]).map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setBitOrder(o)}
                className={`py-1 rounded text-xs font-mono font-bold border cursor-pointer ${
                  bitOrder === o
                    ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Peripheral Select</span>
          <div className="grid grid-cols-3 gap-1">
            {(['SS1', 'SS2', 'SS3'] as const).map((ss) => (
              <button
                key={ss}
                type="button"
                onClick={() => setSelectedSs(ss)}
                className={`py-1 rounded text-[11px] font-mono font-bold border cursor-pointer ${
                  selectedSs === ss
                    ? 'border-[var(--accent-green)] bg-[var(--accent-green)]/15 text-[var(--accent-green)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {ss}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SVG 4-Channel Logic Analyzer */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[600px] h-auto" role="img" aria-label="SPI 4-Channel Logic Analyzer">
          {/* Channel labels */}
          <text x={8} y={43} fill="var(--accent-amber)" fontSize="11" fontWeight="700" fontFamily="monospace">/{selectedSs}</text>
          <text x={8} y={95} fill="var(--accent-cyan)" fontSize="11" fontWeight="700" fontFamily="monospace">SCK</text>
          <text x={8} y={149} fill="var(--accent-green)" fontSize="11" fontWeight="700" fontFamily="monospace">MOSI</text>
          <text x={8} y={203} fill="var(--text-primary)" fontSize="11" fontWeight="700" fontFamily="monospace">MISO</text>

          {/* Sampling edge vertical markers */}
          {sim.timeline.map((st, idx) => {
            if (!st.isSamplePoint) return null;
            const x = labelW + idx * stepW;
            return (
              <g key={st.step}>
                <line x1={x} y1={16} x2={x} y2={224} stroke="var(--accent-cyan)" strokeWidth={1.1} strokeDasharray="3 3" opacity={0.65} />
                <circle cx={x} cy={91} r={3.5} fill="var(--accent-cyan)" />
                <text x={x + stepW * 0.45} y={126} textAnchor="middle" fill="var(--accent-green)" fontSize="10" fontWeight="700" fontFamily="monospace">
                  {st.mosi}
                </text>
                <text x={x + stepW * 0.45} y={180} textAnchor="middle" fill="var(--text-primary)" fontSize="10" fontWeight="700" fontFamily="monospace">
                  {st.miso}
                </text>
              </g>
            );
          })}

          {/* Waveforms */}
          <path d={csPath} fill="none" stroke="var(--accent-amber)" strokeWidth={2.2} />
          <path d={sckPath} fill="none" stroke="var(--accent-cyan)" strokeWidth={2.2} />
          <path d={mosiPath} fill="none" stroke="var(--accent-green)" strokeWidth={2.2} />
          <path d={misoPath} fill="none" stroke="var(--text-primary)" strokeWidth={2.2} />

          <text x={W / 2} y={240} textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">
            Vertical cyan dashed lines = Sampling Edges ({sim.samplingEdge.toUpperCase()} edge) | Shift Edge = {sim.shiftEdge.toUpperCase()}
          </text>
        </svg>
      </div>

      {/* Reconstructed bytes & Mode telemetry */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">Mode Configuration</div>
          <div className="font-bold text-[var(--accent-cyan)] mt-0.5">
            Mode {sim.mode} (CPOL={cpol}, CPHA={cpha})
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">
            Sample on {sim.samplingEdge} edge · {selectedSs} active LOW
          </div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">Reconstructed MOSI (TX)</div>
          <div className="font-bold text-[var(--accent-green)] mt-0.5">
            {toHex(sim.reconstructedTx, 2)} (0b{toBin(sim.reconstructedTx, 8)})
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">Order: {bitOrder}-first</div>
        </div>
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">Reconstructed MISO (RX)</div>
          <div className="font-bold text-[var(--text-primary)] mt-0.5">
            {toHex(sim.reconstructedRx, 2)} (0b{toBin(sim.reconstructedRx, 8)})
          </div>
          <div className="text-[11px] text-[var(--text-secondary)]">Simultaneous full-duplex</div>
        </div>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 8.2 — I2C Transaction Visualizer
// ============================================================================
const OWNER_META: Record<I2cOwner, { label: string; short: string; color: string; bg: string }> = {
  controller: { label: 'Controller', short: 'Ctrl', color: 'var(--accent-cyan)', bg: 'rgba(8, 145, 178, 0.14)' },
  target: { label: 'Target', short: 'Tgt', color: 'var(--accent-green)', bg: 'rgba(16, 185, 129, 0.14)' },
  pullup: { label: 'Pull-Up', short: 'Pull-Up', color: 'var(--accent-amber)', bg: 'rgba(217, 119, 6, 0.14)' },
};

const I2cVisualizerLab: React.FC = () => {
  const [addrInput, setAddrInput] = useState<string>('48');
  const [isRead, setIsRead] = useState<boolean>(false);
  const [dataInput, setDataInput] = useState<string>('5A');
  const [ackAddress, setAckAddress] = useState<boolean>(true);
  const [ackData, setAckData] = useState<boolean>(true);
  const [repeatedStart, setRepeatedStart] = useState<boolean>(false);

  const addr7 = parseHexByte(addrInput, 0x48, 0x7f);
  const dataByte = parseHexByte(dataInput, 0x5a, 0xff);

  const sim = useMemo(
    () => simulateI2c(addr7, isRead, [dataByte], ackAddress, ackData, repeatedStart),
    [addr7, isRead, dataByte, ackAddress, ackData, repeatedStart],
  );

  const handleReset = () => {
    setAddrInput('48');
    setIsRead(false);
    setDataInput('5A');
    setAckAddress(true);
    setAckData(true);
    setRepeatedStart(false);
  };

  const segW = 36;
  const labelW = 48;
  const W = Math.max(660, labelW + sim.segments.length * segW + 16);
  const H = 205;

  return (
    <SimPanel
      id="lab-8-2"
      title="Lab 8.2 — I²C Transaction Visualizer"
      subtitle="Trace START, 7-bit address, R/W bit, ACK/NACK handshakes, data bytes, and STOP with explicit SDA bus ownership."
      badge="2-Wire Open-Drain"
      onReset={handleReset}
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">7-bit Addr (0x00–7F)</span>
          <div className="flex items-center gap-1">
            <span className="font-mono text-xs text-[var(--text-muted)]">0x</span>
            <input
              type="text"
              maxLength={2}
              value={addrInput}
              onChange={(e) => setAddrInput(e.target.value.toUpperCase())}
              className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-mono text-[var(--text-primary)]"
            />
          </div>
        </label>

        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Direction (R/W)</span>
          <div className="grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setIsRead(false)}
              className={`py-1 rounded text-xs font-mono font-bold border cursor-pointer ${
                !isRead
                  ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              W (0)
            </button>
            <button
              type="button"
              onClick={() => setIsRead(true)}
              className={`py-1 rounded text-xs font-mono font-bold border cursor-pointer ${
                isRead
                  ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              R (1)
            </button>
          </div>
        </div>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Data Byte (Hex)</span>
          <div className="flex items-center gap-1">
            <span className="font-mono text-xs text-[var(--text-muted)]">0x</span>
            <input
              type="text"
              maxLength={2}
              value={dataInput}
              onChange={(e) => setDataInput(e.target.value.toUpperCase())}
              className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-mono text-[var(--text-primary)]"
            />
          </div>
        </label>

        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Addr Handshake</span>
          <button
            type="button"
            onClick={() => setAckAddress((a) => !a)}
            className={`w-full py-1 rounded text-xs font-mono font-bold border cursor-pointer ${
              ackAddress
                ? 'border-[var(--accent-green)] bg-[var(--accent-green)]/15 text-[var(--accent-green)]'
                : 'border-[var(--accent-red)] bg-[var(--accent-red)]/15 text-[var(--accent-red)]'
            }`}
          >
            {ackAddress ? 'ACK (0)' : 'NACK (1)'}
          </button>
        </div>

        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Data Handshake</span>
          <button
            type="button"
            onClick={() => setAckData((a) => !a)}
            className={`w-full py-1 rounded text-xs font-mono font-bold border cursor-pointer ${
              ackData
                ? 'border-[var(--accent-green)] bg-[var(--accent-green)]/15 text-[var(--accent-green)]'
                : 'border-[var(--accent-red)] bg-[var(--accent-red)]/15 text-[var(--accent-red)]'
            }`}
          >
            {ackData ? 'ACK (0)' : 'NACK (1)'}
          </button>
        </div>

        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Repeated START</span>
          <button
            type="button"
            onClick={() => setRepeatedStart((r) => !r)}
            className={`w-full py-1 rounded text-xs font-mono font-bold border cursor-pointer ${
              repeatedStart
                ? 'border-[var(--accent-amber)] bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {repeatedStart ? 'Sr Enabled' : 'Off'}
          </button>
        </div>
      </div>

      {/* Owner Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {(['controller', 'target', 'pullup'] as I2cOwner[]).map((owner) => (
            <span key={owner} className="inline-flex items-center gap-1.5 font-mono text-[11px]">
              <span className="w-3 h-3 rounded-sm inline-block" style={{ background: OWNER_META[owner].color }} />
              <span className="text-[var(--text-secondary)]">SDA Owner: <strong>{OWNER_META[owner].label}</strong></span>
            </span>
          ))}
        </div>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          Addr+R/W Byte: <strong className="text-[var(--accent-cyan)]">{toHex(sim.addressByte, 2)}</strong>
          {sim.abortedOnNack && <span className="ml-2 text-[var(--accent-red)] font-bold">· Aborted on NACK</span>}
        </span>
      </div>

      {/* SVG I2C Bus Diagram */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ minWidth: `${W}px` }} className="w-full h-auto" role="img" aria-label="I2C SDA and SCL Waveform">
          <text x={8} y={66} fill="var(--accent-cyan)" fontSize="11" fontWeight="700" fontFamily="monospace">SCL</text>
          <text x={8} y={134} fill="var(--accent-green)" fontSize="11" fontWeight="700" fontFamily="monospace">SDA</text>

          {sim.segments.map((seg, i) => {
            const x0 = labelW + i * segW;
            const xMid = x0 + segW / 2;
            const x1 = x0 + segW;
            const meta = OWNER_META[seg.owner];
            const isDataClock = seg.kind !== 'IDLE' && seg.kind !== 'START' && seg.kind !== 'STOP' && seg.kind !== 'REPEATED_START';
            const sdaY = seg.sda === 1 ? 112 : 146;

            return (
              <g key={seg.index}>
                {/* Owner background column */}
                <rect x={x0} y={12} width={segW - 2} height={178} rx={4} fill={meta.bg} stroke="var(--border-subtle)" strokeWidth={0.6} />

                {/* Top segment label */}
                <text x={xMid - 1} y={26} textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontWeight="700" fontFamily="monospace">
                  {seg.label}
                </text>

                {/* SCL trace */}
                {isDataClock ? (
                  <path
                    d={`M ${x0} 80 L ${x0 + 7} 80 L ${x0 + 7} 48 L ${x1 - 9} 48 L ${x1 - 9} 80 L ${x1} 80`}
                    fill="none"
                    stroke="var(--accent-cyan)"
                    strokeWidth={2}
                  />
                ) : (
                  <line x1={x0} y1={48} x2={x1} y2={48} stroke="var(--accent-cyan)" strokeWidth={2} />
                )}

                {/* SDA trace */}
                {seg.kind === 'START' || seg.kind === 'REPEATED_START' ? (
                  <path d={`M ${x0} 112 L ${xMid} 112 L ${xMid} 146 L ${x1} 146`} fill="none" stroke={meta.color} strokeWidth={2.4} />
                ) : seg.kind === 'STOP' ? (
                  <path d={`M ${x0} 146 L ${xMid} 146 L ${xMid} 112 L ${x1} 112`} fill="none" stroke={meta.color} strokeWidth={2.4} />
                ) : (
                  <line x1={x0} y1={sdaY} x2={x1} y2={sdaY} stroke={meta.color} strokeWidth={2.4} />
                )}

                {/* Bit value */}
                <text x={xMid - 1} y={166} textAnchor="middle" fill="var(--text-primary)" fontSize="9.5" fontFamily="monospace">
                  {seg.sda}
                </text>

                {/* Explicit text owner label */}
                <text x={xMid - 1} y={182} textAnchor="middle" fill={meta.color} fontSize="8" fontWeight="700" fontFamily="monospace">
                  {meta.short}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 8.3 — UART Frame & TM4C123 Baud Calculator
// ============================================================================
const UartFrameBaudLab: React.FC = () => {
  const [baudRate, setBaudRate] = useState<number>(9600);
  const [dataBits, setDataBits] = useState<5 | 6 | 7 | 8>(8);
  const [parity, setParity] = useState<UartParity>('none');
  const [stopBits, setStopBits] = useState<1 | 2>(1);
  const [txHex, setTxHex] = useState<string>('41');
  const [sysClkHz, setSysClkHz] = useState<number>(16_000_000);
  const [baudMismatch, setBaudMismatch] = useState<boolean>(false);

  const txByte = parseHexByte(txHex, 0x41);
  const rxBaudRate = baudMismatch ? Math.round(baudRate * 1.12) : baudRate;

  const sim = useMemo(
    () => simulateUart(txByte, baudRate, dataBits, parity, stopBits, sysClkHz, rxBaudRate),
    [txByte, baudRate, dataBits, parity, stopBits, sysClkHz, rxBaudRate],
  );

  const asciiChar = txByte >= 32 && txByte <= 126 ? String.fromCharCode(txByte) : '·';

  const handleReset = () => {
    setBaudRate(9600);
    setDataBits(8);
    setParity('none');
    setStopBits(1);
    setTxHex('41');
    setSysClkHz(16_000_000);
    setBaudMismatch(false);
  };

  const W = 720;
  const H = 185;
  const padL = 46;
  const padR = 16;
  const bitW = (W - padL - padR) / sim.bits.length;
  const yHigh = 46;
  const yLow = 112;

  const uartPath = sim.bits
    .map((b, i) => {
      const x0 = padL + i * bitW;
      const x1 = x0 + bitW;
      const y = b.level === 1 ? yHigh : yLow;
      if (i === 0) return `M ${x0.toFixed(1)} ${y} L ${x1.toFixed(1)} ${y}`;
      const prevY = sim.bits[i - 1].level === 1 ? yHigh : yLow;
      return `${prevY !== y ? `L ${x0.toFixed(1)} ${y} ` : ''}L ${x1.toFixed(1)} ${y}`;
    })
    .join(' ');

  const kindColor = (kind: string) => {
    if (kind === 'start') return 'var(--accent-red)';
    if (kind === 'stop') return 'var(--accent-green)';
    if (kind === 'parity') return 'var(--accent-amber)';
    if (kind === 'data') return 'var(--accent-cyan)';
    return 'var(--text-muted)';
  };

  return (
    <SimPanel
      id="lab-8-3"
      title="Lab 8.3 — UART Frame & TM4C123 Baud Calculator"
      subtitle="Visualize asynchronous LSB-first UART frames, compute TM4C123 IBRD/FBRD registers, and simulate baud-rate mismatch framing errors."
      badge={`${baudRate} ${dataBits}${parity[0].toUpperCase()}${stopBits}`}
      onReset={handleReset}
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 mb-4">
        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Baud Rate</span>
          <select
            value={baudRate}
            onChange={(e) => setBaudRate(Number(e.target.value))}
            className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs font-mono text-[var(--text-primary)]"
          >
            {[9600, 19200, 115200].map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Data Bits</span>
          <select
            value={dataBits}
            onChange={(e) => setDataBits(Number(e.target.value) as 5 | 6 | 7 | 8)}
            className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs font-mono text-[var(--text-primary)]"
          >
            {[5, 6, 7, 8].map((d) => (
              <option key={d} value={d}>{d} bits</option>
            ))}
          </select>
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Parity</span>
          <select
            value={parity}
            onChange={(e) => setParity(e.target.value as UartParity)}
            className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs font-mono text-[var(--text-primary)]"
          >
            <option value="none">None (N)</option>
            <option value="even">Even (E)</option>
            <option value="odd">Odd (O)</option>
          </select>
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Stop Bits</span>
          <select
            value={stopBits}
            onChange={(e) => setStopBits(Number(e.target.value) as 1 | 2)}
            className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs font-mono text-[var(--text-primary)]"
          >
            <option value={1}>1 bit</option>
            <option value={2}>2 bits</option>
          </select>
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">TX Hex / ASCII</span>
          <div className="flex items-center gap-1">
            <input
              type="text"
              maxLength={2}
              value={txHex}
              onChange={(e) => setTxHex(e.target.value.toUpperCase())}
              className="w-12 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs font-mono text-[var(--text-primary)]"
            />
            <span className="font-mono text-xs font-bold text-[var(--accent-cyan)]">'{asciiChar}'</span>
          </div>
        </label>

        <label className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">SysClk</span>
          <select
            value={sysClkHz}
            onChange={(e) => setSysClkHz(Number(e.target.value))}
            className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-1 text-xs font-mono text-[var(--text-primary)]"
          >
            <option value={16_000_000}>16 MHz</option>
            <option value={80_000_000}>80 MHz</option>
          </select>
        </label>

        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 space-y-1">
          <span className="text-[11px] text-[var(--text-secondary)] block">Baud Mismatch</span>
          <button
            type="button"
            onClick={() => setBaudMismatch((m) => !m)}
            className={`w-full py-1 rounded text-xs font-mono font-bold border cursor-pointer ${
              baudMismatch
                ? 'border-[var(--accent-red)] bg-[var(--accent-red)]/15 text-[var(--accent-red)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {baudMismatch ? '+12% Drift' : 'Matched'}
          </button>
        </div>
      </div>

      {sim.framingError && (
        <div className="mb-3 flex items-center gap-2 rounded border border-[var(--accent-red)] bg-[var(--accent-red)]/12 px-3.5 py-2 text-xs text-[var(--accent-red)]">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            <strong>FRAMING ERROR:</strong> RX baud ({rxBaudRate} bps) drifts ≥ 0.5 bit-time across {sim.totalBits} bits relative to TX ({baudRate} bps), misreading the STOP bit!
          </span>
        </div>
      )}

      {/* SVG UART Frame */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[580px] h-auto" role="img" aria-label="UART Asynchronous Frame Waveform">
          <text x={8} y={50} fill="var(--text-muted)" fontSize="10" fontFamily="monospace">HIGH</text>
          <text x={8} y={116} fill="var(--text-muted)" fontSize="10" fontFamily="monospace">LOW</text>

          {sim.bits.map((b, i) => {
            const x0 = padL + i * bitW;
            const xMid = x0 + bitW / 2;
            const color = kindColor(b.kind);
            return (
              <g key={b.index}>
                <line x1={x0} y1={24} x2={x0} y2={145} stroke="var(--border-subtle)" strokeDasharray="3 3" />
                <text x={xMid} y={20} textAnchor="middle" fill={color} fontSize="10" fontWeight="700" fontFamily="monospace">
                  {b.label}
                </text>
                <text x={xMid} y={136} textAnchor="middle" fill="var(--text-primary)" fontSize="11" fontWeight="700" fontFamily="monospace">
                  {b.level}
                </text>
              </g>
            );
          })}

          <path d={uartPath} fill="none" stroke="var(--accent-cyan)" strokeWidth={2.5} />

          {/* Drifted RX sample markers when baud mismatch is active */}
          {baudMismatch &&
            Array.from({ length: sim.totalBits }).map((_, k) => {
              const rxTime = (k + 0.5) / rxBaudRate;
              const x = padL + bitW + (rxTime / sim.bitDurationSec) * bitW;
              if (x > W - padR) return null;
              return (
                <g key={k}>
                  <line x1={x} y1={34} x2={x} y2={122} stroke="var(--accent-red)" strokeWidth={1.2} strokeDasharray="2 2" />
                  <circle cx={x} cy={79} r={3} fill="var(--accent-red)" />
                </g>
              );
            })}

          <text x={W / 2} y={170} textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">
            Bit Duration: {(sim.bitDurationSec * 1e6).toFixed(2)} µs | Total Frame ({sim.totalBits} bits): {(sim.frameDurationSec * 1e3).toFixed(3)} ms (LSB sent first)
          </text>
        </svg>
      </div>

      {/* TM4C123 Register Calculator */}
      <EquationBox label={`TM4C123GH6PM Baud Divisor Registers (SysClk = ${sysClkHz / 1e6} MHz, Baud = ${baudRate})`}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            BRD = {sysClkHz / 1e6}M / (16 × {baudRate}) = <strong className="text-[var(--accent-cyan)]">{sim.brd.toFixed(4)}</strong>
          </div>
          <div>
            UARTIBRD_R = <strong className="text-[var(--accent-green)]">{sim.ibrd}</strong> · UARTFBRD_R ={' '}
            <strong className="text-[var(--accent-amber)]">{sim.fbrd}</strong>
          </div>
          <div>
            Actual: <strong>{sim.actualBaudRate.toFixed(1)} bps</strong> ({sim.baudErrorPct >= 0 ? '+' : ''}
            {sim.baudErrorPct.toFixed(3)}%)
          </div>
        </div>
      </EquationBox>
    </SimPanel>
  );
};

// ============================================================================
// Lab 8.4 — Protocol Comparison & Scenario Selector
// ============================================================================
interface ScenarioItem {
  id: string;
  title: string;
  fit: 'SPI' | 'I2C' | 'UART';
  summary: string;
  why: string;
  tradeoff: string;
}

const SCENARIOS: ScenarioItem[] = [
  {
    id: 'oled',
    title: 'High-speed OLED / TFT Display',
    fit: 'SPI',
    summary: 'Streaming pixel framebuffers at 10–25 MHz with minimal protocol overhead.',
    why: 'SPI has no address/ACK overhead per byte and supports high clock speeds, enabling smooth display refresh rates.',
    tradeoff: 'Requires 4+ pins (MOSI, SCK, CS, plus D/C) and lacks built-in hardware acknowledgment.',
  },
  {
    id: 'sensors',
    title: '6 Sensors on 2 Wires (IMU, Temp, RTC)',
    fit: 'I2C',
    summary: 'Reading moderate-rate telemetry from multiple ICs on a pin-constrained PCB.',
    why: 'I²C shares just 2 wires (SDA, SCL) across all 6 targets using 7-bit addresses, with built-in ACK/NACK presence detection.',
    tradeoff: 'Half-duplex and slower (typically 100–400 kHz) due to open-drain pull-up rise times.',
  },
  {
    id: 'console',
    title: 'PC Debug Terminal & Bootloader',
    fit: 'UART',
    summary: 'Printing diagnostic logs and receiving CLI commands over a USB-to-Serial bridge.',
    why: 'UART needs only TX/RX (no shared clock wire) and connects directly to standard PC serial terminals.',
    tradeoff: 'Point-to-point only; both sides must agree on baud rate within ~2–3% to avoid framing errors.',
  },
  {
    id: 'adc',
    title: 'External 16-bit ADC (ADS1118)',
    fit: 'SPI',
    summary: 'Simultaneously sending configuration words while clocking out conversion results.',
    why: 'Full-duplex SPI transfers command and ADC data in the same 16 clock cycles with deterministic timing.',
    tradeoff: 'Each additional SPI target requires a dedicated Chip Select (CS) GPIO pin.',
  },
];

const ProtocolComparisonLab: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(SCENARIOS[0].id);
  const scenario = SCENARIOS.find((s) => s.id === selectedId) ?? SCENARIOS[0];

  return (
    <SimPanel
      id="lab-8-4"
      title="Lab 8.4 — Protocol Comparison & Scenario Selector"
      subtitle="Select an embedded design scenario to evaluate SPI, I²C, and UART engineering trade-offs — no single bus is universally best."
      badge="Architecture"
      onReset={() => setSelectedId(SCENARIOS[0].id)}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
        {SCENARIOS.map((sc) => {
          const active = sc.id === selectedId;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSelectedId(sc.id)}
              className={`text-left p-3 rounded-lg border transition cursor-pointer ${
                active
                  ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="text-xs font-bold">{sc.title}</div>
              <div className="text-[11px] text-[var(--text-muted)] mt-1">{sc.summary}</div>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-[var(--accent-cyan)]/40 bg-[var(--bg-elevated)] p-4 mb-4 space-y-1.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-sm font-bold text-[var(--text-primary)]">{scenario.title}</span>
          <span className="px-2.5 py-0.5 text-xs font-mono font-bold rounded bg-[var(--accent-cyan)] text-slate-950">
            Strongest Fit: {scenario.fit}
          </span>
        </div>
        <p className="text-xs text-[var(--text-primary)]">
          <strong>Why:</strong> {scenario.why}
        </p>
        <p className="text-xs text-[var(--text-secondary)]">
          <strong>Key Trade-off:</strong> {scenario.tradeoff}
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
        <table className="w-full text-xs">
          <thead className="bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
            <tr>
              <th className="text-left p-2.5">Property</th>
              <th className={`text-left p-2.5 ${scenario.fit === 'SPI' ? 'text-[var(--accent-cyan)] font-bold' : ''}`}>SPI</th>
              <th className={`text-left p-2.5 ${scenario.fit === 'I2C' ? 'text-[var(--accent-cyan)] font-bold' : ''}`}>I²C</th>
              <th className={`text-left p-2.5 ${scenario.fit === 'UART' ? 'text-[var(--accent-cyan)] font-bold' : ''}`}>UART</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-primary)]">
            <tr>
              <td className="p-2.5 font-semibold text-[var(--text-secondary)]">Signal Wires</td>
              <td className="p-2.5 font-mono">4 + N (CS per target)</td>
              <td className="p-2.5 font-mono">2 (SDA, SCL + pull-ups)</td>
              <td className="p-2.5 font-mono">2 (TX, RX)</td>
            </tr>
            <tr>
              <td className="p-2.5 font-semibold text-[var(--text-secondary)]">Synchronization</td>
              <td className="p-2.5">Synchronous (SCK)</td>
              <td className="p-2.5">Synchronous (SCL)</td>
              <td className="p-2.5">Asynchronous (agreed baud)</td>
            </tr>
            <tr>
              <td className="p-2.5 font-semibold text-[var(--text-secondary)]">Duplex</td>
              <td className="p-2.5">Full-duplex</td>
              <td className="p-2.5">Half-duplex</td>
              <td className="p-2.5">Full-duplex</td>
            </tr>
            <tr>
              <td className="p-2.5 font-semibold text-[var(--text-secondary)]">Typical Speed</td>
              <td className="p-2.5 font-mono">1 – 50+ MHz</td>
              <td className="p-2.5 font-mono">100 kHz – 1 MHz</td>
              <td className="p-2.5 font-mono">9.6 kbps – 1+ Mbps</td>
            </tr>
            <tr>
              <td className="p-2.5 font-semibold text-[var(--text-secondary)]">Built-in ACK</td>
              <td className="p-2.5">No</td>
              <td className="p-2.5">Yes (every byte)</td>
              <td className="p-2.5">Optional parity bit only</td>
            </tr>
          </tbody>
        </table>
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 8.5 — Protocol Waveform Debugger (4 Curated Challenges)
// ============================================================================
interface DebugChallenge {
  id: string;
  title: string;
  prompt: string;
  visualCaption: string;
  diagramType: 'spi-mode3' | 'spi-decode' | 'i2c-nack' | 'uart-parity';
  options: string[];
  correctIndex: number;
  explanation: string;
}

const DEBUG_CHALLENGES: DebugChallenge[] = [
  {
    id: 'ch-1',
    title: 'Challenge 1: Identify the SPI Mode',
    prompt: 'SCK idles HIGH when CS is inactive. Data on MOSI is stable and sampled on the RISING (trailing) edge of SCK. Which SPI mode is this?',
    visualCaption: 'CS=LOW | SCK idle=1 (HIGH) | Sample edge = Rising (2nd edge)',
    diagramType: 'spi-mode3',
    options: ['SPI Mode 0 (CPOL=0, CPHA=0)', 'SPI Mode 1 (CPOL=0, CPHA=1)', 'SPI Mode 2 (CPOL=1, CPHA=0)', 'SPI Mode 3 (CPOL=1, CPHA=1)'],
    correctIndex: 3,
    explanation: 'SCK idling HIGH means CPOL = 1. Sampling on the trailing (rising) edge means CPHA = 1. Together, (CPOL=1, CPHA=1) is SPI Mode 3.',
  },
  {
    id: 'ch-2',
    title: 'Challenge 2: Decode SPI Mode 1 Byte',
    prompt: 'An ADS1118 bus uses SPI Mode 1 (CPOL=0, CPHA=1, MSB-first). The 8 MOSI levels sampled on each FALLING edge of SCK are: 1, 0, 1, 0, 0, 1, 1, 0. What byte was sent?',
    visualCaption: 'Sampled bits (MSB → LSB): 1 0 1 0  0 1 1 0',
    diagramType: 'spi-decode',
    options: ['0x65', '0xA6', '0x59', '0x6A'],
    correctIndex: 1,
    explanation: 'Grouping MSB-first nibbles: 1010₂ = 0xA and 0110₂ = 0x6, giving 0xA6.',
  },
  {
    id: 'ch-3',
    title: 'Challenge 3: Spot the I²C Bus Fault',
    prompt: 'The controller sends START + 7-bit address 0x50 + Write (0). On the 9th SCL clock pulse, SDA stays HIGH (pulled up to 3.3V) and the controller immediately issues STOP. What happened?',
    visualCaption: 'S | 1 0 1 0 0 0 0 | W(0) | 9th clk: SDA = HIGH | P',
    diagramType: 'i2c-nack',
    options: ['Clock stretching by target', 'Address NACK — no target acknowledged 0x50', 'Arbitration loss', 'Repeated START condition'],
    correctIndex: 1,
    explanation: 'In I²C, an ACK requires the target to pull SDA LOW on the 9th clock. SDA remaining HIGH is a NACK, meaning no device at 0x50 responded.',
  },
  {
    id: 'ch-4',
    title: 'Challenge 4: Identify the UART Frame Error',
    prompt: 'A UART receiver configured for 8E1 (8 data bits, Even parity, 1 stop bit) captures: START=0, Data(LSB→MSB)=10000010 (0x41 = "A"), Parity=1, STOP=1. What fault is detected?',
    visualCaption: 'START(0) | D0..D7 = 10000010 (two 1s) | PARITY = 1 | STOP(1)',
    diagramType: 'uart-parity',
    options: ['Parity error (total 1s is odd, expected even)', 'Framing error (invalid STOP bit)', 'Buffer overrun error', 'No error — frame is valid'],
    correctIndex: 0,
    explanation: '0x41 (0100_0001₂) already has two 1-bits (even), so Even Parity requires Parity = 0. Receiving Parity = 1 yields three 1-bits (odd) → Parity Error.',
  },
];

const ProtocolDebuggerLab: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const challenge = DEBUG_CHALLENGES[activeIdx];
  const chosen = answers[challenge.id];
  const isAnswered = chosen !== undefined;
  const isCorrect = chosen === challenge.correctIndex;

  const solvedCount = DEBUG_CHALLENGES.filter((c) => answers[c.id] === c.correctIndex).length;

  return (
    <SimPanel
      id="lab-8-5"
      title="Lab 8.5 — Protocol Waveform Debugger"
      subtitle="Diagnose 4 real-world logic-analyzer captures covering SPI modes, bit decoding, I²C NACKs, and UART parity/framing errors."
      badge={`${solvedCount} / ${DEBUG_CHALLENGES.length} Solved`}
      onReset={() => {
        setAnswers({});
        setActiveIdx(0);
      }}
    >
      <div className="flex flex-wrap gap-2 mb-4">
        {DEBUG_CHALLENGES.map((ch, idx) => {
          const ans = answers[ch.id];
          const ok = ans === ch.correctIndex;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`px-3 py-1.5 rounded text-xs font-mono font-semibold border transition cursor-pointer ${
                activeIdx === idx
                  ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                  : ok
                    ? 'border-[var(--accent-green)]/50 bg-[var(--accent-green)]/10 text-[var(--accent-green)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              #{idx + 1} {ok ? '✓' : ''}
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
          <Wrench className="w-4 h-4 text-[var(--accent-cyan)]" />
          <span>{challenge.title}</span>
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{challenge.prompt}</p>

        {/* Logic capture strip */}
        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-code)] px-3.5 py-2.5 font-mono text-xs text-cyan-300">
          {challenge.visualCaption}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {challenge.options.map((opt, idx) => {
            const selected = chosen === idx;
            const correct = idx === challenge.correctIndex;
            let cls = 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]';
            if (isAnswered) {
              if (correct) cls = 'border-[var(--accent-green)] bg-[var(--accent-green)]/15 text-[var(--accent-green)]';
              else if (selected) cls = 'border-[var(--accent-red)] bg-[var(--accent-red)]/15 text-[var(--accent-red)]';
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [challenge.id]: idx }))}
                className={`text-left px-3 py-2.5 rounded border text-xs font-medium transition cursor-pointer ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={`flex items-start gap-2 rounded border p-3 text-xs ${
              isCorrect
                ? 'border-[var(--accent-green)]/50 bg-[var(--accent-green)]/10 text-[var(--accent-green)]'
                : 'border-[var(--accent-red)]/50 bg-[var(--accent-red)]/10 text-[var(--accent-red)]'
            }`}
          >
            {isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
            <div>
              <strong>{isCorrect ? 'Correct!' : 'Not quite.'}</strong> {challenge.explanation}
            </div>
          </div>
        )}
      </div>
    </SimPanel>
  );
};

// ============================================================================
// Lab 8.6 — ADC0 to UART5 Terminal Project
// ============================================================================
const FIRMWARE_STEPS = [
  {
    label: '1. Port E Clock & Pins',
    code: `SYSCTL_RCGCGPIO_R |= 0x10;   // Enable Port E clock
GPIO_PORTE_AMSEL_R |= 0x08;  // PE3 analog (AIN0)
GPIO_PORTE_AFSEL_R |= 0x38;  // PE3 ADC, PE4/PE5 UART5
GPIO_PORTE_PCTL_R  |= 0x00110000; // U5Rx/U5Tx on PE4/PE5
GPIO_PORTE_DEN_R   |= 0x30;  // Digital enable PE4/PE5 only`,
  },
  {
    label: '2. ADC0 SS3 Setup',
    code: `SYSCTL_RCGCADC_R |= 0x01;    // Enable ADC0 clock
ADC0_ACTSS_R &= ~0x08;       // Disable SS3 during config
ADC0_EMUX_R  &= ~0xF000;     // Software trigger (PSSI)
ADC0_SSMUX3_R = 0;           // Channel AIN0 (PE3)
ADC0_SSCTL3_R = 0x06;        // IE0 + END0
ADC0_ACTSS_R |= 0x08;        // Re-enable SS3`,
  },
  {
    label: '3. UART5 Setup (9600 8N1)',
    code: `SYSCTL_RCGCUART_R |= 0x20;   // Enable UART5 clock
UART5_CTL_R  &= ~0x01;       // Disable UART5
UART5_IBRD_R  = 104;         // 16MHz / (16 * 9600) = 104.1667
UART5_FBRD_R  = 11;          // floor(0.1667 * 64 + 0.5)
UART5_LCRH_R  = 0x70;        // 8-bit, FIFO enabled, 1 stop
UART5_CTL_R   = 0x301;       // Enable UART5, TXE, RXE`,
  },
  {
    label: '4. Main Loop & sprintf',
    code: `ADC0_PSSI_R = 0x08;          // Start SS3 conversion
while((ADC0_RIS_R & 0x08) == 0);
uint32_t raw = ADC0_SSFIFO3_R & 0xFFF;
ADC0_ISC_R = 0x08;           // Clear completion flag
sprintf(buf, "ADC=%4u  V=%1.2fV\\r\\n", raw, (raw*3.3f)/4095.0f);
UART5_WriteString(buf);`,
  },
];

const AdcToUartProjectLab: React.FC = () => {
  const [vin, setVin] = useState<number>(1.65);
  const [autoStream, setAutoStream] = useState<boolean>(false);
  const [fwTab, setFwTab] = useState<number>(3);
  const [logs, setLogs] = useState<string[]>([
    '[UART5 9600 8N1] Connected to TM4C123GH6PM (PE5 TX)',
    'ADC=2048  V=1.65V',
  ]);

  const adc = useMemo(() => calculateAdc(vin, 3.3, 12), [vin]);
  const formattedLine = `ADC=${String(adc.instructorScaledCode).padStart(4, ' ')}  V=${adc.reconstructedInstructorV.toFixed(2)}V`;

  const pushSample = () => {
    setLogs((prev) => [...prev.slice(-11), formattedLine]);
  };

  useEffect(() => {
    if (!autoStream) return;
    const id = window.setInterval(() => {
      setLogs((prev) => [...prev.slice(-11), formattedLine]);
    }, 900);
    return () => window.clearInterval(id);
  }, [autoStream, formattedLine]);

  return (
    <SimPanel
      id="lab-8-6"
      title="Lab 8.6 — End-to-End Project: ADC0 → UART5 Serial Terminal"
      subtitle="Sample a potentiometer on PE3 (AIN0), format the reading with sprintf(), and stream ASCII frames over UART5 (PE5) to a PC terminal."
      badge="Capstone Lab"
      onReset={() => {
        setVin(1.65);
        setAutoStream(false);
        setLogs(['[UART5 9600 8N1] Connected to TM4C123GH6PM (PE5 TX)', 'ADC=2048  V=1.65V']);
      }}
    >
      {/* 4-stage live pipeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4 font-mono text-xs">
        <div className="rounded border border-[var(--accent-amber)]/50 bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">1. Potentiometer (PE3)</div>
          <div className="text-base font-bold text-[var(--accent-amber)] mt-0.5">{vin.toFixed(2)} V</div>
        </div>
        <div className="rounded border border-[var(--accent-cyan)]/50 bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">2. ADC0 SS3 (12-bit)</div>
          <div className="text-base font-bold text-[var(--accent-cyan)] mt-0.5">
            {adc.instructorScaledCode} ({adc.instructorHex})
          </div>
        </div>
        <div className="rounded border border-[var(--accent-green)]/50 bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">3. Firmware sprintf()</div>
          <div className="text-xs font-bold text-[var(--accent-green)] mt-1 truncate">"{formattedLine}"</div>
        </div>
        <div className="rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">4. UART5 TX (PE5)</div>
          <div className="text-xs font-bold text-[var(--text-primary)] mt-1">9600 8N1 · IBRD=104, FBRD=11</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Controls + Firmware Walkthrough */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 space-y-3">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-[var(--text-primary)]">Potentiometer Input (PE3 / AIN0)</span>
              <span className="font-mono font-bold text-[var(--accent-cyan)]">{vin.toFixed(2)} V</span>
            </div>
            <input
              type="range"
              min={0}
              max={3.3}
              step={0.01}
              value={vin}
              onChange={(e) => setVin(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={pushSample}
                className="px-3 py-1.5 text-xs font-semibold rounded bg-[var(--accent-cyan)] text-slate-950 hover:opacity-90 cursor-pointer"
              >
                Send Sample to UART5
              </button>
              <button
                type="button"
                onClick={() => setAutoStream((s) => !s)}
                className={`px-3 py-1.5 text-xs font-semibold rounded border cursor-pointer ${
                  autoStream
                    ? 'border-[var(--accent-green)] bg-[var(--accent-green)]/15 text-[var(--accent-green)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {autoStream ? 'Stop Auto-Stream' : 'Auto-Stream (1 Hz)'}
              </button>
              <button
                type="button"
                onClick={() => setLogs(['[UART5 9600 8N1] Terminal cleared.'])}
                className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Step-by-step firmware tabs */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {FIRMWARE_STEPS.map((st, idx) => (
                <button
                  key={st.label}
                  type="button"
                  onClick={() => setFwTab(idx)}
                  className={`px-2 py-1 text-[11px] font-mono rounded border cursor-pointer ${
                    fwTab === idx
                      ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
            <pre className="rounded bg-[var(--bg-code)] text-slate-200 p-3 text-[11px] font-mono overflow-x-auto leading-relaxed">
              {FIRMWARE_STEPS[fwTab].code}
            </pre>
          </div>
        </div>

        {/* Virtual PC Serial Terminal */}
        <div className="lg:col-span-6 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-code)] flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-700 bg-slate-900/90 text-xs font-mono text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span>PC Serial Terminal — COM4 @ 9600 8N1</span>
            </span>
            <span className="text-[10px] text-emerald-400">{autoStream ? '● STREAMING' : '● READY'}</span>
          </div>
          <div className="p-3 font-mono text-xs text-emerald-300 space-y-1 min-h-[210px] max-h-[260px] overflow-y-auto">
            {logs.map((line, i) => (
              <div key={i} className={line.startsWith('[') ? 'text-slate-400' : 'text-emerald-300'}>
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
// Exported Wrapper
// ============================================================================
export const Lecture08Labs: React.FC<{ onlyLab?: string }> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-6">
      {!onlyLab && (
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
          <Radio className="w-4 h-4 text-[var(--accent-cyan)]" />
          <span>Lecture 8 Interactive Laboratories — SPI, I²C, UART &amp; ADC-to-UART Telemetry</span>
          <Cpu className="w-4 h-4 text-[var(--accent-cyan)] ml-auto" />
        </div>
      )}
      {show('lab-8-1') && <SpiLogicAnalyzerLab />}
      {show('lab-8-2') && <I2cVisualizerLab />}
      {show('lab-8-3') && <UartFrameBaudLab />}
      {show('lab-8-4') && <ProtocolComparisonLab />}
      {show('lab-8-5') && <ProtocolDebuggerLab />}
      {show('lab-8-6') && <AdcToUartProjectLab />}
    </div>
  );
};
