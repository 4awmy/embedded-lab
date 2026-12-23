import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, CircuitBoard, ExternalLink, Search } from 'lucide-react';

interface HardwareItem {
  id: string;
  name: string;
  category: 'MCU & Processors' | 'Boards' | 'Sensors' | 'Actuators & Displays' | 'FPGA';
  summary: string;
  specs: Array<{ label: string; value: string }>;
  pinNotes: string[];
  registers?: string[];
  lectures: number[];
  labLink?: string;
  source: string;
}

const HARDWARE_CATALOG: HardwareItem[] = [
  {
    id: 'tm4c123gh6pm',
    name: 'TI TM4C123GH6PM Microcontroller',
    category: 'MCU & Processors',
    summary:
      '32-bit ARM Cortex-M4F microcontroller used throughout CCS4207 on the Tiva C LaunchPad.',
    specs: [
      { label: 'Core', value: 'ARM Cortex-M4F (80 MHz max, FPU, MPU, NVIC)' },
      { label: 'Memory', value: '256 KB Flash, 32 KB SRAM, 2 KB EEPROM' },
      { label: 'GPIO', value: '43 programmable GPIOs (Ports A–F, APB & AHB)' },
      { label: 'ADC', value: '2× 12-bit ADC modules (ADC0/ADC1), 12 channels (AIN0–AIN11)' },
      { label: 'Comms', value: '8× UART, 4× I2C, 4× SSI (SPI), 2× CAN, USB OTG' },
      { label: 'Timers / PWM', value: '12× GP Timers, 16× PWM, 2× Watchdog, 2× QEI' },
    ],
    pinNotes: [
      'Port F: PF0 = SW2 (locked; unlock via LOCK = 0x4C4F434B, CR = 0x01), PF1 = Red LED, PF2 = Blue LED, PF3 = Green LED, PF4 = SW1.',
      'ADC0/ADC1 AIN0 = PE3 (Pin 6), AIN1 = PE2 (Pin 7), AIN9 = PE4 (Pin 59).',
      'UART5: PE4 = U5Rx, PE5 = U5Tx (PCTL = 0x00110000).',
    ],
    registers: [
      'SYSCTL_RCGCGPIO_R (0x400FE608)',
      'GPIO_PORTF_DIR_R (0x40025400 APB)',
      'GPIO_PORTF_DEN_R (0x4002551C APB)',
      'GPIO_PORTF_DATA_R (0x400253FC full mask)',
      'NVIC_EN0_R (IRQ 30 = Port F)',
    ],
    lectures: [5, 6, 7, 8, 9, 10],
    labLink: '/lectures/5',
    source: 'TI TM4C123GH6PM Datasheet (SPMS376E) & Lecture 5–9 slides',
  },
  {
    id: 'cortex-m4',
    name: 'ARM Cortex-M4F Processor Core',
    category: 'MCU & Processors',
    summary:
      'Low-power 32-bit RISC microcontroller core with Harvard bus matrix (IBUS, DBUS, SBUS), Thumb-2 ISA, DSP extensions, and single-precision FPU.',
    specs: [
      { label: 'Architecture', value: 'ARMv7E-M (32-bit RISC, Thumb/Thumb-2)' },
      { label: 'Core Registers', value: 'R0–R12 (GPR), SP (R13: MSP/PSP), LR (R14), PC (R15), xPSR' },
      { label: 'Address Space', value: '4 GB (2^32 bytes), memory-mapped peripherals at 0x40000000+' },
      { label: 'Core Peripherals', value: 'NVIC (up to 240 IRQs + 16 sys exceptions), 24-bit SysTick, MPU, ICD' },
    ],
    pinNotes: [
      'Core registers (R0–R15, xPSR, PRIMASK, CONTROL) are inside the CPU and NOT memory-mapped.',
      'NVIC priority: lower numeric value = higher priority (0 is highest).',
    ],
    lectures: [5, 6, 9],
    labLink: '/lectures/5',
    source: 'ARM Cortex-M4 Technical Reference Manual & Lecture 5–6',
  },
  {
    id: 'tiva-launchpad',
    name: 'EK-TM4C123GXL Tiva C LaunchPad',
    category: 'Boards',
    summary:
      'Official Texas Instruments evaluation board featuring the TM4C123GH6PM MCU, onboard ICDI debugger, RGB LED, two user switches, and BoosterPack headers (J1–J4).',
    specs: [
      { label: 'Target MCU', value: 'TM4C123GH6PM (64-pin LQFP)' },
      { label: 'Debugger', value: 'Onboard Stellaris ICDI over Micro-USB (JTAG/SWD + Virtual COM)' },
      { label: 'User I/O', value: 'RGB LED (PF1/PF2/PF3), SW1 (PF4), SW2 (PF0)' },
      { label: 'Headers', value: '4× 10-pin BoosterPack headers (J1, J2, J3, J4)' },
      { label: 'Supply', value: '5 V USB regulated to 3.3 V logic' },
    ],
    pinNotes: [
      'SW1 (PF4) and SW2 (PF0) are active-low push buttons requiring internal pull-ups (GPIOPUR).',
      'LEDs on PF1 (Red), PF2 (Blue), PF3 (Green) are active-high digital outputs.',
    ],
    lectures: [5, 6, 7, 8, 9, 10],
    labLink: '/lectures/5',
    source: 'TI EK-TM4C123GXL User Guide (SPMU296) & Lecture 5/9',
  },
  {
    id: 'arduino-uno',
    name: 'Arduino UNO (ATmega328P)',
    category: 'Boards',
    summary:
      '8-bit AVR prototyping development board referenced in Lecture 3 & 4 for rapid prototyping of LEDs, 7-segment displays, and sensor interfacing.',
    specs: [
      { label: 'MCU', value: 'ATmega328P (8-bit AVR RISC, 16 MHz)' },
      { label: 'Memory', value: '32 KB Flash, 2 KB SRAM, 1 KB EEPROM' },
      { label: 'I/O', value: '14 Digital I/O (6 PWM), 6× 10-bit Analog Inputs (A0–A5)' },
      { label: 'Logic Level', value: '5 V (requires level translator when interfacing with 3.3 V MCUs)' },
    ],
    pinNotes: [
      'Hardware UART on D0 (RX) / D1 (TX); SPI on D10–D13; I2C on A4 (SDA) / A5 (SCL).',
      'Best for rapid prototyping; custom PCBs are preferred for compact mass production.',
    ],
    lectures: [3, 4],
    labLink: '/lectures/3',
    source: 'Arduino UNO Documentation & Lecture 3',
  },
  {
    id: 'raspberry-pi',
    name: 'Raspberry Pi (Single-Board Computer)',
    category: 'Boards',
    summary:
      'Cortex-A application-processor board running a rich OS (Linux) — contrasted against bare-metal/RTOS Cortex-M microcontrollers in Lecture 5 & 10.',
    specs: [
      { label: 'Processor Class', value: 'ARM Cortex-A (64-bit Application Processor)' },
      { label: 'OS Environment', value: 'Rich General-Purpose OS (Linux), non-deterministic scheduling' },
      { label: 'I/O', value: '40-pin 3.3 V GPIO header (UART, I2C, SPI, PWM); no onboard ADC' },
    ],
    pinNotes: [
      'Uses 3.3 V logic; external ADC (e.g., ADS1118 over SPI) required for analog sensors.',
      'Not suited for hard real-time microsecond deadlines without an external MCU or RT patch.',
    ],
    lectures: [1, 5, 10],
    source: 'Raspberry Pi Documentation & Course Architecture Comparisons',
  },
  {
    id: 'analog-sensors',
    name: 'Analog Sensors & Potentiometer',
    category: 'Sensors',
    summary:
      'Continuous-voltage transducers (potentiometer, thermistor, LM35 temperature sensor) that output analog voltages requiring ADC conversion.',
    specs: [
      { label: 'Output', value: 'Continuous voltage (e.g., 0–3.3 V for TM4C123 ADC)' },
      { label: 'Interface', value: 'ADC input channel (e.g., PE3 / AIN0 on TM4C123)' },
      { label: 'Key Constraint', value: 'Vin must not exceed Vref (otherwise ADC clips at 2^N - 1)' },
    ],
    pinNotes: [
      'Potentiometer 3 pins: outer pins to 3.3 V and GND, center wiper to PE3 (AIN0).',
      'Match Vref slightly above max sensor output to maximize quantization resolution.',
    ],
    lectures: [1, 3, 7, 8],
    labLink: '/lectures/7',
    source: 'Lecture 7 Slides 21–32 & Lecture 8 Slide 30',
  },
  {
    id: 'digital-sensors',
    name: 'Digital Sensors (Hall Effect, PIR, IR, Ultrasonic)',
    category: 'Sensors',
    summary:
      'Transducers delivering discrete logic levels, pulse widths, or serial packets (SPI/I2C) for motion, proximity, and environmental sensing.',
    specs: [
      { label: 'Examples', value: 'Hall Effect (Adidas smart shoe), PIR motion, IR obstacle, Ultrasonic' },
      { label: 'Interfaces', value: 'GPIO digital input, timer capture (echo pulse), I2C, or SPI' },
    ],
    pinNotes: [
      'Check supply voltage (3.3 V vs 5 V) and use a level translator if voltages differ.',
      'Use interrupts rather than busy polling for sporadic alarm/event sensors.',
    ],
    lectures: [1, 3, 8, 9],
    labLink: '/lectures/1',
    source: 'Lecture 3 Slides 27–31 & Lecture 8 Slide 6',
  },
  {
    id: 'led-7seg',
    name: 'LEDs & 7-Segment Displays',
    category: 'Actuators & Displays',
    summary:
      'Visual indicator diodes and 8-LED numeric displays (segments A–G + DP) wired as Common Anode or Common Cathode.',
    specs: [
      { label: 'LED Requirement', value: 'Series current-limiting resistor to protect p-n junction' },
      { label: 'Common Anode', value: 'All anodes tied to VCC; segment turns ON when pin driven LOW (0)' },
      { label: 'Common Cathode', value: 'All cathodes tied to GND; segment turns ON when pin driven HIGH (1)' },
    ],
    pinNotes: [
      'Standard segment order: A (top), B (top-right), C (bottom-right), D (bottom), E (bottom-left), F (top-left), G (middle), DP (decimal point).',
    ],
    lectures: [3, 5],
    labLink: '/lectures/3',
    source: 'Lecture 3 Slides 33–36',
  },
  {
    id: 'switches-relays-motors',
    name: 'Switches, Relays, Optocouplers, Buzzers & Stepper Motors',
    category: 'Actuators & Displays',
    summary:
      'Electromechanical and optical I/O components for user input, galvanic isolation, audio alerts, and discrete angular motion.',
    specs: [
      { label: 'Push Buttons', value: 'Push-to-Make (NO) vs Push-to-Break (NC); require pull-up/pull-down' },
      { label: 'Stepper Motor', value: 'Discrete angular steps via sequential coil energization (A-B-C-D)' },
      { label: 'Relay', value: 'Electromagnetic coil + contacts for high-power load switching + isolation' },
      { label: 'Optocoupler', value: 'Internal LED + phototransistor for electrical/noise isolation' },
      { label: 'Piezo Buzzer', value: 'Self-driving (DC) vs External-driving (square wave / PWM)' },
    ],
    pinNotes: [
      'Never drive inductive coils (relays, steppers) directly from MCU GPIO pins without a driver transistor and flyback diode.',
    ],
    lectures: [3, 9],
    labLink: '/lectures/3',
    source: 'Lecture 3 Slides 37–43',
  },
  {
    id: 'fpga-fabric',
    name: 'FPGA Fabric (CLB, LUT, D-FF, BRAM, DSP)',
    category: 'FPGA',
    summary:
      'Field-Programmable Gate Array reconfigurable hardware fabric configured via a bitstream for true hardware parallelism and deterministic latency.',
    specs: [
      { label: 'CLB Contents', value: 'k-input LUT (2^k SRAM bits), D Flip-Flop, output MUX' },
      { label: 'Hard Blocks', value: 'Block RAM (BRAM), DSP slices (A×B+C), PLL/MMCM, Transceivers' },
      { label: 'Config Types', value: 'SRAM-based (volatile), Flash-based (non-volatile), Antifuse (OTP)' },
      { label: 'SoC FPGAs', value: 'ARM Processing System (PS) + Programmable Logic (PL) via AXI (e.g., Zynq)' },
    ],
    pinNotes: [
      '4-input LUT = 16 bits; 6-input LUT = 64 bits.',
      'SRAM-based FPGAs reload their bitstream from external flash on every power-up.',
    ],
    lectures: [11],
    labLink: '/lectures/11',
    source: 'Lecture 11 Slides 8–29 (Intro to FPGA)',
  },
];

const CATEGORIES = [
  'All',
  'MCU & Processors',
  'Boards',
  'Sensors',
  'Actuators & Displays',
  'FPGA',
] as const;

export const HardwareExplorerPage: React.FC = () => {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(HARDWARE_CATALOG[0].id);

  const filtered = HARDWARE_CATALOG.filter((item) => {
    const matchCat = category === 'All' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.specs.some((s) => s.value.toLowerCase().includes(q));
    return matchCat && matchQ;
  });

  const selected =
    filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? HARDWARE_CATALOG[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Hardware Explorer
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Verified specifications, pinouts, registers, and lecture cross-references for CCS4207 hardware.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter components..."
            className="w-full pl-9 pr-3 py-1.5 text-sm rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded text-xs font-semibold border transition cursor-pointer ${
              category === cat
                ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border-[var(--accent-cyan)]/40'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2">
          {filtered.map((item) => {
            const active = item.id === selected.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-3.5 rounded-lg border transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-cyan-soft)] border-[var(--accent-cyan)]/50'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">{item.name}</span>
                  <CircuitBoard className="w-4 h-4 text-[var(--accent-cyan)] shrink-0" />
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-1">{item.category}</div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[var(--accent-cyan)]" />
                <h2 className="text-xl font-bold text-[var(--text-primary)]">{selected.name}</h2>
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                {selected.summary}
              </p>
            </div>
            {selected.labLink && (
              <Link
                to={selected.labLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:opacity-90 transition"
              >
                <span>Open Related Lab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Verified Technical Specifications
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {selected.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                >
                  <div className="text-[11px] font-semibold text-[var(--accent-cyan)]">
                    {spec.label}
                  </div>
                  <div className="text-xs text-[var(--text-primary)] mt-0.5 leading-relaxed">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Pinout & Engineering Notes
            </h3>
            <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
              {selected.pinNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>

          {selected.registers && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Key Registers
              </h3>
              <div className="flex flex-wrap gap-2">
                {selected.registers.map((r) => (
                  <span
                    key={r}
                    className="px-2.5 py-1 rounded font-mono text-xs bg-[var(--bg-code)] text-cyan-300 border border-[var(--border-subtle)]"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span>Covered in:</span>
              {selected.lectures.map((lid) => (
                <Link
                  key={lid}
                  to={`/lectures/${lid}`}
                  className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--accent-cyan)] hover:underline font-mono"
                >
                  L{String(lid).padStart(2, '0')}
                </Link>
              ))}
            </div>
            <span className="font-mono text-[11px]">Source: {selected.source}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
