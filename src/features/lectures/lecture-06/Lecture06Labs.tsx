import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Binary, Cpu, HardDrive, Layers, MemoryStick } from 'lucide-react';
import { toBin, toHex } from '../../../simulation/core/types';
import {
  calculateAddressSpace,
  calculateGpioAddress,
  lookupMemoryRegion,
  manipulateRegister,
  TM4C_GPIO_REGISTER_OFFSETS,
  type GpioBusType,
  type GpioPortLetter,
  type RegisterBitOp,
} from '../../../simulation/memory/memorySim';
import { RegisterViewer } from '../../../components/registers/RegisterViewer';
import { EquationBox, PlaybackControls, SimPanel } from '../../../components/simulation/SimPanel';

// --- Lab 6.1: Address Bus Calculator ---
const Lab61AddressBus: React.FC = () => {
  const [addressBits, setAddressBits] = useState<number>(32);
  const [wordSize, setWordSize] = useState<number>(1);

  const result = useMemo(
    () => calculateAddressSpace(addressBits, wordSize),
    [addressBits, wordSize],
  );

  return (
    <SimPanel
      id="lab-6-1"
      title="Lab 6.1 — Address Bus & Memory Capacity Calculator"
      subtitle="Adjust address bus width (8–32 bits) and word size (1, 2, or 4 bytes) to compute 2^n addressable locations and total capacity."
      badge="Lecture 6 · Address Space"
      onReset={() => {
        setAddressBits(32);
        setWordSize(1);
      }}
    >
      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <div className="space-y-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-[var(--text-primary)]">Address Bus Width (n bits)</span>
              <span className="font-mono text-[var(--accent-cyan)]">{addressBits}-bit</span>
            </div>
            <input
              type="range"
              min={8}
              max={32}
              step={1}
              value={addressBits}
              onChange={(e) => setAddressBits(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[8, 12, 16, 20, 24, 32].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setAddressBits(b)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono border cursor-pointer ${
                    addressBits === b
                      ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)] font-bold'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {b}-bit
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-[var(--text-primary)] mb-1.5">
              Word Size (Bytes per Addressable Location)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 4].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWordSize(w)}
                  className={`py-2 rounded text-xs font-mono font-semibold border transition cursor-pointer ${
                    wordSize === w
                      ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]'
                  }`}
                >
                  {w} {w === 1 ? 'Byte (8b)' : w === 2 ? 'Bytes (16b)' : 'Bytes (32b)'}
                </button>
              ))}
            </div>
          </div>

          <EquationBox label="Capacity Formula">
            2<sup>{addressBits}</sup> locations × {wordSize} B = {result.formattedSize}
          </EquationBox>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <div className="text-[11px] text-[var(--text-muted)] uppercase font-semibold">
              Addressable Locations
            </div>
            <div className="font-mono text-base font-bold text-[var(--text-primary)] mt-1 break-all">
              {result.locations.toLocaleString()}
            </div>
            <div className="font-mono text-[11px] text-[var(--accent-cyan)]">
              2^{result.addressBits}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <div className="text-[11px] text-[var(--text-muted)] uppercase font-semibold">
              Formatted Capacity (IEC)
            </div>
            <div className="font-mono text-xl font-bold text-[var(--accent-green)] mt-1">
              {result.formattedSize}
            </div>
            <div className="font-mono text-[11px] text-[var(--text-muted)]">
              {result.totalBytes.toLocaleString()} B
            </div>
          </div>

          <div className="col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <div className="text-[11px] text-[var(--text-muted)] uppercase font-semibold">
              Valid Address Range
            </div>
            <div className="font-mono text-sm font-bold text-[var(--accent-cyan)] mt-1">
              0x{'0'.repeat(Math.max(2, Math.ceil(addressBits / 4)))} — {result.maxAddressHex}
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              ARM Cortex-M4 uses a 32-bit byte-addressable bus (wordSize = 1 B), providing a flat 4
              GiB address space from 0x00000000 to 0xFFFFFFFF.
            </p>
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// --- Lab 6.2: Cortex-M4 Memory Map Explorer ---
const MEMORY_SEGMENTS = [
  { id: 'ppb', label: 'PPB (Core Peripherals)', range: '0xE0000000–0xFFFFFFFF', size: '512 MB', sample: 0xe000e100, color: 'bg-rose-500/20 border-rose-500/50 text-rose-400' },
  { id: 'external_device', label: 'External Device', range: '0xA0000000–0xDFFFFFFF', size: '1 GB', sample: 0xa0000000, color: 'bg-slate-500/20 border-slate-500/50 text-slate-400' },
  { id: 'external_ram', label: 'External RAM', range: '0x60000000–0x9FFFFFFF', size: '1 GB', sample: 0x60000000, color: 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400' },
  { id: 'peripherals', label: 'Peripherals (GPIO/UART/...)', range: '0x40000000–0x5FFFFFFF', size: '512 MB', sample: 0x400253fc, color: 'bg-amber-500/20 border-amber-500/50 text-amber-400' },
  { id: 'sram', label: 'SRAM (Stack, Heap, Globals)', range: '0x20000000–0x3FFFFFFF', size: '512 MB', sample: 0x20007ff0, color: 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' },
  { id: 'code', label: 'Code / Flash Memory', range: '0x00000000–0x1FFFFFFF', size: '512 MB', sample: 0x00000004, color: 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' },
] as const;

const Lab62MemoryMap: React.FC = () => {
  const [hexInput, setHexInput] = useState<string>('0x400253FC');

  const parsedAddress = useMemo(() => {
    const cleaned = hexInput.trim().replace(/^0x/i, '');
    if (!/^[0-9a-fA-F]{1,8}$/.test(cleaned)) return null;
    return parseInt(cleaned, 16) >>> 0;
  }, [hexInput]);

  const region = useMemo(
    () => (parsedAddress !== null ? lookupMemoryRegion(parsedAddress) : null),
    [parsedAddress],
  );

  return (
    <SimPanel
      id="lab-6-2"
      title="Lab 6.2 — ARM Cortex-M4 4 GB Memory Map Explorer"
      subtitle="Click any region in the stacked 4 GB architectural memory map or enter a 32-bit hex address to resolve its region and offset."
      badge="Lecture 6 · Memory Map"
      onReset={() => setHexInput('0x400253FC')}
    >
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Stacked 4 GB Region Bar */}
        <div className="lg:col-span-6 space-y-1.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
            4 GB Unified Address Space (High → Low)
          </div>
          {MEMORY_SEGMENTS.map((seg) => {
            const isActive = region?.id === seg.id;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => setHexInput(toHex(seg.sample, 8))}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded border text-left transition cursor-pointer ${
                  isActive
                    ? `${seg.color} ring-2 ring-[var(--accent-cyan)] font-bold`
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold">{seg.label}</div>
                  <div className="font-mono text-[11px] opacity-80">{seg.range}</div>
                </div>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  {seg.size}
                </span>
              </button>
            );
          })}
        </div>

        {/* Hex Address Lookup Panel */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              Lookup 32-Bit Hex Address (0x00000000 – 0xFFFFFFFF)
            </label>
            <input
              type="text"
              value={hexInput}
              onChange={(e) => setHexInput(e.target.value)}
              placeholder="0x400253FC"
              className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-cyan)]"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Reset Vector', addr: '0x00000004' },
                { label: 'SRAM Top', addr: '0x20007FF0' },
                { label: 'Port F DATA', addr: '0x400253FC' },
                { label: 'SysCtl RCGC', addr: '0x400FE608' },
                { label: 'NVIC ISER0', addr: '0xE000E100' },
              ].map((ex) => (
                <button
                  key={ex.addr}
                  type="button"
                  onClick={() => setHexInput(ex.addr)}
                  className="px-2 py-1 rounded text-[11px] font-mono border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          {region ? (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-[var(--accent-cyan)]" />
                  {region.name}
                </span>
                <span className="font-mono text-xs font-bold text-[var(--accent-cyan)]">
                  {region.addressHex}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {region.description}
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
                <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                  <div className="text-[10px] text-[var(--text-muted)]">Region Range</div>
                  <div className="text-[var(--text-primary)]">
                    {region.startHex} – {region.endHex}
                  </div>
                </div>
                <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-2">
                  <div className="text-[10px] text-[var(--text-muted)]">Offset in Region</div>
                  <div className="text-[var(--accent-green)]">
                    +{toHex(region.offsetInRegion, 8)}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs font-mono text-[var(--accent-red)]">
              Enter a valid 32-bit hexadecimal address (up to 8 hex digits).
            </div>
          )}
        </div>
      </div>
    </SimPanel>
  );
};

// --- Lab 6.3: Memory-Mapped GPIO (APB vs AHB) ---
const PORTS: GpioPortLetter[] = ['A', 'B', 'C', 'D', 'E', 'F'];
const GPIO_REG_NAMES = Object.keys(TM4C_GPIO_REGISTER_OFFSETS);

const Lab63MemoryMappedGpio: React.FC = () => {
  const [port, setPort] = useState<GpioPortLetter>('F');
  const [bus, setBus] = useState<GpioBusType>('APB');
  const [regName, setRegName] = useState<string>('GPIODIR');

  const apbRes = useMemo(() => calculateGpioAddress(port, 'APB', regName), [port, regName]);
  const ahbRes = useMemo(() => calculateGpioAddress(port, 'AHB', regName), [port, regName]);
  const active = bus === 'APB' ? apbRes : ahbRes;

  return (
    <SimPanel
      id="lab-6-3"
      title="Lab 6.3 — Memory-Mapped GPIO Address Calculator (APB vs AHB)"
      subtitle="Select any TM4C123GH6PM GPIO Port (A–F), bus aperture (APB or AHB), and register to compute Base + Offset = Physical Address."
      badge="Lecture 6 · MMIO"
      onReset={() => {
        setPort('F');
        setBus('APB');
        setRegName('GPIODIR');
      }}
    >
      <div className="grid md:grid-cols-3 gap-4 mb-4">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-xs font-semibold text-[var(--text-secondary)] mb-2">1. GPIO Port</div>
          <div className="grid grid-cols-6 gap-1">
            {PORTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPort(p)}
                className={`py-1.5 rounded font-mono text-xs font-bold border cursor-pointer ${
                  port === p
                    ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-xs font-semibold text-[var(--text-secondary)] mb-2">2. Bus Aperture</div>
          <div className="grid grid-cols-2 gap-2">
            {(['APB', 'AHB'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBus(b)}
                className={`py-1.5 rounded font-mono text-xs font-bold border cursor-pointer ${
                  bus === b
                    ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)]'
                }`}
              >
                {b} {b === 'APB' ? '(Legacy)' : '(Fast)'}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <div className="text-xs font-semibold text-[var(--text-secondary)] mb-2">3. Register</div>
          <select
            value={regName}
            onChange={(e) => setRegName(e.target.value)}
            className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)]"
          >
            {GPIO_REG_NAMES.map((r) => (
              <option key={r} value={r}>
                {r} (+0x{TM4C_GPIO_REGISTER_OFFSETS[r].toString(16).toUpperCase().padStart(3, '0')})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Physical Address Formula */}
      <EquationBox label="TM4C123GH6PM Physical Address Calculation">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            Base ({bus} Port {port}): <strong>{active.baseHex}</strong>
          </span>
          <span>+</span>
          <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            Offset ({active.registerName}): <strong>{active.offsetHex}</strong>
          </span>
          <ArrowRight className="w-4 h-4 text-[var(--accent-cyan)]" />
          <span className="px-2.5 py-0.5 rounded bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] font-bold">
            {active.addressHex}
          </span>
        </div>
      </EquationBox>

      {/* C Pointer Macro + APB vs AHB Comparison */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3 font-mono text-xs text-slate-200 overflow-x-auto">
          <div className="text-[11px] text-slate-400 mb-1">// Standard TM4C123 Header Macro</div>
          <div className="text-cyan-300">
            #define {active.cMacro} (*((volatile uint32_t *){active.addressHex}))
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 font-mono text-xs space-y-1.5">
          <div className="text-[11px] font-sans font-semibold text-[var(--text-secondary)]">
            APB vs AHB Aperture Comparison (Port {port} · {regName})
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-muted)]">APB (default):</span>
            <span className="text-[var(--text-primary)]">
              {apbRes.baseHex} + {apbRes.offsetHex} = <strong>{apbRes.addressHex}</strong>
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-muted)]">AHB (GPIOHBCTL):</span>
            <span className="text-[var(--accent-cyan)]">
              {ahbRes.baseHex} + {ahbRes.offsetHex} = <strong>{ahbRes.addressHex}</strong>
            </span>
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// --- Lab 6.4: Stack & Function Call Visualizer ---
interface StackFrameSlot {
  address: string;
  label: string;
  value: string;
  active: boolean;
}

interface CallTraceStep {
  title: string;
  activeLine: number;
  explanation: string;
  regs: { R0: string; R1: string; R2: string; R3: string; SP: string; LR: string; PC: string };
  changed: string[];
  stack: StackFrameSlot[];
}

const CALL_CODE = `int some_function(int a, int b) {
  int sum = a + b;            // R0 = R0 + R1
  return sum;                 // Result stays in R0
}                             // POP {R4, PC} restores caller

int main(void) {
  int x = 5, y = 3;           // R0 = 5, R1 = 3
  int res = some_function(x, y); // BL some_function
  while (1) {}                // Returned! R0 = 8
}`;

const CALL_STEPS: CallTraceStep[] = [
  {
    title: '1. Entry to main()',
    activeLine: 7,
    explanation:
      'main() initializes local arguments x = 5 and y = 3 into R0 and R1 per the ARM AAPCS calling convention. SP points to the top of SRAM (0x20008000).',
    regs: { R0: '0x00000005', R1: '0x00000003', R2: '0x00000000', R3: '0x00000000', SP: '0x20008000', LR: '0xFFFFFFFF', PC: '0x00000400' },
    changed: ['R0', 'R1', 'PC'],
    stack: [
      { address: '0x20007FFC', label: '(free)', value: '--------', active: false },
      { address: '0x20007FF8', label: '(free)', value: '--------', active: false },
      { address: '0x20007FF4', label: '(free)', value: '--------', active: false },
    ],
  },
  {
    title: '2. BL some_function (Branch with Link)',
    activeLine: 8,
    explanation:
      'Executing BL some_function automatically saves the return address (0x00000408) into LR (R14) and jumps PC (R15) to some_function (0x00000380).',
    regs: { R0: '0x00000005', R1: '0x00000003', R2: '0x00000000', R3: '0x00000000', SP: '0x20008000', LR: '0x00000408', PC: '0x00000380' },
    changed: ['LR', 'PC'],
    stack: [
      { address: '0x20007FFC', label: '(free)', value: '--------', active: false },
      { address: '0x20007FF8', label: '(free)', value: '--------', active: false },
      { address: '0x20007FF4', label: '(free)', value: '--------', active: false },
    ],
  },
  {
    title: '3. Function Prologue: PUSH {LR, R4}',
    activeLine: 1,
    explanation:
      'Cortex-M4 uses a Full Descending Stack: SP decrements by 8 bytes (0x20008000 → 0x20007FF8) and pushes LR and callee-saved R4 onto SRAM.',
    regs: { R0: '0x00000005', R1: '0x00000003', R2: '0x00000000', R3: '0x00000000', SP: '0x20007FF8', LR: '0x00000408', PC: '0x00000384' },
    changed: ['SP', 'PC'],
    stack: [
      { address: '0x20007FFC', label: 'Saved LR', value: '0x00000408', active: true },
      { address: '0x20007FF8', label: 'Saved R4 (SP→)', value: '0x00000000', active: true },
      { address: '0x20007FF4', label: '(free)', value: '--------', active: false },
    ],
  },
  {
    title: '4. Execute Body: sum = a + b',
    activeLine: 2,
    explanation:
      'ADD R2, R0, R1 computes 5 + 3 = 8 and stores the local variable sum on the stack frame (SP → 0x20007FF4).',
    regs: { R0: '0x00000005', R1: '0x00000003', R2: '0x00000008', R3: '0x00000000', SP: '0x20007FF4', LR: '0x00000408', PC: '0x00000388' },
    changed: ['R2', 'SP', 'PC'],
    stack: [
      { address: '0x20007FFC', label: 'Saved LR', value: '0x00000408', active: true },
      { address: '0x20007FF8', label: 'Saved R4', value: '0x00000000', active: true },
      { address: '0x20007FF4', label: 'Local sum (SP→)', value: '0x00000008', active: true },
    ],
  },
  {
    title: '5. Prepare Return Value in R0',
    activeLine: 3,
    explanation:
      'MOV R0, R2 places the return value (8) into R0 (the AAPCS return register) and releases the local variable slot (SP → 0x20007FF8).',
    regs: { R0: '0x00000008', R1: '0x00000003', R2: '0x00000008', R3: '0x00000000', SP: '0x20007FF8', LR: '0x00000408', PC: '0x0000038C' },
    changed: ['R0', 'SP', 'PC'],
    stack: [
      { address: '0x20007FFC', label: 'Saved LR', value: '0x00000408', active: true },
      { address: '0x20007FF8', label: 'Saved R4 (SP→)', value: '0x00000000', active: true },
      { address: '0x20007FF4', label: '(popped)', value: '0x00000008', active: false },
    ],
  },
  {
    title: '6. Function Epilogue: POP {R4, PC}',
    activeLine: 9,
    explanation:
      'POP restores R4 and loads the saved LR directly into PC (0x00000408), returning execution to main() with SP restored to 0x20008000 and res = R0 = 8!',
    regs: { R0: '0x00000008', R1: '0x00000003', R2: '0x00000008', R3: '0x00000000', SP: '0x20008000', LR: '0x00000408', PC: '0x00000408' },
    changed: ['SP', 'PC'],
    stack: [
      { address: '0x20007FFC', label: '(popped LR)', value: '0x00000408', active: false },
      { address: '0x20007FF8', label: '(popped R4)', value: '0x00000000', active: false },
      { address: '0x20007FF4', label: '(free)', value: '--------', active: false },
    ],
  },
];

const Lab64StackVisualizer: React.FC = () => {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const step = CALL_STEPS[stepIdx];
  const codeLines = CALL_CODE.split('\n');

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= CALL_STEPS.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((s) => Math.min(s + 1, CALL_STEPS.length - 1));
    }, 1500 / speed);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIdx, speed]);

  return (
    <SimPanel
      id="lab-6-4"
      title="Lab 6.4 — Stack & Function Call Visualizer (main → some_function)"
      subtitle="Trace R0–R3, SP (R13), LR (R14), PC (R15), and descending SRAM stack push/pop frames step by step."
      badge="Lecture 6 · Stack & AAPCS"
      onReset={() => {
        setIsPlaying(false);
        setStepIdx(0);
      }}
    >
      <div className="mb-4">
        <PlaybackControls
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onStepBack={() => {
            setIsPlaying(false);
            setStepIdx((s) => Math.max(0, s - 1));
          }}
          onStepForward={() => {
            setIsPlaying(false);
            setStepIdx((s) => Math.min(CALL_STEPS.length - 1, s + 1));
          }}
          onReset={() => {
            setIsPlaying(false);
            setStepIdx(0);
          }}
          canStepBack={stepIdx > 0}
          canStepForward={stepIdx < CALL_STEPS.length - 1}
          speed={speed}
          onSpeedChange={setSpeed}
          stepLabel={`Step ${stepIdx + 1}/${CALL_STEPS.length}`}
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-4 items-start">
        {/* C Code */}
        <div className="lg:col-span-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3 overflow-x-auto">
          <div className="text-[11px] font-mono text-slate-400 mb-2">Call Trace Source</div>
          <pre className="text-xs leading-6 font-mono text-slate-200">
            {codeLines.map((line, i) => {
              const lineNum = i + 1;
              const isActive = step.activeLine === lineNum;
              return (
                <div
                  key={lineNum}
                  className={`flex px-1.5 rounded ${isActive ? 'bg-cyan-500/25 text-cyan-100 font-bold' : ''}`}
                >
                  <span className="w-6 shrink-0 text-slate-500 select-none">{lineNum}</span>
                  <span className="whitespace-pre">{line || ' '}</span>
                </div>
              );
            })}
          </pre>
        </div>

        {/* Core Registers */}
        <div className="lg:col-span-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1.5">
          <div className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5 mb-2">
            <Cpu className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
            CPU Registers
          </div>
          {Object.entries(step.regs).map(([name, val]) => {
            const isChanged = step.changed.includes(name);
            return (
              <div
                key={name}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded border font-mono text-xs transition ${
                  isChanged
                    ? 'bg-[var(--accent-cyan-soft)] border-[var(--accent-cyan)] font-bold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                }`}
              >
                <span className="text-[var(--text-secondary)]">
                  {name === 'SP' ? 'SP (R13)' : name === 'LR' ? 'LR (R14)' : name === 'PC' ? 'PC (R15)' : name}
                </span>
                <span className="text-[var(--accent-cyan)]">{val}</span>
              </div>
            );
          })}
        </div>

        {/* Descending SRAM Stack */}
        <div className="lg:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
          <div className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
            SRAM Stack (Full Descending ↓)
          </div>
          <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)] flex justify-between">
            <span>0x20008000</span>
            <span>Top of SRAM (Initial SP)</span>
          </div>
          {step.stack.map((slot) => (
            <div
              key={slot.address}
              className={`rounded border px-2.5 py-2 font-mono text-xs transition ${
                slot.active
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-[var(--text-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)] opacity-65'
              }`}
            >
              <div className="flex justify-between text-[11px]">
                <span className="text-[var(--accent-cyan)]">{slot.address}</span>
                <span className="font-semibold">{slot.label}</span>
              </div>
              <div className="text-right font-bold mt-0.5">{slot.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
        <div className="text-xs font-bold text-[var(--accent-cyan)] mb-1">{step.title}</div>
        <p className="text-xs text-[var(--text-primary)] leading-relaxed">{step.explanation}</p>
      </div>
    </SimPanel>
  );
};

// --- Lab 6.5: 32-Bit Register Bit Manipulation ---
const BIT_OPS: Array<{ op: RegisterBitOp; label: string; syntax: string }> = [
  { op: 'set', label: 'Set Bits', syntax: '|=' },
  { op: 'clear', label: 'Clear Bits', syntax: '&= ~' },
  { op: 'toggle', label: 'Toggle Bits', syntax: '^=' },
  { op: 'mask', label: 'Mask Bits', syntax: '&=' },
  { op: 'shl', label: 'Shift Left', syntax: '<<=' },
  { op: 'shr', label: 'Shift Right', syntax: '>>=' },
];

const Lab65BitManipulation: React.FC = () => {
  const [regValue, setRegValue] = useState<number>(0x00000012);
  const [op, setOp] = useState<RegisterBitOp>('set');
  const [operandHex, setOperandHex] = useState<string>('0x0000000E');
  const [shiftAmount, setShiftAmount] = useState<number>(2);

  const isShift = op === 'shl' || op === 'shr';

  const parsedOperand = useMemo(() => {
    if (isShift) return shiftAmount;
    const cleaned = operandHex.trim().replace(/^0x/i, '');
    if (!/^[0-9a-fA-F]{1,8}$/.test(cleaned)) return 0;
    return parseInt(cleaned, 16) >>> 0;
  }, [isShift, shiftAmount, operandHex]);

  const preview = useMemo(
    () => manipulateRegister(regValue, op, parsedOperand, 'GPIO_PORTF_DATA_R'),
    [regValue, op, parsedOperand],
  );

  const toggleCurrentBit = (bit: number) => {
    setRegValue((prev) => (prev ^ (1 << bit)) >>> 0);
  };

  return (
    <SimPanel
      id="lab-6-5"
      title="Lab 6.5 — 32-Bit Register Bit Manipulation Workbench"
      subtitle="Experiment with Set (|=), Clear (&= ~), Toggle (^=), Mask (&=), and Shift operations on a 32-bit hardware register with live bit diff."
      badge="Lecture 6 · Bitwise C"
      onReset={() => {
        setRegValue(0x00000012);
        setOp('set');
        setOperandHex('0x0000000E');
        setShiftAmount(2);
      }}
    >
      {/* Operation Controls */}
      <div className="flex flex-wrap gap-2 mb-4">
        {BIT_OPS.map((item) => (
          <button
            key={item.op}
            type="button"
            onClick={() => setOp(item.op)}
            className={`px-3 py-1.5 rounded text-xs font-mono font-semibold border transition cursor-pointer ${
              op === item.op
                ? 'bg-[var(--accent-cyan)] text-slate-950 border-[var(--accent-cyan)]'
                : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--accent-cyan)]'
            }`}
          >
            {item.label} ({item.syntax})
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-12 gap-3 mb-4 items-end">
        <div className="md:col-span-6">
          {isShift ? (
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-[var(--text-primary)]">Shift Amount (0–31)</span>
                <span className="font-mono text-[var(--accent-cyan)]">{shiftAmount} bits</span>
              </div>
              <input
                type="range"
                min={0}
                max={31}
                value={shiftAmount}
                onChange={(e) => setShiftAmount(Number(e.target.value))}
                className="w-full"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                Bitmask Operand (Hex)
              </label>
              <input
                type="text"
                value={operandHex}
                onChange={(e) => setOperandHex(e.target.value)}
                className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>
          )}
        </div>

        <div className="md:col-span-4 flex flex-wrap gap-1.5">
          {!isShift &&
            [
              { label: 'PF1-3 (0x0E)', val: '0x0000000E' },
              { label: 'Bit 5 (0x20)', val: '0x00000020' },
              { label: 'Low Byte', val: '0x000000FF' },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setOperandHex(p.val)}
                className="px-2 py-1.5 rounded text-[11px] font-mono border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
        </div>

        <div className="md:col-span-2">
          <button
            type="button"
            onClick={() => setRegValue(preview.nextValue)}
            className="w-full py-2 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:opacity-90 cursor-pointer"
          >
            Apply to Reg
          </button>
        </div>
      </div>

      {/* Live C Expression */}
      <EquationBox label="Generated C Bitwise Statement">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-[var(--accent-cyan)]">{preview.cExpression}</span>
          <span className="text-xs text-[var(--text-secondary)]">
            {preview.previousHex} → <strong className="text-[var(--accent-green)]">{preview.nextHex}</strong>
          </span>
        </div>
      </EquationBox>

      {/* Current vs Preview 32-Bit Register Viewers */}
      <div className="space-y-3">
        <RegisterViewer
          name="Current Register (Click bits to toggle)"
          value={regValue}
          bits={32}
          onToggleBit={toggleCurrentBit}
        />
        <RegisterViewer
          name="Result Preview (Changed bits highlighted in cyan)"
          value={preview.nextValue}
          bits={32}
          highlightMask={preview.changedBits}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <Binary className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
          Low 16b Before: {toBin(preview.previousValue, 16, 4)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MemoryStick className="w-3.5 h-3.5 text-[var(--accent-green)]" />
          Low 16b After: {toBin(preview.nextValue, 16, 4)}
        </span>
      </div>
    </SimPanel>
  );
};

export const Lecture06Labs: React.FC<{ onlyLab?: string }> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-6">
      {show('lab-6-1') && <Lab61AddressBus />}
      {show('lab-6-2') && <Lab62MemoryMap />}
      {show('lab-6-3') && <Lab63MemoryMappedGpio />}
      {show('lab-6-4') && <Lab64StackVisualizer />}
      {show('lab-6-5') && <Lab65BitManipulation />}
    </div>
  );
};
