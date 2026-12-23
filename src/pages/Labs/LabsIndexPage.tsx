import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAppStore } from '../../hooks/useAppStore';

interface LabDirectoryItem {
  id: string;
  title: string;
  category: string;
  lectureId: number;
  description: string;
}

export const LAB_DIRECTORY: LabDirectoryItem[] = [
  { id: 'lab-1-1', title: '1.1 Embedded System Architecture Dataflow', category: 'Embedded Fundamentals', lectureId: 1, description: 'Animate Sensor -> ADC -> CPU -> Actuator across Thermostat, Auto-Light, Fluid & Obstacle presets.' },
  { id: 'lab-1-2', title: '1.2 Automotive Embedded System Explorer', category: 'Embedded Fundamentals', lectureId: 1, description: 'Inspect Engine ECU, ABS, ASC+T, Dashboard, and inter-ECU vehicle bus.' },
  { id: 'lab-1-3', title: '1.3 Closed-Loop Feedback Control', category: 'Embedded Fundamentals', lectureId: 1, description: 'Adjust setpoint and environment to watch closed-loop actuator regulation.' },
  { id: 'lab-2-1', title: '2.1 Real-Time Deadline & Slack Simulator', category: 'Embedded Fundamentals', lectureId: 2, description: 'Evaluate completion time, slack = Deadline - Completion, and Hard vs Soft RT violations.' },
  { id: 'lab-2-2', title: '2.2 Embedded Design Trade-offs Matrix', category: 'Embedded Fundamentals', lectureId: 2, description: 'Compare MCU, GPP, DSP, and ASIC across power, cost, memory, performance, and flexibility.' },
  { id: 'lab-2-3', title: '2.3 Programmable Thermostat Chart', category: 'Embedded Fundamentals', lectureId: 2, description: 'Live temperature regulation chart comparing event-driven and polling modes.' },
  { id: 'lab-3-1', title: '3.1 Harvard vs. Von Neumann Architecture', category: 'Processor Architecture', lectureId: 3, description: 'Side-by-side animated bus transfers highlighting simultaneous fetch vs shared bus contention.' },
  { id: 'lab-3-2', title: '3.2 Instruction Pipeline Simulator', category: 'Processor Architecture', lectureId: 3, description: 'Step through 3-stage Fetch/Decode/Execute (and 5-stage generalized mode) with pipeline stalls.' },
  { id: 'lab-3-3', title: '3.3 Endianness Explorer (16/32-bit)', category: 'Processor Architecture', lectureId: 3, description: 'Inspect Big-Endian vs Little-Endian byte placement in hex, binary, and decimal.' },
  { id: 'lab-3-4', title: '3.4 DSP Moving-Average Playground', category: 'Processor Architecture', lectureId: 3, description: 'Filter noisy waveforms using MAC-style moving average windowing.' },
  { id: 'lab-3-5', title: '3.5 Electronic Components Lab (7 Devices)', category: 'Microcontroller Peripherals', lectureId: 3, description: 'Interactive LED, Push Button, 7-Segment (CA/CC), Stepper Motor, Relay, Piezo Buzzer, Optocoupler.' },
  { id: 'lab-3-6', title: '3.6 PCB Design Workflow Explorer', category: 'Embedded Fundamentals', lectureId: 3, description: 'Walk through Requirements -> Schematic -> Layout -> Fabrication -> Assembly -> Testing.' },
  { id: 'lab-4-1', title: '4.1 Logic Gates & Truth Table', category: 'Digital Electronics', lectureId: 4, description: 'Interactive AND, OR, NOT, NAND, NOR, XOR, XNOR gates with live wire states.' },
  { id: 'lab-4-2', title: '4.2 Interactive Digital Circuit Builder', category: 'Digital Electronics', lectureId: 4, description: 'Build combinational circuits with live propagation, unconnected input & feedback cycle detection.' },
  { id: 'lab-4-3', title: '4.3 Boolean Expression Visualizer', category: 'Digital Electronics', lectureId: 4, description: 'Evaluate Boolean formulas, generate truth tables, and verify simplification.' },
  { id: 'lab-4-4', title: '4.4 Karnaugh Map Simplifier (2/3/4-Var)', category: 'Digital Electronics', lectureId: 4, description: 'Gray-code K-Map with wrap-around grouping, don\'t-cares, and eliminated variable trace.' },
  { id: 'lab-4-5', title: '4.5 Logic Optimization Metrics', category: 'Digital Electronics', lectureId: 4, description: 'Compare original vs simplified gate count, logic depth, and truth table equivalence.' },
  { id: 'lab-5-1', title: '5.1 ARM Cortex-M4 Architecture Explorer', category: 'Processor Architecture', lectureId: 5, description: 'Clickable block diagram covering Core, NVIC, SysTick, MPU, FPU, ICD, and Bus Matrix.' },
  { id: 'lab-5-2', title: '5.2 Virtual Tiva C LaunchPad (EK-TM4C123GXL)', category: 'Microcontroller Peripherals', lectureId: 5, description: 'Flagship interactive board with clickable MCU, RGB LED (PF1–PF3), SW1/SW2, ICDI, and headers.' },
  { id: 'lab-5-3', title: '5.3 TM4C123 GPIO Register Simulator', category: 'Microcontroller Peripherals', lectureId: 5, description: 'Live bit-level RCGCGPIO, LOCK, CR, DIR, PUR, DEN, DATA editor driving virtual LEDs.' },
  { id: 'lab-5-4', title: '5.4 GPIO Firmware Walkthrough', category: 'Microcontroller Peripherals', lectureId: 5, description: 'Synchronized step-by-step C code execution updating Port F registers and board LEDs.' },
  { id: 'lab-6-1', title: '6.1 Address Bus & Memory Capacity Calculator', category: 'Memory & Registers', lectureId: 6, description: 'Compute 2^n addressable locations and total KiB/MiB/GiB for 1, 2, or 4-byte word sizes.' },
  { id: 'lab-6-2', title: '6.2 Cortex-M4 4 GB Memory Map Explorer', category: 'Memory & Registers', lectureId: 6, description: 'Enter any 32-bit hex address to locate Flash, SRAM, Peripherals, External RAM, or PPB.' },
  { id: 'lab-6-3', title: '6.3 Memory-Mapped GPIO (APB vs AHB)', category: 'Memory & Registers', lectureId: 6, description: 'Compute verified TM4C123 Base + Offset register addresses across Ports A–F.' },
  { id: 'lab-6-4', title: '6.4 Stack & Function Call Visualizer', category: 'Memory & Registers', lectureId: 6, description: 'Trace SP, LR, PC, and stack frames for Lecture 6 main() -> some_function().' },
  { id: 'lab-6-5', title: '6.5 32-Bit Register Bit Manipulation', category: 'Memory & Registers', lectureId: 6, description: 'Interactive Set, Clear, Toggle, Mask, Shift Left/Right with live C expressions.' },
  { id: 'lab-7-1', title: '7.1 Clock Tree & Backwards Frequency Planner', category: 'Analog Signals & ADC', lectureId: 7, description: 'Configure oscillators, dividers, and solve backwards frequency planning (e.g. 20 MHz / 2 = 10 MHz).' },
  { id: 'lab-7-2', title: '7.2 ADC Oscilloscope (Sample -> Quantize -> Encode)', category: 'Analog Signals & ADC', lectureId: 7, description: 'Live waveform sampling, quantization staircase, binary codes, and error plot.' },
  { id: 'lab-7-3', title: '7.3 Dual-Convention ADC Calculator', category: 'Analog Signals & ADC', lectureId: 7, description: 'Shows both ideal floor(Vin/Vref × 2^N) and instructor round(Vin/Vref × (2^N - 1)) formulas.' },
  { id: 'lab-7-4', title: '7.4 Virtual Potentiometer (PE3 / AIN0)', category: 'Analog Signals & ADC', lectureId: 7, description: 'Drag the potentiometer wiper to observe real-time 12-bit TM4C123 ADC conversion.' },
  { id: 'lab-7-5', title: '7.5 Sampling & Aliasing (Nyquist Lab)', category: 'Analog Signals & ADC', lectureId: 7, description: 'Visualize aliasing when fs <= 2·fmax vs proper reconstruction.' },
  { id: 'lab-8-1', title: '8.1 SPI 4-Mode Logic Analyzer', category: 'Communication Protocols', lectureId: 8, description: 'Interactive SCK/MOSI/MISO/CS analyzer across Modes 0–3 with ADS1118 example.' },
  { id: 'lab-8-2', title: '8.2 I2C Transaction & SDA Ownership Visualizer', category: 'Communication Protocols', lectureId: 8, description: 'Trace START, 7-bit address, R/W, ACK/NACK, data bytes, Repeated START, and STOP.' },
  { id: 'lab-8-3', title: '8.3 UART Frame & TM4C123 IBRD/FBRD Lab', category: 'Communication Protocols', lectureId: 8, description: 'Inspect Start, LSB-first Data, Parity, Stop bits, baud mismatch, and 16 MHz divisor math.' },
  { id: 'lab-8-4', title: '8.4 Serial Protocol Trade-off Selector', category: 'Communication Protocols', lectureId: 8, description: 'Compare SPI, I2C, and UART across wiring, duplex, addressing, and scenario fit.' },
  { id: 'lab-8-5', title: '8.5 Protocol Waveform Debugger', category: 'Communication Protocols', lectureId: 8, description: 'Solve curated SPI/I2C/UART waveform & fault identification challenges.' },
  { id: 'lab-8-6', title: '8.6 ADC0 to UART5 Terminal Project', category: 'Communication Protocols', lectureId: 8, description: 'Live Potentiometer -> ADC0 SS3 -> UART5 -> PC terminal simulator.' },
  { id: 'lab-9-1', title: '9.1 Polling vs. Interrupts Timeline', category: 'Interrupts', lectureId: 9, description: 'Compare CPU utilization, polling checks, and event-to-response latency.' },
  { id: 'lab-9-2', title: '9.2 Interrupt Enable Pipeline', category: 'Interrupts', lectureId: 9, description: 'Toggle Event -> RIS -> IM -> NVIC -> CPU -> ISR -> ICR gates to see where IRQs block.' },
  { id: 'lab-9-3', title: '9.3 NVIC Priority & Preemptive Nesting', category: 'Interrupts', lectureId: 9, description: 'Cortex-M nesting simulator (lower number = higher priority, 0 highest).' },
  { id: 'lab-9-4', title: '9.4 PF4 / PF0 Button Interrupt Simulator', category: 'Interrupts', lectureId: 9, description: 'Verified TM4C123 Port F IRQ 30 with PF0 unlock (0x4C4F434B), pull-ups, and ICR.' },
  { id: 'lab-9-5', title: '9.5 Interrupt Fault Debugger', category: 'Interrupts', lectureId: 9, description: 'Diagnose 6 classic bugs: masked IM, disabled NVIC, wrong edge, missing ICR clear, no clock.' },
  { id: 'lab-10-1', title: '10.1 RTOS Preemptive Scheduler & Gantt Chart', category: 'RTOS', lectureId: 10, description: 'SYS/BIOS fixed-priority preemptive scheduler (larger number = higher priority) with metrics.' },
  { id: 'lab-10-2', title: '10.2 SYS/BIOS Execution Hierarchy', category: 'RTOS', lectureId: 10, description: 'Interactive Hwi > Swi > Task (0–31) > Idle preemption demonstrator.' },
  { id: 'lab-10-3', title: '10.3 Semaphore Producer-Consumer Lab', category: 'RTOS', lectureId: 10, description: 'Step through Semaphore_pend blocking and Semaphore_post unblocking.' },
  { id: 'lab-10-4', title: '10.4 Inter-Task Communication Pipeline', category: 'RTOS', lectureId: 10, description: 'Sensor -> Processing -> Output task queue & synchronization flow.' },
  { id: 'lab-10-5', title: '10.5 Bare Metal vs. RTOS Comparison', category: 'RTOS', lectureId: 10, description: 'Run the same workload in super-loop vs preemptive RTOS mode.' },
  { id: 'lab-10-6', title: '10.6 Resource Contention & Priority Inheritance', category: 'RTOS', lectureId: 10, description: 'Beyond-course extension demonstrating mutex priority inversion & inheritance.' },
  { id: 'lab-11-1', title: '11.1 FPGA Fabric Architecture Explorer', category: 'FPGA', lectureId: 11, description: 'Clickable grid of CLBs, BRAM, DSP slices, I/O blocks, and switch boxes.' },
  { id: 'lab-11-2', title: '11.2 2/3-Input LUT Playground', category: 'FPGA', lectureId: 11, description: 'Program SRAM truth-table bits and identify the implemented Boolean gate.' },
  { id: 'lab-11-3', title: '11.3 D Flip-Flop & Timing Diagram', category: 'FPGA', lectureId: 11, description: 'Step manual rising clock edges and synchronous/asynchronous reset.' },
  { id: 'lab-11-4', title: '11.4 Conceptual Programmable Routing Grid', category: 'FPGA', lectureId: 11, description: 'Route signals across a simplified educational switch fabric.' },
  { id: 'lab-11-5', title: '11.5 VHDL / Verilog HDL Visualizer', category: 'FPGA', lectureId: 11, description: 'Inspect Gate, MUX, Half/Full Adder, D-FF, and 27-bit Blink Counter with waveforms.' },
  { id: 'lab-11-6', title: '11.6 FPGA Design Flow & STA Slack Calculator', category: 'FPGA', lectureId: 11, description: 'Animate HDL -> Synth -> P&R -> STA (Slack = Period - Delay) -> Bitstream.' },
  { id: 'lab-11-7', title: '11.7 CPU vs. GPU vs. FPGA vs. ASIC', category: 'FPGA', lectureId: 11, description: 'Visual concurrency comparison and qualitative engineering trade-offs.' },
];

const CATEGORIES = [
  'All',
  'Embedded Fundamentals',
  'Digital Electronics',
  'Processor Architecture',
  'Memory & Registers',
  'Microcontroller Peripherals',
  'Analog Signals & ADC',
  'Communication Protocols',
  'Interrupts',
  'RTOS',
  'FPGA',
];

export const LabsIndexPage: React.FC = () => {
  const [category, setCategory] = useState('All');
  const { completedLabs } = useAppStore();

  const filtered =
    category === 'All' ? LAB_DIRECTORY : LAB_DIRECTORY.filter((l) => l.category === category);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Interactive Engineering Laboratories
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {LAB_DIRECTORY.length} interactive simulations organized by engineering discipline. Every lab runs deterministically in your browser with zero backend required.
          </p>
        </div>
        <div className="font-mono text-xs px-3 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-cyan)] tabular-nums">
          Explored: {completedLabs.length} / {LAB_DIRECTORY.length}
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

      <div className="grid md:grid-cols-2 gap-3">
        {filtered.map((lab) => {
          const done = completedLabs.includes(lab.id);
          return (
            <Link
              key={lab.id}
              to={`/lectures/${lab.lectureId}#${lab.id}`}
              className="group rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-cyan)]/60 transition flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[var(--accent-cyan)]">
                    L{String(lab.lectureId).padStart(2, '0')} · {lab.category}
                  </span>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <FlaskConical className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-cyan)] shrink-0" />
                  )}
                </div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition">
                  {lab.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {lab.description}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold text-[var(--accent-cyan)]">
                <span>Launch Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
