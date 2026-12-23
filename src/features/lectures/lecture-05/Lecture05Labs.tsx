import React, { useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  KeyRound,
  Lightbulb,
  Lock,
  Power,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
  applyRegisterWrite,
  createInitialPortF,
  evaluatePortFPins,
  GPIO_PORTF_LOCK_KEY,
  PORTF_CLOCK_BIT,
  unlockPF0,
  type GpioPortFState,
  type GpioRegisterName,
} from '../../../simulation/gpio/gpioSim';
import { RegisterViewer } from '../../../components/registers/RegisterViewer';
import { CodeWalkthrough, type CodeTraceStep } from '../../../components/code/CodeWalkthrough';
import { EquationBox, SimPanel } from '../../../components/simulation/SimPanel';

// --- Lab 5.1: Clickable ARM Cortex-M4 Explorer SVG ---
interface CortexBlock {
  id: string;
  name: string;
  shortLabel: string;
  role: string;
  specs: string[];
  lectureNote: string;
}

const CORTEX_BLOCKS: Record<string, CortexBlock> = {
  core: {
    id: 'core',
    name: 'ARM Cortex-M4 CPU Core',
    shortLabel: 'CPU Core',
    role: '32-bit RISC processor executing Thumb-2 instructions with a 3-stage pipeline (Fetch, Decode, Execute).',
    specs: ['Clock up to 80 MHz on TM4C123GH6PM', 'Single-cycle 32×32 multiply & DSP SIMD', 'Harvard bus interface'],
    lectureNote: 'Lecture 5 highlights why Cortex-M4 bridges low-power microcontrollers and DSP/control workloads.',
  },
  registers: {
    id: 'registers',
    name: 'Core Register Bank (R0–R15, xPSR)',
    shortLabel: 'Registers',
    role: '16 general/special 32-bit registers directly inside the CPU core for zero-wait-state execution.',
    specs: ['R0–R12 general-purpose', 'R13 (SP), R14 (LR), R15 (PC)', 'xPSR holds N, Z, C, V flags & ISR number'],
    lectureNote: 'R0–R3 pass function arguments and return values under AAPCS; SP/LR/PC manage calls and interrupts.',
  },
  fpu: {
    id: 'fpu',
    name: 'Floating-Point Unit (FPU)',
    shortLabel: 'FPU',
    role: 'Hardware IEEE-754 single-precision floating-point accelerator (32 × 32-bit S0–S31 registers).',
    specs: ['Single-cycle float add/sub/mul', 'Lazy stacking on interrupts', 'Must be enabled via CPACR'],
    lectureNote: 'The "F" in Cortex-M4F indicates hardware FPU support, critical for sensor fusion and PID control.',
  },
  nvic: {
    id: 'nvic',
    name: 'Nested Vectored Interrupt Controller (NVIC)',
    shortLabel: 'NVIC',
    role: 'Manages hardware interrupts with deterministic low-latency entry, tail-chaining, and priority preemption.',
    specs: ['Up to 78 IRQs on TM4C123', '8 programmable priority levels (3 bits)', 'Mapped in PPB @ 0xE000E100'],
    lectureNote: 'Automatic hardware stacking of R0–R3, R12, LR, PC, xPSR lets ISRs be written directly in C.',
  },
  systick: {
    id: 'systick',
    name: 'SysTick System Timer',
    shortLabel: 'SysTick',
    role: '24-bit down-counting core timer integrated into every Cortex-M4 for periodic ticks and RTOS scheduling.',
    specs: ['24-bit RELOAD & CURRENT registers', 'Clocked by System Clock or PIOSC/4', 'PPB @ 0xE000E010'],
    lectureNote: 'Provides portable millisecond delays and preemptive time-slicing without consuming a GP timer.',
  },
  mpu: {
    id: 'mpu',
    name: 'Memory Protection Unit (MPU)',
    shortLabel: 'MPU',
    role: 'Enforces read/write/execute permissions across up to 8 memory regions to isolate faults.',
    specs: ['8 configurable regions', 'Prevents stack overflow & illegal peripheral access', 'Triggers MemManage Fault'],
    lectureNote: 'Essential in safety-critical embedded systems and RTOS task isolation.',
  },
  bus: {
    id: 'bus',
    name: 'AHB-Lite Bus Matrix (IBUS / DBUS / SBUS)',
    shortLabel: 'Bus Matrix',
    role: 'Harvard-architecture interconnect allowing simultaneous instruction fetch and data/peripheral access.',
    specs: ['ICode (0x00000000–0x1FFFFFFF)', 'DCode (Flash data/literals)', 'System Bus (SRAM + Peripherals)'],
    lectureNote: 'Separate instruction and data buses eliminate the von Neumann bottleneck during 3-stage pipelining.',
  },
  debug: {
    id: 'debug',
    name: 'Debug / ICDI (SWD & JTAG)',
    shortLabel: 'Debug / ICDI',
    role: 'On-chip debug logic connected to the LaunchPad ICDI for flashing, breakpoints, and live register inspection.',
    specs: ['Serial Wire Debug (SWD) & JTAG', 'Hardware breakpoints & watchpoints', 'ITM trace output'],
    lectureNote: 'On the Tiva C LaunchPad, a second TM4C123 chip acts as the In-Circuit Debug Interface (ICDI).',
  },
  peripherals: {
    id: 'peripherals',
    name: 'Memory-Mapped On-Chip Peripherals',
    shortLabel: 'Peripherals',
    role: 'GPIO Ports A–F, UART, SPI (SSI), I2C, 12-bit ADC, Timers, PWM, and SysCtl mapped at 0x40000000.',
    specs: ['Clock-gated via SYSCTL_RCGC* registers', 'APB (default) and AHB (fast) GPIO apertures', 'Accessed via volatile pointers'],
    lectureNote: 'Before touching any peripheral register, you MUST enable its clock in SYSCTL_RCGCGPIO_R!',
  },
};

const Lab51CortexExplorer: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('core');
  const active = CORTEX_BLOCKS[selectedId] ?? CORTEX_BLOCKS.core;

  const blockClass = (id: string) =>
    selectedId === id
      ? 'fill-[var(--accent-cyan-soft)] stroke-[var(--accent-cyan)]'
      : 'fill-[var(--bg-surface)] stroke-[var(--border-strong)] hover:stroke-[var(--accent-cyan)]';

  return (
    <SimPanel
      id="lab-5-1"
      title="Lab 5.1 — ARM Cortex-M4 Architecture Explorer"
      subtitle="Click any architectural block inside the Cortex-M4 (TM4C123GH6PM) diagram to inspect its role and Lecture 5 notes."
      badge="Lecture 5 · Cortex-M4"
      onReset={() => setSelectedId('core')}
    >
      <div className="grid lg:grid-cols-5 gap-5 items-start">
        <div className="lg:col-span-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 pcb-grid">
          <svg
            viewBox="0 0 560 320"
            className="w-full h-auto select-none"
            role="img"
            aria-label="ARM Cortex-M4 interactive architecture diagram"
          >
            {/* Outer Cortex-M4 Core Boundary */}
            <rect
              x="14"
              y="14"
              width="532"
              height="182"
              rx="10"
              fill="none"
              stroke="var(--border-strong)"
              strokeDasharray="6 4"
              strokeWidth="1.5"
            />
            <text x="26" y="32" fill="var(--text-muted)" fontSize="11" fontFamily="monospace" fontWeight="700">
              ARM CORTEX-M4F PROCESSOR CORE
            </text>

            {/* NVIC */}
            <g onClick={() => setSelectedId('nvic')} className="cursor-pointer">
              <rect x="26" y="46" width="110" height="58" rx="6" strokeWidth="2" className={blockClass('nvic')} />
              <text x="81" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700" fontFamily="monospace">
                NVIC
              </text>
              <text x="81" y="90" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">
                Interrupts
              </text>
            </g>

            {/* SysTick */}
            <g onClick={() => setSelectedId('systick')} className="cursor-pointer">
              <rect x="26" y="116" width="110" height="58" rx="6" strokeWidth="2" className={blockClass('systick')} />
              <text x="81" y="142" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700" fontFamily="monospace">
                SysTick
              </text>
              <text x="81" y="160" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">
                24-bit Timer
              </text>
            </g>

            {/* CPU Core */}
            <g onClick={() => setSelectedId('core')} className="cursor-pointer">
              <rect x="154" y="46" width="160" height="64" rx="6" strokeWidth="2" className={blockClass('core')} />
              <text x="234" y="74" textAnchor="middle" fill="var(--text-primary)" fontSize="13" fontWeight="700" fontFamily="monospace">
                CPU Core
              </text>
              <text x="234" y="93" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">
                Thumb-2 · 3-Stage
              </text>
            </g>

            {/* Register Bank */}
            <g onClick={() => setSelectedId('registers')} className="cursor-pointer">
              <rect x="154" y="120" width="160" height="54" rx="6" strokeWidth="2" className={blockClass('registers')} />
              <text x="234" y="144" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700" fontFamily="monospace">
                Registers
              </text>
              <text x="234" y="161" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">
                R0–R12 · SP · LR · PC
              </text>
            </g>

            {/* FPU */}
            <g onClick={() => setSelectedId('fpu')} className="cursor-pointer">
              <rect x="332" y="46" width="96" height="58" rx="6" strokeWidth="2" className={blockClass('fpu')} />
              <text x="380" y="72" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700" fontFamily="monospace">
                FPU
              </text>
              <text x="380" y="90" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">
                IEEE-754
              </text>
            </g>

            {/* MPU */}
            <g onClick={() => setSelectedId('mpu')} className="cursor-pointer">
              <rect x="332" y="116" width="96" height="58" rx="6" strokeWidth="2" className={blockClass('mpu')} />
              <text x="380" y="142" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700" fontFamily="monospace">
                MPU
              </text>
              <text x="380" y="160" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">
                8 Regions
              </text>
            </g>

            {/* Debug / ICDI */}
            <g onClick={() => setSelectedId('debug')} className="cursor-pointer">
              <rect x="442" y="46" width="92" height="128" rx="6" strokeWidth="2" className={blockClass('debug')} />
              <text x="488" y="102" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700" fontFamily="monospace">
                Debug
              </text>
              <text x="488" y="120" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">
                SWD / JTAG
              </text>
              <text x="488" y="136" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="monospace">
                ICDI
              </text>
            </g>

            {/* Bus Arrows */}
            <line x1="184" y1="196" x2="184" y2="216" stroke="var(--accent-cyan)" strokeWidth="2.5" />
            <line x1="280" y1="196" x2="280" y2="216" stroke="var(--accent-cyan)" strokeWidth="2.5" />
            <line x1="380" y1="196" x2="380" y2="216" stroke="var(--accent-cyan)" strokeWidth="2.5" />

            {/* Bus Matrix */}
            <g onClick={() => setSelectedId('bus')} className="cursor-pointer">
              <rect x="26" y="216" width="508" height="38" rx="6" strokeWidth="2" className={blockClass('bus')} />
              <text x="280" y="239" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700" fontFamily="monospace">
                AHB-Lite Bus Matrix  (IBUS · DBUS · SBUS)
              </text>
            </g>

            {/* Peripherals */}
            <g onClick={() => setSelectedId('peripherals')} className="cursor-pointer">
              <rect x="26" y="268" width="508" height="40" rx="6" strokeWidth="2" className={blockClass('peripherals')} />
              <text x="280" y="292" textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="700" fontFamily="monospace">
                On-Chip Peripherals: GPIO (A–F) · UART · SPI · I2C · ADC · Timers · PWM
              </text>
            </g>
          </svg>
        </div>

        <div className="lg:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[var(--accent-cyan)]" />
            <h4 className="text-sm font-bold text-[var(--text-primary)]">{active.name}</h4>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{active.role}</p>
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Key Hardware Specs
            </div>
            <ul className="space-y-1 text-xs font-mono text-[var(--text-primary)]">
              {active.specs.map((spec) => (
                <li key={spec} className="flex items-start gap-2">
                  <span className="text-[var(--accent-cyan)]">▸</span>
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--accent-cyan)]">Lecture 5 Note: </span>
            {active.lectureNote}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// --- Lab 5.2: FLAGSHIP Virtual Tiva C LaunchPad (EK-TM4C123GXL) ---
interface BoardPartInfo {
  id: string;
  name: string;
  role: string;
  pins: string;
  registers: string;
  lectureRef: string;
}

const BOARD_PARTS: Record<string, BoardPartInfo> = {
  mcu: {
    id: 'mcu',
    name: 'TM4C123GH6PM Microcontroller',
    role: 'Main 32-bit ARM Cortex-M4F MCU running up to 80 MHz with 256 KB Flash, 32 KB SRAM, and 6 GPIO ports (A–F).',
    pins: '64-LQFP package (43 GPIO pins available across Ports A–F)',
    registers: 'SYSCTL_RCGCGPIO_R (0x400FE608), NVIC, SysTick',
    lectureRef: 'Lecture 5 (Cortex-M4 & LaunchPad) · Lecture 6 (Memory Map)',
  },
  rgb: {
    id: 'rgb',
    name: 'Tri-Color RGB LED (D1)',
    role: 'Active-HIGH onboard RGB LED driven by three Port F GPIO output pins through current-limiting resistors.',
    pins: 'PF1 = Red LED · PF2 = Blue LED · PF3 = Green LED',
    registers: 'GPIO_PORTF_DIR_R (0x0E), GPIO_PORTF_DEN_R (0x0E), GPIO_PORTF_DATA_R',
    lectureRef: 'Lecture 5 (GPIO Output Lab) · Lecture 7 (PWM Dimming)',
  },
  sw1: {
    id: 'sw1',
    name: 'User Pushbutton SW1 (Left)',
    role: 'Active-LOW tactile switch connected to GND when pressed. Requires internal pull-up resistor (GPIOPUR).',
    pins: 'PF4 (Active-LOW: reads 0 when pressed, 1 when released with PUR)',
    registers: 'GPIO_PORTF_PUR_R |= 0x10, GPIO_PORTF_DEN_R |= 0x10',
    lectureRef: 'Lecture 5 (GPIO Input & Pull-Up) · Lecture 8 (Port F Interrupts)',
  },
  sw2: {
    id: 'sw2',
    name: 'User Pushbutton SW2 (Right — NMI Protected)',
    role: 'Active-LOW tactile switch on PF0. Protected by GPIOLOCK because PF0 defaults to NMI functionality.',
    pins: 'PF0 (Active-LOW: must unlock 0x4C4F434B and commit GPIOCR bit 0)',
    registers: 'GPIO_PORTF_LOCK_R = 0x4C4F434B, GPIO_PORTF_CR_R |= 0x01, PUR/DEN |= 0x01',
    lectureRef: 'Lecture 5 (Special Lock/Commit Sequence for PF0)',
  },
  headers: {
    id: 'headers',
    name: 'BoosterPack XL Expansion Headers (J1–J4)',
    role: '40-pin dual-row 0.1" headers exposing power rails (+3.3V, +5V, GND) and GPIO/UART/SPI/I2C/ADC/PWM pins.',
    pins: 'J1 (PB5..PE5), J2 (GND..PF1), J3 (VBUS..PD3), J4 (PF2..PC4)',
    registers: 'GPIOAFSEL & GPIOPCTL select peripheral alternate functions',
    lectureRef: 'Lecture 5 (Board Pinout) · Lectures 7–10 (ADC, UART, SPI, I2C)',
  },
  icdi: {
    id: 'icdi',
    name: 'USB Debug Port & ICDI Controller',
    role: 'Provides USB power, virtual COM port (UART0 on PA0/PA1), and SWD/JTAG debugging via a dedicated ICDI MCU.',
    pins: 'Top Micro-USB (DEBUG) → PA0 (U0RX), PA1 (U0TX), PC0–PC3 (JTAG/SWD)',
    registers: 'UART0 (0x4000C000) for serial printf over USB',
    lectureRef: 'Lecture 5 (LaunchPad Architecture) · Lecture 9 (UART)',
  },
  power: {
    id: 'power',
    name: 'Power Select Switch (DEBUG / DEVICE)',
    role: 'Selects whether the board draws 5V power from the top DEBUG USB port or the side DEVICE USB OTG port.',
    pins: 'Feeds 3.3V LDO regulator (TPS73633) + green PWR LED',
    registers: 'Hardware power rail (must be set to DEBUG for standard lab flashing)',
    lectureRef: 'Lecture 5 (LaunchPad Hardware Setup)',
  },
};

function createBoardReadyPortF(): GpioPortFState {
  let s = createInitialPortF();
  s = applyRegisterWrite(s, 'rcgcgpio', 'set', PORTF_CLOCK_BIT).state;
  s = unlockPF0(s);
  s = applyRegisterWrite(s, 'dir', 'assign', 0x0e).state; // PF1, PF2, PF3 outputs
  s = applyRegisterWrite(s, 'pur', 'assign', 0x11).state; // PF0, PF4 pull-ups
  s = applyRegisterWrite(s, 'den', 'assign', 0x1f).state; // PF0..PF4 digital enable
  s = applyRegisterWrite(s, 'data', 'assign', 0x02).state; // Red LED on initially
  return s;
}

const Lab52VirtualLaunchPad: React.FC = () => {
  const [selectedPart, setSelectedPart] = useState<string>('mcu');
  const [boardState, setBoardState] = useState<GpioPortFState>(createBoardReadyPortF);
  const [powerOn, setPowerOn] = useState<boolean>(true);

  const evalPortF = useMemo(() => evaluatePortFPins(boardState), [boardState]);
  const info = BOARD_PARTS[selectedPart] ?? BOARD_PARTS.mcu;

  const toggleLedBit = (bitMask: number) => {
    setSelectedPart('rgb');
    setBoardState((prev) => applyRegisterWrite(prev, 'data', 'toggle', bitMask).state);
  };

  const toggleSwitch = (sw: 'sw1' | 'sw2') => {
    setSelectedPart(sw);
    setBoardState((prev) =>
      sw === 'sw1'
        ? { ...prev, sw1Pressed: !prev.sw1Pressed }
        : { ...prev, sw2Pressed: !prev.sw2Pressed },
    );
  };

  const ledFill = powerOn ? evalPortF.leds.hexColor : '#1e293b';
  const ledLit = powerOn && (evalPortF.leds.red || evalPortF.leds.blue || evalPortF.leds.green);

  return (
    <SimPanel
      id="lab-5-2"
      title="Lab 5.2 — Virtual Tiva C LaunchPad (EK-TM4C123GXL)"
      subtitle="Click any hardware component on the LaunchPad PCB to inspect verified pinouts & registers, or toggle the live RGB LED and SW1/SW2 buttons."
      badge="Flagship · EK-TM4C123GXL"
      onReset={() => {
        setBoardState(createBoardReadyPortF());
        setPowerOn(true);
        setSelectedPart('mcu');
      }}
    >
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Original Interactive SVG LaunchPad PCB */}
        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 pcb-grid">
          <svg
            viewBox="0 0 360 450"
            className="w-full max-w-[340px] mx-auto select-none drop-shadow-md"
            role="img"
            aria-label="Interactive Tiva C LaunchPad EK-TM4C123GXL Board"
          >
            {/* Red LaunchPad PCB */}
            <rect x="30" y="24" width="300" height="406" rx="14" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="3" />
            <rect x="38" y="32" width="284" height="390" rx="10" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

            {/* Mounting Holes */}
            {[
              [48, 44],
              [312, 44],
              [48, 412],
              [312, 412],
            ].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" fill="#0f172a" stroke="#eab308" strokeWidth="2" />
            ))}

            {/* Top USB Debug + ICDI */}
            <g onClick={() => setSelectedPart('icdi')} className="cursor-pointer">
              <rect
                x="148"
                y="10"
                width="64"
                height="30"
                rx="4"
                fill="#cbd5e1"
                stroke={selectedPart === 'icdi' ? '#22d3ee' : '#475569'}
                strokeWidth={selectedPart === 'icdi' ? 3 : 1.5}
              />
              <text x="180" y="28" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="700" fontFamily="monospace">
                USB DBG
              </text>
              {/* ICDI Chip */}
              <rect
                x="146"
                y="54"
                width="68"
                height="48"
                rx="4"
                fill="#1e293b"
                stroke={selectedPart === 'icdi' ? '#22d3ee' : '#64748b'}
                strokeWidth={selectedPart === 'icdi' ? 2.5 : 1.5}
              />
              <text x="180" y="76" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontWeight="700" fontFamily="monospace">
                ICDI
              </text>
              <text x="180" y="90" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                DEBUG MCU
              </text>
            </g>

            {/* Power Switch + PWR LED */}
            <g
              onClick={() => {
                setSelectedPart('power');
                setPowerOn((p) => !p);
              }}
              className="cursor-pointer"
            >
              <rect
                x="68"
                y="54"
                width="54"
                height="26"
                rx="4"
                fill="#0f172a"
                stroke={selectedPart === 'power' ? '#22d3ee' : '#94a3b8'}
                strokeWidth={selectedPart === 'power' ? 2.5 : 1.2}
              />
              <rect x={powerOn ? 96 : 72} y="58" width="22" height="18" rx="2" fill="#e2e8f0" />
              <text x="95" y="92" textAnchor="middle" fill="#fef2f2" fontSize="8" fontFamily="monospace">
                {powerOn ? 'PWR: DBG' : 'PWR: OFF'}
              </text>
              {/* Green Power LED */}
              <circle
                cx="260"
                cy="66"
                r="5.5"
                fill={powerOn ? '#22c55e' : '#334155'}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              <text x="260" y="83" textAnchor="middle" fill="#fef2f2" fontSize="8" fontFamily="monospace">
                PWR
              </text>
            </g>

            {/* Silkscreen Title */}
            <text x="180" y="124" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="monospace">
              EK-TM4C123GXL LaunchPad
            </text>

            {/* BoosterPack Headers J1-J4 */}
            <g onClick={() => setSelectedPart('headers')} className="cursor-pointer">
              {/* Left Outer J1 & Inner J3 */}
              <rect
                x="44"
                y="142"
                width="18"
                height="176"
                rx="2"
                fill="#0f172a"
                stroke={selectedPart === 'headers' ? '#22d3ee' : '#64748b'}
                strokeWidth={selectedPart === 'headers' ? 2.5 : 1}
              />
              <rect
                x="68"
                y="142"
                width="18"
                height="176"
                rx="2"
                fill="#0f172a"
                stroke={selectedPart === 'headers' ? '#22d3ee' : '#64748b'}
                strokeWidth={selectedPart === 'headers' ? 2.5 : 1}
              />
              {/* Right Inner J4 & Outer J2 */}
              <rect
                x="274"
                y="142"
                width="18"
                height="176"
                rx="2"
                fill="#0f172a"
                stroke={selectedPart === 'headers' ? '#22d3ee' : '#64748b'}
                strokeWidth={selectedPart === 'headers' ? 2.5 : 1}
              />
              <rect
                x="298"
                y="142"
                width="18"
                height="176"
                rx="2"
                fill="#0f172a"
                stroke={selectedPart === 'headers' ? '#22d3ee' : '#64748b'}
                strokeWidth={selectedPart === 'headers' ? 2.5 : 1}
              />
              {Array.from({ length: 10 }, (_, idx) => {
                const y = 152 + idx * 17;
                return (
                  <g key={idx}>
                    <circle cx="53" cy={y} r="2.8" fill="#eab308" />
                    <circle cx="77" cy={y} r="2.8" fill="#eab308" />
                    <circle cx="283" cy={y} r="2.8" fill="#eab308" />
                    <circle cx="307" cy={y} r="2.8" fill="#eab308" />
                  </g>
                );
              })}
              <text x="53" y="332" textAnchor="middle" fill="#fef2f2" fontSize="8.5" fontFamily="monospace">J1</text>
              <text x="77" y="332" textAnchor="middle" fill="#fef2f2" fontSize="8.5" fontFamily="monospace">J3</text>
              <text x="283" y="332" textAnchor="middle" fill="#fef2f2" fontSize="8.5" fontFamily="monospace">J4</text>
              <text x="307" y="332" textAnchor="middle" fill="#fef2f2" fontSize="8.5" fontFamily="monospace">J2</text>
            </g>

            {/* Main TM4C123GH6PM MCU (64-LQFP) */}
            <g onClick={() => setSelectedPart('mcu')} className="cursor-pointer">
              {/* LQFP Pins */}
              {Array.from({ length: 8 }, (_, i) => {
                const offset = 136 + i * 12;
                return (
                  <g key={i} stroke="#cbd5e1" strokeWidth="2">
                    <line x1={offset} y1="168" x2={offset} y2="176" />
                    <line x1={offset} y1="274" x2={offset} y2="282" />
                    <line x1="120" y1={182 + i * 12} x2="128" y2={182 + i * 12} />
                    <line x1="232" y1={182 + i * 12} x2="240" y2={182 + i * 12} />
                  </g>
                );
              })}
              <rect
                x="128"
                y="176"
                width="104"
                height="98"
                rx="6"
                fill="#0f172a"
                stroke={selectedPart === 'mcu' ? '#22d3ee' : '#94a3b8'}
                strokeWidth={selectedPart === 'mcu' ? 3 : 1.5}
              />
              <circle cx="140" cy="188" r="3" fill="#64748b" />
              <text x="180" y="218" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="700" fontFamily="monospace">
                TM4C123
              </text>
              <text x="180" y="234" textAnchor="middle" fill="#22d3ee" fontSize="10" fontWeight="700" fontFamily="monospace">
                GH6PM
              </text>
              <text x="180" y="252" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                ARM Cortex-M4F
              </text>
            </g>

            {/* RGB LED (PF1/PF2/PF3) */}
            <g onClick={() => setSelectedPart('rgb')} className="cursor-pointer">
              {ledLit && (
                <circle cx="180" cy="340" r="24" fill={ledFill} opacity="0.35" />
              )}
              <rect
                x="162"
                y="322"
                width="36"
                height="36"
                rx="6"
                fill="#f8fafc"
                stroke={selectedPart === 'rgb' ? '#22d3ee' : '#334155'}
                strokeWidth={selectedPart === 'rgb' ? 3 : 1.5}
              />
              <circle cx="180" cy="340" r="12" fill={ledFill} stroke="#0f172a" strokeWidth="1.5" />
              <text x="180" y="372" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700" fontFamily="monospace">
                RGB LED ({powerOn ? evalPortF.leds.colorName : 'Off'})
              </text>
            </g>

            {/* SW1 (PF4) */}
            <g onClick={() => toggleSwitch('sw1')} className="cursor-pointer">
              <rect
                x="62"
                y="346"
                width="48"
                height="40"
                rx="6"
                fill="#cbd5e1"
                stroke={selectedPart === 'sw1' ? '#22d3ee' : '#1e293b'}
                strokeWidth={selectedPart === 'sw1' ? 3 : 1.5}
              />
              <circle
                cx="86"
                cy="366"
                r="11"
                fill={boardState.sw1Pressed ? '#22d3ee' : '#0f172a'}
              />
              <text x="86" y="401" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700" fontFamily="monospace">
                SW1 (PF4)
              </text>
            </g>

            {/* SW2 (PF0) */}
            <g onClick={() => toggleSwitch('sw2')} className="cursor-pointer">
              <rect
                x="250"
                y="346"
                width="48"
                height="40"
                rx="6"
                fill="#cbd5e1"
                stroke={selectedPart === 'sw2' ? '#22d3ee' : '#1e293b'}
                strokeWidth={selectedPart === 'sw2' ? 3 : 1.5}
              />
              <circle
                cx="274"
                cy="366"
                r="11"
                fill={boardState.sw2Pressed ? '#22d3ee' : '#0f172a'}
              />
              <text x="274" y="401" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700" fontFamily="monospace">
                SW2 (PF0)
              </text>
            </g>
          </svg>
        </div>

        {/* Inspector + Live GPIO Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-[var(--text-primary)]">{info.name}</h4>
              <span className="px-2 py-0.5 rounded bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] font-mono text-[10px] font-semibold uppercase">
                Verified Spec
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{info.role}</p>
            <div className="space-y-1.5 pt-1 text-xs">
              <div>
                <span className="font-semibold text-[var(--text-muted)]">Pins: </span>
                <span className="font-mono text-[var(--text-primary)]">{info.pins}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-muted)]">Registers: </span>
                <span className="font-mono text-[var(--accent-cyan)]">{info.registers}</span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-muted)]">Course Ref: </span>
                <span className="text-[var(--text-secondary)]">{info.lectureRef}</span>
              </div>
            </div>
          </div>

          {/* Live Interactive Board Controls */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-[var(--accent-cyan)]" />
                Live Port F GPIO Controls
              </span>
              <button
                type="button"
                onClick={() => setPowerOn((p) => !p)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                  powerOn
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-[var(--accent-green)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
                }`}
              >
                <Power className="w-3 h-3" />
                {powerOn ? '3.3V ON' : 'PWR OFF'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => toggleLedBit(0x02)}
                className={`py-2 rounded text-xs font-mono font-bold border transition cursor-pointer ${
                  evalPortF.leds.red && powerOn
                    ? 'bg-red-500/20 border-red-500 text-red-400'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                PF1 Red
              </button>
              <button
                type="button"
                onClick={() => toggleLedBit(0x04)}
                className={`py-2 rounded text-xs font-mono font-bold border transition cursor-pointer ${
                  evalPortF.leds.blue && powerOn
                    ? 'bg-blue-500/20 border-blue-500 text-blue-400'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                PF2 Blue
              </button>
              <button
                type="button"
                onClick={() => toggleLedBit(0x08)}
                className={`py-2 rounded text-xs font-mono font-bold border transition cursor-pointer ${
                  evalPortF.leds.green && powerOn
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                PF3 Green
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => toggleSwitch('sw1')}
                className={`py-2 rounded text-xs font-mono border transition cursor-pointer ${
                  boardState.sw1Pressed
                    ? 'bg-[var(--accent-cyan-soft)] border-[var(--accent-cyan)] text-[var(--accent-cyan)] font-bold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                SW1 (PF4): {boardState.sw1Pressed ? 'PRESSED (0)' : 'RELEASED (1)'}
              </button>
              <button
                type="button"
                onClick={() => toggleSwitch('sw2')}
                className={`py-2 rounded text-xs font-mono border transition cursor-pointer ${
                  boardState.sw2Pressed
                    ? 'bg-[var(--accent-cyan-soft)] border-[var(--accent-cyan)] text-[var(--accent-cyan)] font-bold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                SW2 (PF0): {boardState.sw2Pressed ? 'PRESSED (0)' : 'RELEASED (1)'}
              </button>
            </div>

            <div className="rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 font-mono text-xs flex justify-between">
              <span className="text-[var(--text-muted)]">GPIO_PORTF_DATA_R (live):</span>
              <span className="text-[var(--accent-cyan)] font-bold">
                0x{evalPortF.effectiveData.toString(16).toUpperCase().padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// --- Lab 5.3: TM4C123 GPIO Register Simulator ---
const PORTF_BIT_LABELS: Record<number, string> = {
  0: 'PF0/SW2',
  1: 'PF1/R',
  2: 'PF2/B',
  3: 'PF3/G',
  4: 'PF4/SW1',
};

const RCGC_BIT_LABELS: Record<number, string> = {
  0: 'PortA',
  1: 'PortB',
  2: 'PortC',
  3: 'PortD',
  4: 'PortE',
  5: 'PortF',
};

const Lab53GpioRegisters: React.FC = () => {
  const [state, setState] = useState<GpioPortFState>(createInitialPortF);
  const [lastFault, setLastFault] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<string>('Hardware reset state (Port F clock disabled, PF0 locked).');

  const evalRes = useMemo(() => evaluatePortFPins(state), [state]);

  const toggleBit = (reg: GpioRegisterName, bit: number) => {
    const res = applyRegisterWrite(state, reg, 'toggle', 1 << bit);
    setState(res.state);
    setLastFault(res.fault);
    setLastAction(
      res.applied
        ? `Toggled bit ${bit} of ${reg.toUpperCase()}.`
        : `Write to ${reg.toUpperCase()} blocked!`,
    );
  };

  const handleUnlockPF0 = () => {
    if ((state.rcgcgpio & PORTF_CLOCK_BIT) === 0) {
      setLastFault('BusFault: Enable Port F clock (RCGCGPIO bit 5) before unlocking GPIOLOCK.');
      return;
    }
    const unlocked = unlockPF0(state);
    setState(unlocked);
    setLastFault(null);
    setLastAction(`Wrote 0x${GPIO_PORTF_LOCK_KEY.toString(16).toUpperCase()} to GPIOLOCK and set GPIOCR |= 0x01.`);
  };

  const runPreset = (preset: 'red-led' | 'unlock-pf0' | 'clock-fault') => {
    if (preset === 'red-led') {
      let s = createInitialPortF();
      s = applyRegisterWrite(s, 'rcgcgpio', 'set', PORTF_CLOCK_BIT).state;
      s = applyRegisterWrite(s, 'dir', 'set', 0x02).state;
      s = applyRegisterWrite(s, 'den', 'set', 0x02).state;
      s = applyRegisterWrite(s, 'data', 'set', 0x02).state;
      setState(s);
      setLastFault(null);
      setLastAction('Preset loaded: PF1 Red LED configured (Clock → DIR → DEN → DATA).');
    } else if (preset === 'unlock-pf0') {
      let s = createInitialPortF();
      s = applyRegisterWrite(s, 'rcgcgpio', 'set', PORTF_CLOCK_BIT).state;
      s = unlockPF0(s);
      s = applyRegisterWrite(s, 'pur', 'set', 0x01).state;
      s = applyRegisterWrite(s, 'den', 'set', 0x01).state;
      setState(s);
      setLastFault(null);
      setLastAction('Preset loaded: PF0 unlocked (0x4C4F434B), committed in GPIOCR, PUR & DEN enabled for SW2.');
    } else {
      const resetState = createInitialPortF();
      const attempt = applyRegisterWrite(resetState, 'dir', 'set', 0x02);
      setState(attempt.state);
      setLastFault(attempt.fault);
      setLastAction('Preset triggered: Attempted GPIO_PORTF_DIR_R |= 0x02 while RCGCGPIO[5] = 0.');
    }
  };

  return (
    <SimPanel
      id="lab-5-3"
      title="Lab 5.3 — TM4C123 GPIO Port F Register Simulator"
      subtitle="Configure RCGCGPIO, GPIOLOCK/CR, DIR, DEN, PUR, and DATA bit-by-bit with real hardware fault enforcement."
      badge="Lecture 5 · Register Sim"
      onReset={() => {
        setState(createInitialPortF());
        setLastFault(null);
        setLastAction('Reset to TM4C123GH6PM hardware reset state.');
      }}
    >
      {/* Preset Exercise Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">Exercises:</span>
        <button
          type="button"
          onClick={() => runPreset('red-led')}
          className="px-3 py-1.5 rounded text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
        >
          Configure PF1 Red LED
        </button>
        <button
          type="button"
          onClick={() => runPreset('unlock-pf0')}
          className="px-3 py-1.5 rounded text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)] cursor-pointer"
        >
          Unlock PF0 SW2
        </button>
        <button
          type="button"
          onClick={() => runPreset('clock-fault')}
          className="px-3 py-1.5 rounded text-xs font-medium border border-red-500/40 bg-red-500/10 text-[var(--accent-red)] hover:border-red-500 cursor-pointer"
        >
          Clock Disabled Fault
        </button>
        <button
          type="button"
          onClick={handleUnlockPF0}
          className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:opacity-90 cursor-pointer"
        >
          <KeyRound className="w-3.5 h-3.5" />
          Unlock PF0 (0x4C4F434B)
        </button>
      </div>

      {/* Fault or Status Banner */}
      {(lastFault || evalRes.fault) && (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-xs text-[var(--accent-red)]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Hardware Fault / Protection Warning</div>
            <p className="text-[var(--text-primary)] mt-0.5">{lastFault ?? evalRes.fault}</p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Register Viewers */}
        <div className="lg:col-span-8 space-y-3">
          <RegisterViewer
            name="SYSCTL_RCGCGPIO_R"
            address="0x400FE608"
            value={state.rcgcgpio}
            bits={8}
            bitLabels={RCGC_BIT_LABELS}
            highlightMask={PORTF_CLOCK_BIT}
            onToggleBit={(bit) => toggleBit('rcgcgpio', bit)}
          />
          <RegisterViewer
            name="GPIO_PORTF_DIR_R (0=In, 1=Out)"
            address="0x40025400"
            value={state.dir}
            bits={8}
            bitLabels={PORTF_BIT_LABELS}
            onToggleBit={(bit) => toggleBit('dir', bit)}
          />
          <RegisterViewer
            name="GPIO_PORTF_DEN_R (Digital Enable)"
            address="0x4002551C"
            value={state.den}
            bits={8}
            bitLabels={PORTF_BIT_LABELS}
            onToggleBit={(bit) => toggleBit('den', bit)}
          />
          <RegisterViewer
            name="GPIO_PORTF_PUR_R (Pull-Up)"
            address="0x40025510"
            value={state.pur}
            bits={8}
            bitLabels={PORTF_BIT_LABELS}
            onToggleBit={(bit) => toggleBit('pur', bit)}
          />
          <RegisterViewer
            name="GPIO_PORTF_DATA_R (Output Latch)"
            address="0x400253FC"
            value={state.data}
            bits={8}
            bitLabels={PORTF_BIT_LABELS}
            onToggleBit={(bit) => toggleBit('data', bit)}
          />
        </div>

        {/* Live Hardware Output Panel */}
        <div className="lg:col-span-4 space-y-3">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--text-primary)]">Live RGB LED & Status</span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${
                  evalRes.clockEnabled
                    ? 'bg-emerald-500/15 text-[var(--accent-green)]'
                    : 'bg-red-500/15 text-[var(--accent-red)]'
                }`}
              >
                {evalRes.clockEnabled ? 'CLK ON' : 'CLK OFF'}
              </span>
            </div>

            <div className="flex items-center gap-4 p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div
                className="w-12 h-12 rounded-full border-2 border-[var(--border-strong)] shrink-0 transition"
                style={{
                  backgroundColor: evalRes.leds.hexColor,
                  boxShadow:
                    evalRes.leds.red || evalRes.leds.blue || evalRes.leds.green
                      ? `0 0 18px ${evalRes.leds.hexColor}`
                      : 'none',
                }}
              />
              <div className="text-xs space-y-1">
                <div className="font-bold text-[var(--text-primary)]">
                  LED Color: {evalRes.leds.colorName}
                </div>
                <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                  R:{evalRes.leds.red ? 1 : 0} · B:{evalRes.leds.blue ? 1 : 0} · G:
                  {evalRes.leds.green ? 1 : 0}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono">
                  {evalRes.pf0Committed ? (
                    <span className="inline-flex items-center gap-1 text-[var(--accent-green)]">
                      <Unlock className="w-3 h-3" /> PF0 Unlocked (CR=0x{state.cr.toString(16).toUpperCase()})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[var(--accent-amber)]">
                      <Lock className="w-3 h-3" /> PF0 Locked (CR=0x{state.cr.toString(16).toUpperCase()})
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, sw1Pressed: !s.sw1Pressed }))}
                className={`py-1.5 rounded text-xs font-mono border cursor-pointer ${
                  state.sw1Pressed
                    ? 'bg-[var(--accent-cyan-soft)] border-[var(--accent-cyan)] text-[var(--accent-cyan)] font-bold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                SW1 (PF4): {state.sw1Pressed ? 'DOWN' : 'UP'}
              </button>
              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, sw2Pressed: !s.sw2Pressed }))}
                className={`py-1.5 rounded text-xs font-mono border cursor-pointer ${
                  state.sw2Pressed
                    ? 'bg-[var(--accent-cyan-soft)] border-[var(--accent-cyan)] text-[var(--accent-cyan)] font-bold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                SW2 (PF0): {state.sw2Pressed ? 'DOWN' : 'UP'}
              </button>
            </div>

            <div className="space-y-1">
              {evalRes.pins.map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between px-2.5 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono text-[11px]"
                >
                  <span className="font-bold text-[var(--text-primary)]">{p.name}</span>
                  <span className="text-[var(--text-muted)]">{p.direction}</span>
                  <span className="text-[var(--text-secondary)]">
                    {p.digitalEnabled ? 'DEN' : 'OFF'}
                  </span>
                  <span
                    className={`font-bold ${
                      p.active ? 'text-[var(--accent-green)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {p.logicLevel === null ? 'Z' : p.logicLevel}
                  </span>
                </div>
              ))}
            </div>

            <div className="text-[11px] text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">
              {lastAction}
            </div>
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

// --- Lab 5.4: GPIO Code Walkthrough ---
const GPIO_C_CODE = `void PortF_Init(void) {
  SYSCTL_RCGCGPIO_R |= 0x20;         // 1. Enable clock for Port F (Bit 5)
  while ((SYSCTL_PRGPIO_R & 0x20) == 0) {} // 2. Wait for Port F ready
  GPIO_PORTF_DIR_R  |= 0x0E;         // 3. PF1, PF2, PF3 as outputs
  GPIO_PORTF_DEN_R  |= 0x0E;         // 4. Enable digital I/O on PF1–PF3
}

int main(void) {
  PortF_Init();
  GPIO_PORTF_DATA_R = 0x02;          // 5. Red LED ON (PF1)
  GPIO_PORTF_DATA_R = 0x04;          // 6. Blue LED ON (PF2)
  GPIO_PORTF_DATA_R = 0x08;          // 7. Green LED ON (PF3)
  GPIO_PORTF_DATA_R = 0x0E;          // 8. White LED (PF1|PF2|PF3)
}`;

const GPIO_TRACE_STEPS: CodeTraceStep[] = [
  {
    line: 2,
    explanation:
      'Set bit 5 (0x20) of SYSCTL_RCGCGPIO_R to supply the system clock to GPIO Port F. Without this, any Port F access causes a BusFault.',
    registers: { SYSCTL_RCGCGPIO_R: '0x20', GPIO_PORTF_DIR_R: '0x00', GPIO_PORTF_DEN_R: '0x00', GPIO_PORTF_DATA_R: '0x00' },
    console: 'Port F clock gated ON (Bit 5 = 1)',
  },
  {
    line: 3,
    explanation:
      'Poll SYSCTL_PRGPIO_R bit 5 until the hardware confirms Port F peripheral clock stabilization (takes ~3 clock cycles).',
    registers: { SYSCTL_RCGCGPIO_R: '0x20', SYSCTL_PRGPIO_R: '0x20', GPIO_PORTF_DIR_R: '0x00', GPIO_PORTF_DEN_R: '0x00' },
    console: 'Port F peripheral ready',
  },
  {
    line: 4,
    explanation:
      'Set bits 1, 2, and 3 (0x0E = 0b0000_1110) in GPIO_PORTF_DIR_R to configure PF1 (Red), PF2 (Blue), and PF3 (Green) as outputs.',
    registers: { SYSCTL_RCGCGPIO_R: '0x20', GPIO_PORTF_DIR_R: '0x0E', GPIO_PORTF_DEN_R: '0x00', GPIO_PORTF_DATA_R: '0x00' },
    console: 'PF1, PF2, PF3 configured as OUTPUT',
  },
  {
    line: 5,
    explanation:
      'Set bits 1, 2, and 3 (0x0E) in GPIO_PORTF_DEN_R to enable the digital output drivers on PF1–PF3.',
    registers: { SYSCTL_RCGCGPIO_R: '0x20', GPIO_PORTF_DIR_R: '0x0E', GPIO_PORTF_DEN_R: '0x0E', GPIO_PORTF_DATA_R: '0x00' },
    console: 'Digital function enabled on PF1–PF3',
  },
  {
    line: 10,
    explanation: 'Write 0x02 (bit 1 = 1) to GPIO_PORTF_DATA_R, driving PF1 HIGH and illuminating the Red LED.',
    registers: { GPIO_PORTF_DIR_R: '0x0E', GPIO_PORTF_DEN_R: '0x0E', GPIO_PORTF_DATA_R: '0x02' },
    console: 'LED → RED (PF1 = 1)',
  },
  {
    line: 11,
    explanation: 'Write 0x04 (bit 2 = 1) to GPIO_PORTF_DATA_R, turning PF1 OFF and illuminating the Blue LED on PF2.',
    registers: { GPIO_PORTF_DIR_R: '0x0E', GPIO_PORTF_DEN_R: '0x0E', GPIO_PORTF_DATA_R: '0x04' },
    console: 'LED → BLUE (PF2 = 1)',
  },
  {
    line: 12,
    explanation: 'Write 0x08 (bit 3 = 1) to GPIO_PORTF_DATA_R, illuminating the Green LED on PF3.',
    registers: { GPIO_PORTF_DIR_R: '0x0E', GPIO_PORTF_DEN_R: '0x0E', GPIO_PORTF_DATA_R: '0x08' },
    console: 'LED → GREEN (PF3 = 1)',
  },
  {
    line: 13,
    explanation: 'Write 0x0E (bits 1, 2, 3 = 1) to GPIO_PORTF_DATA_R, turning all three RGB channels ON to produce White.',
    registers: { GPIO_PORTF_DIR_R: '0x0E', GPIO_PORTF_DEN_R: '0x0E', GPIO_PORTF_DATA_R: '0x0E' },
    console: 'LED → WHITE (PF1=1, PF2=1, PF3=1)',
  },
];

const WALKTHROUGH_VISUALS = [
  { clk: true, dir: 0x00, den: 0x00, data: 0x00, color: '#1e293b', label: 'Off (Clock Enabled)' },
  { clk: true, dir: 0x00, den: 0x00, data: 0x00, color: '#1e293b', label: 'Off (Port F Ready)' },
  { clk: true, dir: 0x0e, den: 0x00, data: 0x00, color: '#1e293b', label: 'Off (DIR Set, DEN=0)' },
  { clk: true, dir: 0x0e, den: 0x0e, data: 0x00, color: '#1e293b', label: 'Off (Ready to Drive)' },
  { clk: true, dir: 0x0e, den: 0x0e, data: 0x02, color: '#ef4444', label: 'Red (PF1 = 1)' },
  { clk: true, dir: 0x0e, den: 0x0e, data: 0x04, color: '#3b82f6', label: 'Blue (PF2 = 1)' },
  { clk: true, dir: 0x0e, den: 0x0e, data: 0x08, color: '#22c55e', label: 'Green (PF3 = 1)' },
  { clk: true, dir: 0x0e, den: 0x0e, data: 0x0e, color: '#f8fafc', label: 'White (PF1–PF3 = 1)' },
];

const Lab54CodeWalkthrough: React.FC = () => {
  const [stepIdx, setStepIdx] = useState(0);
  const vis = WALKTHROUGH_VISUALS[stepIdx] ?? WALKTHROUGH_VISUALS[0];

  const handleStepChange = useCallback((idx: number) => {
    setStepIdx(idx);
  }, []);

  return (
    <SimPanel
      id="lab-5-4"
      title="Lab 5.4 — TM4C123 GPIO Initialization Code Walkthrough"
      subtitle="Step forward and backward through the exact Lecture 5 Port F C initialization sequence with synchronized hardware LED feedback."
      badge="Lecture 5 · C Trace"
    >
      {/* Synchronized Live Port F Hardware Strip */}
      <div className="mb-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full border-2 border-[var(--border-strong)] transition"
            style={{
              backgroundColor: vis.color,
              boxShadow: vis.data !== 0 ? `0 0 16px ${vis.color}` : 'none',
            }}
          />
          <div>
            <div className="text-xs font-bold text-[var(--text-primary)]">
              Onboard RGB LED: {vis.label}
            </div>
            <div className="text-[11px] font-mono text-[var(--text-secondary)]">
              RCGCGPIO[5]={vis.clk ? 1 : 0} · DIR=0x{vis.dir.toString(16).toUpperCase().padStart(2, '0')} · DEN=0x
              {vis.den.toString(16).toUpperCase().padStart(2, '0')} · DATA=0x
              {vis.data.toString(16).toUpperCase().padStart(2, '0')}
            </div>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--accent-green)]">
          <ShieldCheck className="w-4 h-4" />
          <span>Synchronized with Step {stepIdx + 1}</span>
        </div>
      </div>

      <CodeWalkthrough
        title="PortF_Init() & RGB LED Sequence"
        language="C (TM4C123)"
        modeLabel="Educational Trace"
        code={GPIO_C_CODE}
        steps={GPIO_TRACE_STEPS}
        onStepChange={handleStepChange}
      />

      <EquationBox label="Register Bit Mask Reference">
        PF1 (Red) = 0x02 (bit 1) · PF2 (Blue) = 0x04 (bit 2) · PF3 (Green) = 0x08 (bit 3) · Combined = 0x0E
      </EquationBox>
    </SimPanel>
  );
};

export const Lecture05Labs: React.FC<{ onlyLab?: string }> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-6">
      {show('lab-5-1') && <Lab51CortexExplorer />}
      {show('lab-5-2') && <Lab52VirtualLaunchPad />}
      {show('lab-5-3') && <Lab53GpioRegisters />}
      {show('lab-5-4') && <Lab54CodeWalkthrough />}
    </div>
  );
};
