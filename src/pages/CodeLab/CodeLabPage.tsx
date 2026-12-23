import React, { useState } from 'react';
import { Bug, CheckCircle2, AlertTriangle, Code2 } from 'lucide-react';
import { CodeWalkthrough, CodeTraceStep } from '../../components/code/CodeWalkthrough';

interface WalkthroughExample {
  id: string;
  title: string;
  lecture: string;
  language: string;
  modeLabel: 'Educational Trace' | 'Static Reference' | 'Interactive Subset';
  code: string;
  steps: CodeTraceStep[];
}

const WALKTHROUGHS: WalkthroughExample[] = [
  {
    id: 'gpio-pf1',
    title: 'TM4C123 Port F Red LED (PF1) Direct Register Access',
    lecture: 'Lecture 05 & 06',
    language: 'Embedded C',
    modeLabel: 'Educational Trace',
    code: `#define SYSCTL_RCGCGPIO_R (*((volatile uint32_t *)0x400FE608))
#define GPIO_PORTF_DIR_R  (*((volatile uint32_t *)0x40025400))
#define GPIO_PORTF_DEN_R  (*((volatile uint32_t *)0x4002551C))
#define GPIO_PORTF_DATA_R (*((volatile uint32_t *)0x400253FC))

int main(void) {
    SYSCTL_RCGCGPIO_R |= 0x20;    // 1. Enable Port F clock (bit 5)
    GPIO_PORTF_DIR_R  |= 0x02;    // 2. Set PF1 as digital output
    GPIO_PORTF_DEN_R  |= 0x02;    // 3. Enable digital function on PF1
    GPIO_PORTF_DATA_R |= 0x02;    // 4. Drive PF1 HIGH (Red LED ON)
    GPIO_PORTF_DATA_R ^= 0x02;    // 5. Toggle PF1 (Red LED OFF)
    return 0;
}`,
    steps: [
      {
        line: 7,
        explanation:
          'Bitwise OR with 0x20 (1 << 5) activates clock gating for GPIO Port F. Without this, any Port F register access triggers a HardFault.',
        registers: { SYSCTL_RCGCGPIO_R: '0x00000020', GPIO_PORTF_DIR_R: '0x00' },
        console: 'Port F peripheral clock enabled',
      },
      {
        line: 8,
        explanation:
          'Bitwise OR with 0x02 (0000_0010b) sets bit 1 of GPIODIR (0x40025000 + 0x400 = 0x40025400), configuring PF1 as an output pin.',
        registers: { GPIO_PORTF_DIR_R: '0x02 (PF1=OUT)', GPIO_PORTF_DEN_R: '0x00' },
        console: 'PF1 direction = OUTPUT',
      },
      {
        line: 9,
        explanation:
          'Sets bit 1 in GPIODEN (offset 0x51C) so the PF1 pad digital driver is enabled.',
        registers: { GPIO_PORTF_DIR_R: '0x02', GPIO_PORTF_DEN_R: '0x02 (PF1=DIG)' },
        console: 'PF1 digital pad enabled',
      },
      {
        line: 10,
        explanation:
          'Writes 1 to bit 1 of GPIODATA. Because clock, direction, and digital enable are all set, the onboard Red LED illuminates.',
        registers: { GPIO_PORTF_DATA_R: '0x02 (PF1=HIGH)' },
        console: 'LaunchPad Red LED -> ON',
      },
      {
        line: 11,
        explanation:
          'Bitwise XOR (^= 0x02) flips only bit 1 without disturbing any other pins on Port F, turning the Red LED OFF.',
        registers: { GPIO_PORTF_DATA_R: '0x00 (PF1=LOW)' },
        console: 'LaunchPad Red LED -> OFF',
      },
    ],
  },
  {
    id: 'uart5-adc',
    title: 'TM4C123 UART5 (9600 8N1) & ADC0 SS3 Conversion',
    lecture: 'Lecture 08',
    language: 'Embedded C',
    modeLabel: 'Educational Trace',
    code: `SYSCTL_RCGCUART_R |= 0x20;          // Enable UART5 clock
SYSCTL_RCGCGPIO_R |= 0x10;          // Enable Port E clock
GPIO_PORTE_DEN_R   = 0x30;          // PE4 (Rx), PE5 (Tx) digital
GPIO_PORTE_AFSEL_R = 0x30;          // Alternate function on PE4, PE5
GPIO_PORTE_PCTL_R  = 0x00110000;    // Route UART5 to PE4/PE5
UART5_CTL_R  = 0;                   // Disable UART5 during config
UART5_IBRD_R = 104;                 // 16MHz / (16 * 9600) = 104.1667
UART5_FBRD_R = 11;                  // floor(0.1667 * 64 + 0.5) = 11
UART5_LCRH_R = 0x60;                // 8-bit, no parity, 1 stop (8N1)
UART5_CTL_R  = 0x301;               // Enable UARTEN | TXE | RXE
ADC0_PSSI_R |= (1<<3);              // Start ADC0 SS3 conversion
while ((ADC0_RIS_R & 8) == 0);      // Wait for conversion complete
adc_value = ADC0_SSFIFO3_R;         // Read 12-bit result (0..4095)
ADC0_ISC_R = 8;                     // Clear completion flag`,
    steps: [
      {
        line: 1,
        explanation: 'Enable UART5 clock (bit 5 = 0x20) and Port E clock (bit 4 = 0x10) so PE4/PE5 and UART5 registers respond.',
        registers: { SYSCTL_RCGCUART_R: '0x20', SYSCTL_RCGCGPIO_R: '0x10' },
      },
      {
        line: 5,
        explanation: 'Configure PE4 (U5Rx) and PE5 (U5Tx) as digital alternate-function pins with PCTL = 0x00110000.',
        registers: { GPIO_PORTE_AFSEL_R: '0x30', GPIO_PORTE_PCTL_R: '0x00110000' },
      },
      {
        line: 7,
        explanation: 'Calculate baud divisor for 16 MHz SysClk at 9600 baud: BRD = 16,000,000 / (16 × 9600) = 104.1667 -> IBRD = 104, FBRD = 11.',
        registers: { UART5_IBRD_R: '104', UART5_FBRD_R: '11', UART5_CTL_R: '0x000' },
      },
      {
        line: 10,
        explanation: 'Configure 8N1 frame format (LCRH = 0x60) and re-enable UART5 TX & RX (CTL = 0x301).',
        registers: { UART5_LCRH_R: '0x60', UART5_CTL_R: '0x301' },
        console: 'UART5 online at 9600 baud 8N1',
      },
      {
        line: 13,
        explanation: 'Trigger ADC0 Sample Sequencer 3, poll RIS bit 3 until ready, read 12-bit FIFO result, and clear ISC bit 3.',
        registers: { ADC0_SSFIFO3_R: '0x0800 (2048)', ADC0_ISC_R: '0x08' },
        variables: { adc_value: '2048', voltage: '1.638 V' },
        console: 'UART5 TX -> "Voltage = 1.638 Volts"',
      },
    ],
  },
  {
    id: 'gpiof-isr',
    title: 'TM4C123 GPIO Port F External Interrupt (SW1 / SW2)',
    lecture: 'Lecture 09',
    language: 'Embedded C',
    modeLabel: 'Educational Trace',
    code: `void GPIOF_Handler(void) {
    if (GPIO_PORTF_MIS_R & 0x10) {      // Did SW1 (PF4) fire?
        GPIO_PORTF_DATA_R |= (1 << 3);  // Turn Green LED (PF3) ON
        GPIO_PORTF_ICR_R  |= 0x10;      // Clear PF4 interrupt flag!
    }
    else if (GPIO_PORTF_MIS_R & 0x01) { // Did SW2 (PF0) fire?
        GPIO_PORTF_DATA_R &= ~0x08;     // Turn Green LED (PF3) OFF
        GPIO_PORTF_ICR_R  |= 0x01;      // Clear PF0 interrupt flag!
    }
}`,
    steps: [
      {
        line: 1,
        explanation: 'SW1 (PF4) falling edge triggers IRQ 30 -> NVIC looks up IVT offset 0x00B8 -> CPU stacks context and jumps to GPIOF_Handler.',
        registers: { GPIO_PORTF_MIS_R: '0x10', NVIC_ACTIVE0: 'IRQ 30' },
        console: 'Entered GPIOF_Handler()',
      },
      {
        line: 2,
        explanation: 'Check Masked Interrupt Status (GPIOMIS & 0x10) to identify which pin on Port F generated the interrupt.',
        registers: { GPIO_PORTF_MIS_R: '0x10 (PF4=1)' },
      },
      {
        line: 3,
        explanation: 'Set bit 3 in GPIODATA to turn ON the Green LED (PF3).',
        registers: { GPIO_PORTF_DATA_R: '0x08 (Green LED ON)' },
        console: 'PF3 Green LED -> ON',
      },
      {
        line: 4,
        explanation: 'CRITICAL: Write 1 to GPIOICR bit 4 (W1C) to clear the latched interrupt flag. Forgetting this causes the ISR to re-enter infinitely!',
        registers: { GPIO_PORTF_ICR_R: '0x10', GPIO_PORTF_MIS_R: '0x00' },
        console: 'PF4 interrupt cleared -> Return to main()',
      },
    ],
  },
  {
    id: 'tirtos-sem',
    title: 'TI-RTOS SYS/BIOS Timer Hwi -> Semaphore -> Task',
    lecture: 'Lecture 10',
    language: 'C (TI-RTOS)',
    modeLabel: 'Educational Trace',
    code: `// Timer Hardware Interrupt (Hwi) callback
void timerCb(void) {
    Semaphore_post(sem1);                  // Signal semaphore (non-blocking)
}

// Application Task
Void ledTaskFxn(UArg a0, UArg a1) {
    while (1) {
        Semaphore_pend(sem1, BIOS_WAIT_FOREVER); // Block with 0% CPU
        GPIO_toggle(Board_LED0);                 // Toggle LaunchPad LED
    }
}`,
    steps: [
      {
        line: 9,
        explanation: 'ledTaskFxn calls Semaphore_pend with count = 0. SYS/BIOS moves the Task to BLOCKED state (0% CPU usage) and runs Idle.',
        variables: { 'sem1.count': '0', ledTaskFxn: 'BLOCKED', CPU: 'Idle thread' },
      },
      {
        line: 3,
        explanation: 'Hardware timer expires -> Hwi preempts Idle and calls Semaphore_post(sem1), incrementing semaphore count and unblocking ledTaskFxn.',
        variables: { 'sem1.count': '1 -> 0', ledTaskFxn: 'READY -> RUNNING', Context: 'Hwi -> Task' },
        console: 'Hwi posted sem1',
      },
      {
        line: 10,
        explanation: 'SYS/BIOS scheduler resumes ledTaskFxn, which toggles Board_LED0 and loops back to Semaphore_pend.',
        variables: { Board_LED0: 'TOGGLED', ledTaskFxn: 'RUNNING' },
        console: 'Board_LED0 toggled via TI Driver',
      },
    ],
  },
  {
    id: 'vhdl-blink',
    title: 'FPGA 27-Bit Hardware Counter LED Blinker (100 MHz)',
    lecture: 'Lecture 11',
    language: 'VHDL',
    modeLabel: 'Static Reference',
    code: `library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity blink is
    port (clk : in  std_logic;
          led : out std_logic);
end entity;

architecture rtl of blink is
    signal cnt : unsigned(26 downto 0) := (others => '0');
begin
    process (clk) begin
        if rising_edge(clk) then
            cnt <= cnt + 1;
        end if;
    end process;
    led <= cnt(26);
end architecture;`,
    steps: [
      {
        line: 5,
        explanation: 'The entity declares the hardware module boundary: a 100 MHz clock input and a 1-bit LED output pin.',
      },
      {
        line: 11,
        explanation: 'Declares a 27-bit unsigned register (27 D Flip-Flops in FPGA CLBs) initialized to all zeros.',
        variables: { 'cnt[26:0]': '0x0000000 (27 FFs)' },
      },
      {
        line: 14,
        explanation: 'rising_edge(clk) instructs synthesis to infer synchronous D Flip-Flops updating in parallel on every clock rising edge.',
        variables: { 'cnt': 'cnt + 1 every 10 ns' },
      },
      {
        line: 18,
        explanation: 'Bit 26 toggles every 2^26 clock cycles (~0.67 s at 100 MHz), driving the LED continuously in pure hardware with zero CPU.',
        variables: { 'led': 'cnt(26)', togglePeriod: '~0.671 s' },
      },
    ],
  },
];

interface DebugChallenge {
  id: string;
  title: string;
  lecture: string;
  buggyCode: string;
  symptom: string;
  options: Array<{ label: string; fix: string; correct: boolean; explanation: string }>;
}

const DEBUG_CHALLENGES: DebugChallenge[] = [
  {
    id: 'dbg-1',
    title: 'HardFault when writing to GPIO_PORTF_DIR_R',
    lecture: 'Lecture 05',
    buggyCode: `int main(void) {
    GPIO_PORTF_DIR_R |= 0x02;
    GPIO_PORTF_DEN_R |= 0x02;
    GPIO_PORTF_DATA_R |= 0x02;
}`,
    symptom: 'MCU immediately enters FaultISR() on line 2.',
    options: [
      {
        label: 'Add SYSCTL_RCGCGPIO_R |= 0x20; before accessing Port F',
        fix: 'SYSCTL_RCGCGPIO_R |= 0x20;',
        correct: true,
        explanation:
          'Correct! All TM4C123 peripherals are clock-gated OFF by default to save power. Accessing Port F before enabling bit 5 of RCGCGPIO causes a bus fault.',
      },
      {
        label: 'Change |= 0x02 to = 0xFF',
        fix: 'GPIO_PORTF_DIR_R = 0xFF;',
        correct: false,
        explanation: 'Incorrect. The fault happens because the Port F clock is disabled, not because of the bitmask value.',
      },
      {
        label: 'Remove GPIO_PORTF_DEN_R',
        fix: '// removed DEN',
        correct: false,
        explanation: 'Incorrect. DEN is required to enable digital I/O on the pin.',
      },
    ],
  },
  {
    id: 'dbg-2',
    title: 'GPIOF_Handler keeps re-firing infinitely after one SW1 press',
    lecture: 'Lecture 09',
    buggyCode: `void GPIOF_Handler(void) {
    if (GPIO_PORTF_MIS_R & 0x10) {
        GPIO_PORTF_DATA_R ^= 0x08;
    }
}`,
    symptom: 'Main loop freezes forever after pressing SW1 once; Green LED flickers rapidly.',
    options: [
      {
        label: 'Add GPIO_PORTF_ICR_R |= 0x10; inside the if block',
        fix: 'GPIO_PORTF_ICR_R |= 0x10;',
        correct: true,
        explanation:
          'Correct! Writing 1 to GPIOICR clears the latched interrupt flag. Without clearing it, the NVIC immediately re-triggers GPIOF_Handler on return.',
      },
      {
        label: 'Disable NVIC_EN0_R inside the ISR',
        fix: 'NVIC_EN0_R &= ~(1<<30);',
        correct: false,
        explanation: 'Incorrect. That permanently disables all future Port F interrupts instead of clearing the current event flag.',
      },
      {
        label: 'Change 0x10 to 0x01',
        fix: 'if (GPIO_PORTF_MIS_R & 0x01)',
        correct: false,
        explanation: 'Incorrect. 0x10 is PF4 (SW1); 0x01 is PF0 (SW2).',
      },
    ],
  },
  {
    id: 'dbg-3',
    title: 'SW2 (PF0) configuration is ignored by hardware',
    lecture: 'Lecture 09',
    buggyCode: `SYSCTL_RCGCGPIO_R |= 0x20;
GPIO_PORTF_DIR_R &= ~0x01;
GPIO_PORTF_PUR_R |=  0x01;
GPIO_PORTF_DEN_R |=  0x01;`,
    symptom: 'Reading PF0 always returns 0; pull-up and digital enable bits do not stick.',
    options: [
      {
        label: 'Unlock PF0 first: GPIO_PORTF_LOCK_R = 0x4C4F434B; GPIO_PORTF_CR_R = 0x01;',
        fix: 'GPIO_PORTF_LOCK_R = 0x4C4F434B; GPIO_PORTF_CR_R = 0x01;',
        correct: true,
        explanation:
          'Correct! PF0 is an NMI-protected pin on TM4C123GH6PM and is locked by default. You must write the magic key 0x4C4F434B to GPIOLOCK and set bit 0 in GPIOCR.',
      },
      {
        label: 'Set GPIO_PORTF_DIR_R |= 0x01;',
        fix: 'GPIO_PORTF_DIR_R |= 0x01;',
        correct: false,
        explanation: 'Incorrect. SW2 is a push-button input (DIR bit = 0), not an output.',
      },
    ],
  },
];

export const CodeLabPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState(WALKTHROUGHS[0].id);
  const [debugAnswers, setDebugAnswers] = useState<Record<string, number>>({});

  const activeExample = WALKTHROUGHS.find((w) => w.id === selectedId) ?? WALKTHROUGHS[0];

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Firmware Code Laboratory
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Step-by-step annotated execution traces for Embedded C, TM4C123 register programming, TI-RTOS, and VHDL — plus interactive firmware debugging exercises.
        </p>
      </div>

      {/* Walkthrough Selector */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {WALKTHROUGHS.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => setSelectedId(ex.id)}
              className={`px-3 py-2 rounded text-xs font-semibold border transition cursor-pointer flex items-center gap-2 ${
                ex.id === activeExample.id
                  ? 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)] border-[var(--accent-cyan)]/50'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{ex.lecture}: {ex.title.split(' ')[0]} {ex.title.split(' ')[1]}</span>
            </button>
          ))}
        </div>

        <CodeWalkthrough
          key={activeExample.id}
          title={activeExample.title}
          language={activeExample.language}
          modeLabel={activeExample.modeLabel}
          code={activeExample.code}
          steps={activeExample.steps}
        />

        <p className="text-xs text-[var(--text-muted)]">
          Note: EmbeddedLab clearly distinguishes <strong>Educational Traces</strong> (deterministic step-by-step register &amp; state replays) from <strong>Static Reference</strong> HDL code. No native ARM compiler runs in the browser.
        </p>
      </div>

      {/* Debugging Exercises */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Bug className="w-5 h-5 text-amber-400" />
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            Firmware Debugging Challenges
          </h2>
        </div>

        <div className="grid gap-4">
          {DEBUG_CHALLENGES.map((ch) => {
            const chosenIdx = debugAnswers[ch.id];
            const chosen = chosenIdx !== undefined ? ch.options[chosenIdx] : null;
            return (
              <div
                key={ch.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{ch.title}</h3>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--accent-cyan)] border border-[var(--border-subtle)]">
                    {ch.lecture}
                  </span>
                </div>
                <p className="text-xs text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Observed Symptom: {ch.symptom}</span>
                </p>
                <pre className="p-3 rounded bg-[var(--bg-code)] text-slate-200 font-mono text-xs overflow-x-auto">
                  {ch.buggyCode}
                </pre>
                <div className="space-y-2">
                  {ch.options.map((opt, idx) => {
                    const isPicked = chosenIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setDebugAnswers((prev) => ({ ...prev, [ch.id]: idx }))}
                        className={`w-full text-left px-3 py-2 rounded border text-xs font-mono transition cursor-pointer ${
                          isPicked
                            ? opt.correct
                              ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                              : 'bg-red-500/15 border-red-500/50 text-red-300'
                            : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-cyan)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {chosen && (
                  <div
                    className={`p-3 rounded border text-xs leading-relaxed flex items-start gap-2 ${
                      chosen.correct
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                        : 'bg-red-500/10 border-red-500/40 text-red-200'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{chosen.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
