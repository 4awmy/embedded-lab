export type QuestionType = 'mcq' | 'tf' | 'numeric';
export type QuestionDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type QuestionSourceType =
  | 'Supplied Course Material'
  | 'Adapted from Course Examples'
  | 'Original Practice Question';

export interface PracticeQuestion {
  id: string;
  lectureId: number;
  topic: string;
  type: QuestionType;
  difficulty: QuestionDifficulty;
  sourceType: QuestionSourceType;
  sourceRef: string;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  numericTolerance?: number;
  formula?: string;
  explanation: string;
  labId?: string;
}

export const QUESTION_BANK: PracticeQuestion[] = [
  // =========================================================================
  // LECTURE 01 — Introduction to Embedded Systems
  // =========================================================================
  {
    id: 'L01-Q01',
    lectureId: 1,
    topic: 'History of Microprocessors',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 01 - lect1.pptx Slide 18; Week 01 - lect 1 question_portal.pdf',
    prompt:
      'Which 1971 commercial 4-bit single-chip microprocessor was originally developed by Intel for the Busicom 141-PF desktop calculator?',
    options: ['Intel 4004', 'Intel 8080', 'Motorola 6800', 'MOS 6502'],
    correctAnswer: 'Intel 4004',
    explanation:
      'The Intel 4004 (released in 1971) was the world’s first commercially available single-chip microprocessor, designed for Busicom’s 141-PF printing calculator and marking the dawn of microprocessor-based embedded systems.',
    labId: 'lab-1-1',
  },
  {
    id: 'L01-Q02',
    lectureId: 1,
    topic: 'Apollo Guidance Computer (AGC)',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 01 - lect1.pptx Slide 15; Week 01 - lect 1 question_portal.pdf',
    prompt:
      'Which specification set accurately describes the historic Apollo Guidance Computer (AGC) used in NASA’s Apollo program?',
    options: [
      '4K words ROM, 256 words RAM, 1.024 MHz clock, operated via the DSKY interface',
      '64 KB Flash, 8 KB SRAM, 16 MHz clock, operated via UART console',
      '1 MB ROM, 256 KB RAM, 20 MHz clock, operated via touchscreen display',
      '256 words ROM, 4K words RAM, 4.77 MHz clock, operated via punch cards',
    ],
    correctAnswer:
      '4K words ROM, 256 words RAM, 1.024 MHz clock, operated via the DSKY interface',
    explanation:
      'The MIT-designed Apollo Guidance Computer featured 4K words of fixed core-rope ROM (Block I), 256 words of erasable RAM, a 1.024 MHz clock, and the iconic DSKY (Display and Keyboard) interface for astronaut verb/noun commands.',
    labId: 'lab-1-1',
  },
  {
    id: 'L01-Q03',
    lectureId: 1,
    topic: 'Early Embedded Milestones',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 01 - lect1.pptx Slide 16',
    prompt:
      'Which 1961 military guidance system is widely recognized as the first mass-produced embedded computer using integrated circuits?',
    options: [
      'Minuteman-I (D-17B guidance computer)',
      'ENIAC ballistic calculator',
      'IBM System/360',
      'HP-35 scientific calculator',
    ],
    correctAnswer: 'Minuteman-I (D-17B guidance computer)',
    explanation:
      'The Autonetics D-17B guidance computer for the Minuteman-I missile (1961) was the first mass-produced embedded system, driving early semiconductor volume and lowering integrated circuit costs.',
    labId: 'lab-1-1',
  },
  {
    id: 'L01-Q04',
    lectureId: 1,
    topic: 'Aerospace & Mars Rovers',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 01 - lect1.pptx Slide 22',
    prompt:
      'Which radiation-hardened processor and real-time operating system power NASA’s Mars Perseverance rover?',
    options: [
      'BAE RAD750 processor running VxWorks RTOS',
      'ARM Cortex-M4 running FreeRTOS',
      'Intel Core i7 running Ubuntu Linux',
      'RISC-V RV32I running bare-metal firmware',
    ],
    correctAnswer: 'BAE RAD750 processor running VxWorks RTOS',
    explanation:
      'Perseverance (like Curiosity) relies on the radiation-hardened PowerPC-based BAE RAD750 (~200 MHz) running Wind River’s VxWorks RTOS for deterministic, fault-tolerant space operation.',
    labId: 'lab-1-1',
  },
  {
    id: 'L01-Q05',
    lectureId: 1,
    topic: 'General-Purpose vs Embedded Systems',
    type: 'tf',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 01 - lect 1 question_portal.pdf Q8',
    prompt:
      'Unlike general-purpose computers, embedded systems are designed to perform a dedicated function under strict resource constraints and typically do not allow end users to freely alter their core firmware.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    explanation:
      'Embedded systems combine dedicated hardware and application-specific firmware optimized for power, cost, size, and deterministic timing, whereas general-purpose PCs run arbitrary user-installed applications.',
    labId: 'lab-1-1',
  },
  {
    id: 'L01-Q06',
    lectureId: 1,
    topic: 'Automotive Embedded Systems',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 01 - lect1.pptx Slide 28',
    prompt:
      'In the BMW 850i automotive embedded case study, which two real-time safety/traction subsystems work together to prevent wheel lockup during braking and wheel spin during acceleration?',
    options: [
      'ABS (Anti-lock Braking System) and ASC+T (Automatic Stability Control + Traction)',
      'CAN-FD Infotainment and Tire Pressure Monitoring System (TPMS)',
      'OBD-II Diagnostics and Adaptive Cruise Control',
      'Electronic Power Steering and Cabin HVAC Controller',
    ],
    correctAnswer:
      'ABS (Anti-lock Braking System) and ASC+T (Automatic Stability Control + Traction)',
    explanation:
      'The BMW 850i used dedicated microcontrollers for ABS (preventing brake lockup) and ASC+T (regulating engine torque and braking individual wheels to maintain traction and stability).',
    labId: 'lab-1-2',
  },

  // =========================================================================
  // LECTURE 02 — Classification, Core & Design Attributes
  // =========================================================================
  {
    id: 'L02-Q01',
    lectureId: 2,
    topic: 'Six Purposes of Embedded Systems',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 02 - lect2.pptx Slides 8–10; Week 02 - lect 2 questions.pdf',
    prompt:
      'How does an ECG (electrocardiogram) machine differ from an automated air-conditioning controller under the six primary purposes of embedded systems?',
    options: [
      'An ECG performs Monitoring (observes variables without altering them), whereas an AC performs Control (imposes corrective action via actuators).',
      'An ECG performs Control, whereas an AC performs Data Communication only.',
      'Both systems exclusively perform Application-Specific User Interface tasks.',
      'An ECG performs Data Storage only, whereas an AC performs Signal Processing only.',
    ],
    correctAnswer:
      'An ECG performs Monitoring (observes variables without altering them), whereas an AC performs Control (imposes corrective action via actuators).',
    explanation:
      'Monitoring embedded systems (like ECGs and digital multimeters) measure and display physiological or physical variables without directly controlling them, while Control systems (like thermostats/ACs) drive actuators to regulate a variable toward a setpoint.',
    labId: 'lab-2-3',
  },
  {
    id: 'L02-Q02',
    lectureId: 2,
    topic: 'Hard vs Soft Real-Time Systems',
    type: 'tf',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 02 - lect 2 questions.pdf; Week 02 - lect2.pptx Slide 29',
    prompt:
      'In a hard real-time embedded system (such as an airbag controller), occasionally missing a deadline is acceptable as long as average system throughput remains high.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'Missing a deadline in a hard real-time system is strictly unacceptable and constitutes total or catastrophic system failure. Tolerating occasional missed deadlines with degraded quality is the definition of a soft real-time system.',
    labId: 'lab-2-1',
  },
  {
    id: 'L02-Q03',
    lectureId: 2,
    topic: 'Microprocessor (MPU) vs Microcontroller (MCU)',
    type: 'tf',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 02 - lect 2 questions.pdf; Week 02 - lect2.pptx Slide 21',
    prompt:
      'Microcontrollers (MCUs) strictly use a Von Neumann architecture with external RAM and ROM chips rather than on-chip memory.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'Microcontrollers integrate the CPU, RAM, Flash/ROM, timers, and I/O peripherals onto a single chip and predominantly use a Harvard (or modified Harvard) architecture. External RAM/ROM with Von Neumann architecture is typical of general-purpose microprocessors (MPUs).',
    labId: 'lab-2-2',
  },
  {
    id: 'L02-Q04',
    lectureId: 2,
    topic: 'Embedded Programming Languages',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 02 - lect2.pptx Slide 36',
    prompt:
      'Why does C remain the dominant language for resource-constrained embedded systems compared to full C++?',
    options: [
      'C provides direct hardware/bit-level control with minimal runtime overhead, whereas C++ features can increase compiled code size by roughly 2x.',
      'C++ cannot be compiled for ARM or AVR microcontrollers.',
      'C automatically manages garbage collection in hardware.',
      'C executes faster only on 64-bit desktop processors.',
    ],
    correctAnswer:
      'C provides direct hardware/bit-level control with minimal runtime overhead, whereas C++ features can increase compiled code size by roughly 2x.',
    explanation:
      'C offers predictable memory layout, deterministic execution, and compact binaries close to assembly efficiency. Unconstrained C++ features (exceptions, RTTI, heavy STL/templates) often inflate code size by ~2x in embedded benchmarks.',
    labId: 'lab-2-2',
  },
  {
    id: 'L02-Q05',
    lectureId: 2,
    topic: 'Concurrency: Tasks vs Threads',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 02 - lect2.pptx Slides 32–34',
    prompt:
      'What is the key architectural difference between a Task (Process) and Threads running inside that task?',
    options: [
      'A task owns an isolated memory address space, whereas threads within a task share that memory space while maintaining separate stacks and register contexts.',
      'Threads cannot share global variables, whereas separate tasks always share the same stack.',
      'A task can only run on a multi-core CPU, whereas threads only run on single-core MCUs.',
      'Threads require hardware interrupts to exist, whereas tasks do not.',
    ],
    correctAnswer:
      'A task owns an isolated memory address space, whereas threads within a task share that memory space while maintaining separate stacks and register contexts.',
    explanation:
      'Threads are lightweight execution units inside a task: they share code, global data, and heap memory for fast communication, but each thread keeps its own stack, program counter, and CPU registers.',
    labId: 'lab-2-1',
  },
  {
    id: 'L02-Q06',
    lectureId: 2,
    topic: 'Embedded System Triggering Classification',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Adapted from Course Examples',
    sourceRef: 'Week 02 - lect2.pptx Slide 18',
    prompt:
      'A fire alarm control panel that remains idle until a smoke sensor asserts a signal or a manual pull station is activated is best classified as:',
    options: [
      'Event-triggered embedded system',
      'Time-triggered embedded system',
      'Batch-processing mainframe system',
      'General-purpose interactive workstation',
    ],
    correctAnswer: 'Event-triggered embedded system',
    explanation:
      'Event-triggered systems react to asynchronous external or internal state changes (events/interrupts), whereas time-triggered systems execute activities strictly at pre-scheduled periodic clock intervals.',
    labId: 'lab-2-1',
  },

  // =========================================================================
  // LECTURE 03 — Hardware Architecture, Memory & Electronic Components
  // =========================================================================
  {
    id: 'L03-Q01',
    lectureId: 3,
    topic: 'Digital Signal Processors (DSPs)',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 03 - lect3.pptx Slides 4–6; Week 03 - lect 3 questions.pdf',
    prompt:
      'Why are Digital Signal Processors (DSPs) typically 2–3x faster than general-purpose processors on audio, radar, and telecommunications workloads?',
    options: [
      'They include dedicated hardware for single-cycle Multiply-Accumulate (MAC), Sum-of-Products (SOP), and FFT operations.',
      'They eliminate all on-chip RAM and execute directly from external hard drives.',
      'They run only 8-bit integer addition instructions without pipelining.',
      'They rely on a desktop operating system to schedule floating-point math.',
    ],
    correctAnswer:
      'They include dedicated hardware for single-cycle Multiply-Accumulate (MAC), Sum-of-Products (SOP), and FFT operations.',
    explanation:
      'DSPs feature specialized hardware multipliers, MAC units, circular addressing, and Harvard buses tailored for Sum-of-Products (SOP), digital filtering, and Fast Fourier Transform (FFT) computations, achieving 2–3x speedups over general-purpose CPUs.',
    labId: 'lab-3-4',
  },
  {
    id: 'L03-Q02',
    lectureId: 3,
    topic: 'Harvard vs Von Neumann Architecture',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 03 - lect3.pptx Slides 8–9; Week 03 - lect 3 questions.pdf',
    prompt:
      'What is the primary performance advantage of a Harvard architecture over a Von Neumann architecture?',
    options: [
      'Separate instruction and data buses allow simultaneous instruction fetch and data read/write in the same clock cycle.',
      'Instructions and data share a single bus, eliminating the need for an ALU.',
      'Harvard machines never require a program counter (PC).',
      'Harvard machines can only run CISC instruction sets.',
    ],
    correctAnswer:
      'Separate instruction and data buses allow simultaneous instruction fetch and data read/write in the same clock cycle.',
    explanation:
      'By separating program memory and data memory onto independent buses, Harvard architecture avoids the Von Neumann bottleneck where instruction fetches and data accesses contend for the same bus.',
    labId: 'lab-3-1',
  },
  {
    id: 'L03-Q03',
    lectureId: 3,
    topic: 'Byte Ordering (Endianness)',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 03 - lect3.pptx Slide 13; Week 03 - lect 3 Q answer.pdf',
    prompt:
      'A 32-bit word 0x12345678 is stored in memory starting at base address 0x1000 on a Little-Endian processor. Which byte is stored at address 0x1000?',
    options: ['0x78', '0x12', '0x56', '0x34'],
    correctAnswer: '0x78',
    explanation:
      'In Little-Endian byte ordering (used by ARM Cortex-M and x86), the Least Significant Byte (LSB = 0x78) is placed at the lowest memory address: 0x1000=0x78, 0x1001=0x56, 0x1002=0x34, 0x1003=0x12.',
    labId: 'lab-3-3',
  },
  {
    id: 'L03-Q04',
    lectureId: 3,
    topic: 'SRAM vs DRAM Memory',
    type: 'tf',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 03 - lect3.pptx Slides 16–18',
    prompt:
      'Static RAM (SRAM) stores each bit using a capacitor that leaks charge and therefore requires periodic refresh cycles, whereas Dynamic RAM (DRAM) uses flip-flops and needs no refresh.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'The statement is reversed: DRAM uses a transistor-capacitor pair that leaks charge and requires periodic refresh (offering high density and lower cost), while SRAM uses flip-flop latches (typically 6 transistors), is faster, and needs no refresh.',
    labId: 'lab-3-3',
  },
  {
    id: 'L03-Q05',
    lectureId: 3,
    topic: 'Embedded Build Toolchain (Locator)',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 03 - lect3.pptx Slides 21–23',
    prompt:
      'In the embedded firmware build process, what is the specific role of the Locator (or linker-locator script)?',
    options: [
      'Assigns exact physical ROM/Flash and RAM addresses to code and data sections for the target hardware memory map.',
      'Converts C source code into assembly instructions.',
      'Translates C preprocessor macros before compilation.',
      'Dynamically loads shared DLLs from a hard disk at runtime.',
    ],
    correctAnswer:
      'Assigns exact physical ROM/Flash and RAM addresses to code and data sections for the target hardware memory map.',
    explanation:
      'Unlike desktop executables relocated by an OS loader at runtime, embedded firmware must be placed at fixed physical addresses (Flash for code/constants, SRAM for variables/stack) by the Locator.',
    labId: 'lab-3-3',
  },
  {
    id: 'L03-Q06',
    lectureId: 3,
    topic: 'Electronic Components: 7-Segment & Optocoupler',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Adapted from Course Examples',
    sourceRef: 'Week 03 - lect3.pptx Slides 31–36; Week 03 - lect 3 questions.pdf',
    prompt:
      'How do you illuminate a segment on a Common Anode (CA) 7-segment display, and what component is used to electrically isolate an MCU pin from a noisy high-voltage load?',
    options: [
      'Drive the segment cathode LOW (0) to turn it ON; use an Optocoupler for galvanic isolation.',
      'Drive the segment cathode HIGH (1) to turn it ON; use a pull-down resistor for galvanic isolation.',
      'Drive the common pin LOW (0) and segments HIGH (1); use a Zener diode for optical isolation.',
      'Leave the segment pin floating; use a 7-segment decoder for high-voltage isolation.',
    ],
    correctAnswer:
      'Drive the segment cathode LOW (0) to turn it ON; use an Optocoupler for galvanic isolation.',
    explanation:
      'In a Common Anode display, all LED anodes connect to VCC, so a segment turns ON when its cathode is pulled LOW (active-low). An optocoupler transfers signals via light (LED + phototransistor) to provide complete electrical isolation.',
    labId: 'lab-3-5',
  },

  // =========================================================================
  // LECTURE 04 — Digital Circuit Design & Boolean Logic
  // =========================================================================
  {
    id: 'L04-Q01',
    lectureId: 4,
    topic: 'Basic Logic Gates & Boolean Expressions',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 04 - lect4.pptx Slides 5–12; Week 04 - lect 4 questions.pdf',
    prompt:
      'Which basic logic gate outputs HIGH (1) if and only if its two inputs have DIFFERENT logic levels?',
    options: [
      'XOR (Exclusive-OR: Y = A ⊕ B)',
      'XNOR (Exclusive-NOR: Y = (A ⊕ B)\')',
      'NAND (Y = (A · B)\')',
      'NOR (Y = (A + B)\')',
    ],
    correctAnswer: 'XOR (Exclusive-OR: Y = A ⊕ B)',
    explanation:
      'An XOR gate produces 1 when inputs differ (0,1 or 1,0) and 0 when inputs are equal (0,0 or 1,1). Its Boolean expression is A·B\' + A\'·B = A ⊕ B.',
    labId: 'lab-4-1',
  },
  {
    id: 'L04-Q02',
    lectureId: 4,
    topic: 'Combinational Arithmetic: Half Adder',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 04 - lect4.pptx Slide 20; Week 04 - lect 4 questions.pdf',
    prompt:
      'What are the Boolean output equations for a 1-bit Half Adder with inputs A and B?',
    options: [
      'Sum = A ⊕ B,  Carry = A · B',
      'Sum = A · B,  Carry = A ⊕ B',
      'Sum = A + B,  Carry = A · B',
      'Sum = A ⊕ B,  Carry = A + B',
    ],
    correctAnswer: 'Sum = A ⊕ B,  Carry = A · B',
    explanation:
      'Adding two 1-bit binary numbers produces Sum = 1 when exactly one input is 1 (XOR) and Carry = 1 only when both inputs are 1 (AND).',
    labId: 'lab-4-2',
  },
  {
    id: 'L04-Q03',
    lectureId: 4,
    topic: 'Multiplexers (4-to-1 MUX)',
    type: 'numeric',
    difficulty: 'intermediate',
    sourceType: 'Adapted from Course Examples',
    sourceRef: 'Week 04 - lect4.pptx Slide 24; Week 04 - lect 4 questions.pdf',
    prompt:
      'A 4-to-1 multiplexer has data inputs D0 = 1, D1 = 0, D2 = 1, D3 = 0. If the select lines are set to S1 S0 = 10 (binary), what is the numeric logic value (0 or 1) at output Y?',
    correctAnswer: '1',
    numericTolerance: 0,
    formula: 'Y = D_(S1S0_2) = D_2',
    explanation:
      'Select lines S1 S0 = 10 in binary equal decimal 2, routing data input D2 directly to output Y. Since D2 = 1, Y = 1.',
    labId: 'lab-4-2',
  },
  {
    id: 'L04-Q04',
    lectureId: 4,
    topic: 'Boolean Algebra Simplification',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 04 - lect4.pptx Slide 16; Week 04 - lect 4 questions.pdf',
    prompt:
      'Using Boolean algebra identities, what is the simplified form of F = A·B + A·B\'?',
    options: ['A', 'B', 'A + B', '1'],
    correctAnswer: 'A',
    explanation:
      'Factor out A using the distributive law: A·B + A·B\' = A·(B + B\'). By the complement law, B + B\' = 1, leaving A·1 = A.',
    labId: 'lab-4-3',
  },
  {
    id: 'L04-Q05',
    lectureId: 4,
    topic: 'De Morgan’s Laws',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 04 - lect4.pptx Slide 17',
    prompt:
      'According to De Morgan’s Theorem, the complement of a product (A · B)\' is logically equivalent to:',
    options: ['A\' + B\'', 'A\' · B\'', 'A + B', '(A + B)\''],
    correctAnswer: 'A\' + B\'',
    explanation:
      'De Morgan’s laws state that (A · B)\' = A\' + B\' and (A + B)\' = A\' · B\' (“break the bar, change the sign”). This allows NAND/NOR gate conversions.',
    labId: 'lab-4-3',
  },
  {
    id: 'L04-Q06',
    lectureId: 4,
    topic: 'Bitwise Masking & Toggling in Firmware',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Adapted from Course Examples',
    sourceRef: 'Week 04 - lect4.pptx Slides 30–34',
    prompt:
      'In embedded C register manipulation, which bitwise operator is used to clear/mask selected bits to 0 (with an inverted mask) and which operator is used to toggle selected bits?',
    options: [
      'Bitwise AND (&) to mask/clear bits; Bitwise XOR (^) to toggle bits',
      'Bitwise OR (|) to clear bits; Bitwise AND (&) to toggle bits',
      'Bitwise XOR (^) to clear bits; Bitwise OR (|) to toggle bits',
      'Logical AND (&&) to clear bits; Logical OR (||) to toggle bits',
    ],
    correctAnswer:
      'Bitwise AND (&) to mask/clear bits; Bitwise XOR (^) to toggle bits',
    explanation:
      'AND with 0 forces a bit to 0 while AND with 1 preserves it (reg &= ~mask). XOR with 1 inverts a bit while XOR with 0 leaves it unchanged (reg ^= mask).',
    labId: 'lab-4-5',
  },

  // =========================================================================
  // LECTURE 05 — ARM Architecture & TM4C123 LaunchPad GPIO
  // =========================================================================
  {
    id: 'L05-Q01',
    lectureId: 5,
    topic: 'ARM History & Origins',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 06 - lect 5.pdf Slides 3–6; Week 06 - lect 5 questions.pdf',
    prompt:
      'Which company founded in 1978 in Cambridge created the original ARM architecture, and what did the acronym ARM originally stand for?',
    options: [
      'Acorn Computers — Acorn RISC Machine',
      'Apple Computer — Apple Reduced Microprocessor',
      'Advanced Micro Devices — Advanced Register Machine',
      'Texas Instruments — Autonomous RISC Microcontroller',
    ],
    correctAnswer: 'Acorn Computers — Acorn RISC Machine',
    explanation:
      'Acorn Computers (founded 1978 in Cambridge, UK) designed the ARM1 in 1985 as the Acorn RISC Machine before spinning off ARM Ltd. (Advanced RISC Machines) in 1990.',
    labId: 'lab-5-1',
  },
  {
    id: 'L05-Q02',
    lectureId: 5,
    topic: 'ARM Thumb ISA & Cortex Families',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 06 - lect 5.pdf Slides 7–12; Week 06 - lect 5 questions.pdf',
    prompt:
      'Why was the 16-bit Thumb instruction set (made famous in the Nokia 6110) introduced, and which ARM Cortex family targets low-power deeply embedded microcontrollers like the TM4C123?',
    options: [
      'Thumb dramatically improves code density to save memory; Cortex-M targets deeply embedded microcontrollers.',
      'Thumb doubles clock frequency to 2 GHz; Cortex-A targets 8-bit microcontrollers.',
      'Thumb adds an MMU for Linux; Cortex-R targets smartphone GPUs.',
      'Thumb replaces all 32-bit registers with 8-bit registers; Cortex-M targets desktop servers.',
    ],
    correctAnswer:
      'Thumb dramatically improves code density to save memory; Cortex-M targets deeply embedded microcontrollers.',
    explanation:
      'The 16-bit Thumb ISA (used in the Nokia 6110’s ARM7TDMI) cut firmware size by ~30–35% for tight ROM budgets. Today, Cortex-A targets rich-OS applications, Cortex-R targets real-time safety systems, and Cortex-M targets microcontrollers.',
    labId: 'lab-5-1',
  },
  {
    id: 'L05-Q03',
    lectureId: 5,
    topic: '32-Bit Address Space & Cortex-M4 Memory Map',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 06 - lect 5.pdf Slides 15–18',
    prompt:
      'What is the total byte-addressable memory space of a 32-bit ARM Cortex-M4 processor, and which address range is reserved for memory-mapped Peripherals?',
    options: [
      '4 GB (2^32 bytes); Peripherals occupy 0x40000000 – 0x5FFFFFFF',
      '64 KB (2^16 bytes); Peripherals occupy 0x00000000 – 0x0000FFFF',
      '4 GB (2^32 bytes); Peripherals occupy 0x20000000 – 0x3FFFFFFF',
      '512 MB (2^29 bytes); Peripherals occupy 0xE0000000 – 0xFFFFFFFF',
    ],
    correctAnswer:
      '4 GB (2^32 bytes); Peripherals occupy 0x40000000 – 0x5FFFFFFF',
    explanation:
      'A 32-bit address bus addresses 2^32 = 4,294,967,296 bytes (4 GB). In the Cortex-M4 fixed memory map, 0x00000000–0x1FFFFFFF is Code, 0x20000000–0x3FFFFFFF is SRAM, and 0x40000000–0x5FFFFFFF (512 MB) is the Peripheral region.',
    labId: 'lab-5-1',
  },
  {
    id: 'L05-Q04',
    lectureId: 5,
    topic: 'Memory-Mapped GPIO Address Calculation',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 06 - lect 5.pdf Slide 26; Week 06 - lect 5 questions.pdf',
    prompt:
      'On the TM4C123GH6PM, GPIO Port F has an APB base address of 0x40025000 and the GPIODIR (Direction) register has an offset of 0x400. What is the exact memory address of GPIO_PORTF_DIR_R?',
    options: ['0x40025400', '0x40025040', '0x40029000', '0x4005D400'],
    correctAnswer: '0x40025400',
    formula: 'Register Address = Base + Offset = 0x40025000 + 0x400 = 0x40025400',
    explanation:
      'Adding the GPIODIR offset 0x400 to the Port F APB base address 0x40025000 yields 0x40025400.',
    labId: 'lab-5-3',
  },
  {
    id: 'L05-Q05',
    lectureId: 5,
    topic: 'Clock Gating on TM4C123',
    type: 'tf',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 06 - lect 5.pdf Slide 24',
    prompt:
      'After reset on the TM4C123 microcontroller, all GPIO port clocks are enabled by default so firmware can immediately write to GPIO_PORTF_DIR_R without configuring RCGCGPIO.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'To minimize power consumption, peripheral clocks are disabled (clock-gated OFF) by default after reset. Firmware must enable Port F’s clock via SYSCTL_RCGCGPIO_R before accessing any Port F register, or a BusFault/HardFault will occur.',
    labId: 'lab-5-3',
  },
  {
    id: 'L05-Q06',
    lectureId: 5,
    topic: 'C volatile Keyword for Hardware Registers',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 06 - lect 5.pdf Slide 28',
    prompt:
      'Why are memory-mapped register pointers in TM4C123 header files defined with the C `volatile` qualifier (e.g., `(*((volatile uint32_t *)0x40025400))`)?',
    options: [
      'It prevents the compiler from caching or optimizing away register reads/writes whose values can change asynchronously via hardware or ISRs.',
      'It places the register inside non-volatile Flash memory so it survives power loss.',
      'It automatically enables the peripheral clock gate before every write.',
      'It forces the CPU to execute the instruction in 16-bit Thumb mode.',
    ],
    correctAnswer:
      'It prevents the compiler from caching or optimizing away register reads/writes whose values can change asynchronously via hardware or ISRs.',
    explanation:
      'Without `volatile`, an optimizing compiler might read a hardware status register once into a CPU register and loop forever, or delete seemingly redundant writes to a peripheral control register.',
    labId: 'lab-5-4',
  },

  // =========================================================================
  // LECTURE 06 — Memory Systems, Bus Matrix & Core Registers
  // =========================================================================
  {
    id: 'L06-Q01',
    lectureId: 6,
    topic: 'EEPROM vs Flash Write Trade-off',
    type: 'numeric',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 08 - lect6.pdf Slide 11; Week 08 - Lecture6_Assignment',
    prompt:
      'An EEPROM writes at 1 µs per byte (endurance 10^6 cycles), while Flash writes at 10 µs per block (endurance 10^4 cycles). What is the break-even data size (in bytes) where EEPROM write time equals one Flash block write time?',
    correctAnswer: '10',
    numericTolerance: 0,
    formula: 'Break-even bytes = T_flash_block / T_eeprom_byte = 10 µs / 1 µs = 10 bytes',
    explanation:
      'Writing fewer than 10 bytes is faster in byte-addressable EEPROM (1 µs/byte), whereas writing more than 10 bytes is faster in block-oriented Flash (10 µs/block). The break-even point is 10 bytes.',
    labId: 'lab-6-1',
  },
  {
    id: 'L06-Q02',
    lectureId: 6,
    topic: 'Address Bus Capacity (8-bit Word)',
    type: 'numeric',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 08 - lect6.pdf Slide 17; Week 08 - Lecture6_Assignment',
    prompt:
      'A memory chip has 12 address lines and a 1-byte (8-bit) data bus width. What is its total storage capacity in bytes?',
    correctAnswer: '4096',
    numericTolerance: 0,
    formula: 'Capacity = 2^n × W = 2^12 × 1 byte = 4096 bytes (4 KB)',
    explanation:
      'With 12 address lines, there are 2^12 = 4096 distinct memory locations. At 1 byte per location, total capacity is 4096 bytes (4 KB).',
    labId: 'lab-6-1',
  },
  {
    id: 'L06-Q03',
    lectureId: 6,
    topic: 'Address Bus Capacity (16-bit Word)',
    type: 'numeric',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 08 - lect6.pdf Slide 18; Week 08 - Lecture6_Assignment',
    prompt:
      'A memory subsystem has 16 address lines and stores 2 bytes (16-bit word) at each addressable location. What is its total capacity in bytes?',
    correctAnswer: '131072',
    numericTolerance: 0,
    formula: 'Capacity = 2^16 × 2 bytes = 65536 × 2 = 131072 bytes (128 KB)',
    explanation:
      '16 address lines yield 2^16 = 65,536 locations. Multiplying by 2 bytes per location gives 131,072 bytes (128 KB).',
    labId: 'lab-6-1',
  },
  {
    id: 'L06-Q04',
    lectureId: 6,
    topic: 'ARM Cortex-M4 Bus Matrix',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 08 - lect6.pdf Slide 21',
    prompt:
      'In the ARM Cortex-M4 Bus Matrix, what are the roles of the I-Code (IBUS), D-Code (DBUS), and System (SBUS) buses?',
    options: [
      'IBUS fetches instructions from Code memory; DBUS loads/stores data in Code memory; SBUS accesses SRAM, peripherals, and external memory.',
      'IBUS connects to I2C peripherals; DBUS connects to DACs; SBUS connects to SPI peripherals.',
      'All three buses are time-multiplexed onto a single 8-bit pin.',
      'SBUS is exclusively used for instruction fetches while IBUS accesses SRAM.',
    ],
    correctAnswer:
      'IBUS fetches instructions from Code memory; DBUS loads/stores data in Code memory; SBUS accesses SRAM, peripherals, and external memory.',
    explanation:
      'The Cortex-M4 modified Harvard bus matrix separates instruction fetches (IBUS) and constant/literal data reads (DBUS) in the Code region from SRAM and peripheral transfers (SBUS), enabling concurrent bus activity.',
    labId: 'lab-6-2',
  },
  {
    id: 'L06-Q05',
    lectureId: 6,
    topic: 'Cortex-M4 Core Registers (LR / R14)',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 08 - lect6.pdf Slides 23–25',
    prompt:
      'Which statement is true regarding ARM Cortex-M4 core registers (R0–R15, xPSR)?',
    options: [
      'Core registers are NOT memory-mapped, and LR (R14) stores the return address when a subroutine is called.',
      'Core registers are memory-mapped starting at 0x20000000, and SP (R13) holds the return address.',
      'LR (R14) is the Program Counter and always points to Flash address 0x00000000.',
      'Core registers are stored in external EEPROM so they persist across resets.',
    ],
    correctAnswer:
      'Core registers are NOT memory-mapped, and LR (R14) stores the return address when a subroutine is called.',
    explanation:
      'Unlike peripheral registers, CPU core registers sit directly inside the processor core with no memory address. During a branch-and-link (BL) call, the return address is automatically saved in the Link Register (LR / R14).',
    labId: 'lab-6-4',
  },
  {
    id: 'L06-Q06',
    lectureId: 6,
    topic: 'GPIO Port B AHB Register Address',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 08 - lect6.pdf Slides 27–28; Week 08 - Lecture6_Assignment',
    prompt:
      'Given that TM4C123 GPIO Port B has an AHB base address of 0x40059000 and the GPIOIM (Interrupt Mask) register offset is 0x410, what is the full address of Port B’s AHB GPIOIM register?',
    options: ['0x40059410', '0x40005410', '0x40059041', '0x4005D410'],
    correctAnswer: '0x40059410',
    formula: 'Address = 0x40059000 + 0x410 = 0x40059410',
    explanation:
      'Adding the GPIOIM offset 0x410 to the GPIO Port B AHB base address 0x40059000 yields 0x40059410.',
    labId: 'lab-6-3',
  },

  // =========================================================================
  // LECTURE 07 — Clock Systems & Analog-to-Digital Conversion (ADC)
  // =========================================================================
  {
    id: 'L07-Q01',
    lectureId: 7,
    topic: 'Backwards Clock Frequency Planning',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 09 - Lecture_07_Enhanced.pptx Slides 12–15',
    prompt:
      'Using backwards frequency planning, a subsystem requires a 10 MHz clock and the maximum allowable source clock frequency is 24 MHz. Which source frequency and integer divider combination is valid?',
    options: [
      '20 MHz source with divider /2',
      '30 MHz source with divider /3',
      '24 MHz source with divider /2',
      '15 MHz source with divider /2',
    ],
    correctAnswer: '20 MHz source with divider /2',
    formula: 'f_source = f_target × N <= 24 MHz → 10 MHz × 2 = 20 MHz <= 24 MHz',
    explanation:
      'Working backwards from 10 MHz: N=1 gives 10 MHz, N=2 gives 20 MHz (within the 24 MHz limit), while N=3 gives 30 MHz (exceeds 24 MHz). Thus 20 MHz / 2 = 10 MHz is a valid configuration.',
    labId: 'lab-7-1',
  },
  {
    id: 'L07-Q02',
    lectureId: 7,
    topic: 'External Crystal vs Internal DCO',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 09 - Lecture_07_Enhanced.pptx Slides 6–9',
    prompt:
      'What is the main engineering trade-off between using an External Crystal Oscillator (XTAL) and an Internal Digitally Controlled Oscillator (DCO)?',
    options: [
      'External crystal offers much higher frequency accuracy/stability (needed for UART/USB) at higher cost/board space and slower startup; internal DCO starts fast with no external parts but drifts more with temperature/voltage.',
      'Internal DCO is always more accurate than a quartz crystal.',
      'External crystals cannot operate above 32 kHz.',
      'Internal DCO requires two external load capacitors on the PCB.',
    ],
    correctAnswer:
      'External crystal offers much higher frequency accuracy/stability (needed for UART/USB) at higher cost/board space and slower startup; internal DCO starts fast with no external parts but drifts more with temperature/voltage.',
    explanation:
      'Quartz crystals provide tight ppm frequency accuracy essential for timing-sensitive serial protocols, whereas internal RC/DCO oscillators save BOM cost, pins, and wake-up latency at the expense of frequency drift.',
    labId: 'lab-7-1',
  },
  {
    id: 'L07-Q03',
    lectureId: 7,
    topic: 'ADC Resolution & Step Size',
    type: 'numeric',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 09 - Lecture_07_Enhanced.pptx Slide 23',
    prompt:
      'Calculate the voltage step size (resolution) in millivolts (mV) for a 12-bit ADC with a reference voltage Vref = 3.3 V. Round to 3 decimal places.',
    correctAnswer: '0.806',
    numericTolerance: 0.002,
    formula: 'Step Size = Vref / 2^N = 3.3 V / 4096 = 0.0008057 V ≈ 0.806 mV',
    explanation:
      'A 12-bit ADC divides the 3.3 V reference span into 2^12 = 4096 quantization levels (or 4095 intervals), giving a step size of 3.3 / 4096 ≈ 0.8057 mV (~0.806 mV per LSB).',
    labId: 'lab-7-3',
  },
  {
    id: 'L07-Q04',
    lectureId: 7,
    topic: 'ADC Digital Code Conversion',
    type: 'numeric',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 09 - Lecture_07_Enhanced.pptx Slide 26',
    prompt:
      'Using the instructor’s ADC formula Code = round((Vin / Vref) × (2^N − 1)), what digital output code is produced when Vin = 1.0 V is applied to a 12-bit ADC with Vref = 3.3 V?',
    correctAnswer: '1241',
    numericTolerance: 1,
    formula: 'Code = round((1.0 / 3.3) × 4095) = round(1240.91) = 1241',
    explanation:
      'Substituting Vin = 1.0 V, Vref = 3.3 V, and 2^12 − 1 = 4095 gives (1.0 / 3.3) × 4095 = 1240.909, which rounds to 1241 (0x4D9).',
    labId: 'lab-7-3',
  },
  {
    id: 'L07-Q05',
    lectureId: 7,
    topic: 'ADC Over-Range Saturation / Clipping',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 09 - Lecture_07_Enhanced.pptx Slide 28',
    prompt:
      'What happens to the digital output of a 12-bit ADC (Vref = 3.3 V) if the analog input voltage Vin exceeds Vref (e.g., 3.5 V within pin limits)?',
    options: [
      'The output clips/saturates at the maximum digital code 4095 (0xFFF), and excessive voltage risks damaging the MCU pin.',
      'The ADC wraps around to 0 and continues counting upward.',
      'The ADC automatically doubles Vref internally to 6.6 V.',
      'The ADC outputs a negative two’s-complement integer.',
    ],
    correctAnswer:
      'The output clips/saturates at the maximum digital code 4095 (0xFFF), and excessive voltage risks damaging the MCU pin.',
    explanation:
      'Any input at or above Vref saturates at full-scale (2^12 − 1 = 4095), losing all amplitude information above Vref; exceeding the pin’s absolute maximum rating can permanently damage the silicon.',
    labId: 'lab-7-2',
  },
  {
    id: 'L07-Q06',
    lectureId: 7,
    topic: 'TM4C123 ADC Channel Pin Mapping',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 09 - Lecture_07_Enhanced.pptx Slide 32',
    prompt:
      'On the TM4C123GH6PM (LQFP-64), which GPIO pins correspond to analog input channels AIN0 and AIN9?',
    options: [
      'AIN0 = PE3 (Pin 6) and AIN9 = PE4 (Pin 59)',
      'AIN0 = PF0 (Pin 28) and AIN9 = PF4 (Pin 5)',
      'AIN0 = PA0 (Pin 17) and AIN9 = PA1 (Pin 18)',
      'AIN0 = PB0 (Pin 45) and AIN9 = PB1 (Pin 46)',
    ],
    correctAnswer: 'AIN0 = PE3 (Pin 6) and AIN9 = PE4 (Pin 59)',
    explanation:
      'Per the TM4C123GH6PM datasheet and lecture pinout table, AIN0 maps to Port E pin 3 (PE3, LQFP-64 Pin 6) and AIN9 maps to Port E pin 4 (PE4, LQFP-64 Pin 59).',
    labId: 'lab-7-4',
  },

  // =========================================================================
  // LECTURE 08 — Serial Communication Protocols (SPI, I2C, UART)
  // =========================================================================
  {
    id: 'L08-Q01',
    lectureId: 8,
    topic: 'SPI Clock Polarity & Phase (Mode 3)',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 10 - Lecture_08_notes.pdf Slides 8–10; Week 10 - Lecture_08_Questions',
    prompt:
      'In SPI Mode 3 (CPOL = 1, CPHA = 1), what is the idle state of SCLK and on which clock edge is data sampled?',
    options: [
      'SCLK idles HIGH; data is sampled on the rising (second/trailing) edge.',
      'SCLK idles LOW; data is sampled on the rising (first/leading) edge.',
      'SCLK idles HIGH; data is sampled on the falling (first/leading) edge.',
      'SCLK idles LOW; data is sampled on the falling (second/trailing) edge.',
    ],
    correctAnswer:
      'SCLK idles HIGH; data is sampled on the rising (second/trailing) edge.',
    explanation:
      'CPOL = 1 sets the idle clock state to HIGH, so the leading edge is falling (HIGH→LOW) and the trailing edge is rising (LOW→HIGH). CPHA = 1 samples on the trailing edge, which is the rising edge.',
    labId: 'lab-8-1',
  },
  {
    id: 'L08-Q02',
    lectureId: 8,
    topic: 'SPI Independent Chip-Select Pin Count',
    type: 'numeric',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 10 - Lecture_08_notes.pdf Slide 12; Week 10 - Lecture_08_Questions',
    prompt:
      'A microcontroller connects to 5 SPI peripheral devices using an independent slave-select (CS/SS) topology (not daisy-chained). How many total GPIO/SPI pins are required on the master?',
    correctAnswer: '8',
    numericTolerance: 0,
    formula: 'Total Pins = 3 shared (SCLK, MOSI, MISO) + N_slaves = 3 + 5 = 8',
    explanation:
      'SPI shares SCLK, MOSI, and MISO across all peripherals (3 pins) and requires one dedicated Chip Select (SS/CS) line per peripheral in independent mode: 3 + 5 = 8 pins.',
    labId: 'lab-8-1',
  },
  {
    id: 'L08-Q03',
    lectureId: 8,
    topic: 'I2C Bus Framing (START Condition)',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 10 - Lecture_08_notes.pdf Slides 18–19',
    prompt: 'How is an I2C START condition signaled on the 2-wire bus?',
    options: [
      'SDA transitions from HIGH to LOW while SCL remains HIGH.',
      'SDA transitions from LOW to HIGH while SCL remains HIGH.',
      'SCL transitions from HIGH to LOW while SDA remains LOW.',
      'Both SDA and SCL pulse LOW simultaneously for 10 clock cycles.',
    ],
    correctAnswer: 'SDA transitions from HIGH to LOW while SCL remains HIGH.',
    explanation:
      'During normal I2C data transfer, SDA may only change while SCL is LOW. A HIGH-to-LOW transition on SDA while SCL is HIGH uniquely signals START (and LOW-to-HIGH while SCL is HIGH signals STOP).',
    labId: 'lab-8-2',
  },
  {
    id: 'L08-Q04',
    lectureId: 8,
    topic: 'I2C Address Frame & R/W Bit',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 10 - Lecture_08_notes.pdf Slide 20',
    prompt:
      'In a standard 7-bit I2C transaction, what immediately follows the 7-bit slave address before the slave’s ACK/NACK bit?',
    options: [
      'The 1-bit Read/Write (R/W) direction bit (0 = Write, 1 = Read)',
      'A mandatory 8-bit CRC checksum',
      'A STOP condition followed by a parity bit',
      'The master’s own 7-bit hardware address',
    ],
    correctAnswer:
      'The 1-bit Read/Write (R/W) direction bit (0 = Write, 1 = Read)',
    explanation:
      'The first byte after START consists of the 7-bit slave address (MSB first) followed by the 8th bit indicating direction: 0 for master-write and 1 for master-read, followed by the 9th clock cycle for ACK/NACK.',
    labId: 'lab-8-2',
  },
  {
    id: 'L08-Q05',
    lectureId: 8,
    topic: 'UART Frame Timing Calculation',
    type: 'numeric',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 10 - Lecture_08_notes.pdf Slide 25; Week 10 - Lecture_08_Questions',
    prompt:
      'Calculate the total transmission duration in milliseconds (ms) of a single UART character frame configured as 9600 baud, 8N1 (1 start bit, 8 data bits, no parity, 1 stop bit). Round to 4 decimal places.',
    correctAnswer: '1.0417',
    numericTolerance: 0.002,
    formula: 'T_frame = (1 + 8 + 0 + 1) / 9600 s = 10 / 9600 s = 1.0417 ms',
    explanation:
      'An 8N1 frame contains 10 bits total (1 start + 8 data + 1 stop). At 9600 bits/second, one frame takes 10 / 9600 = 0.00104167 s = 1.0417 ms.',
    labId: 'lab-8-3',
  },
  {
    id: 'L08-Q06',
    lectureId: 8,
    topic: 'TM4C123 UART5 Baud Rate Divisor (IBRD / FBRD)',
    type: 'mcq',
    difficulty: 'advanced',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 10 - Lecture_08_notes.pdf Slides 28–29',
    prompt:
      'For TM4C123 UART5 running from a 16 MHz system clock (ClkDiv = 16) at a target baud rate of 9600 bps, what values must be programmed into UART5_IBRD_R and UART5_FBRD_R?',
    options: [
      'IBRD = 104, FBRD = 11',
      'IBRD = 104, FBRD = 16',
      'IBRD = 1666, FBRD = 43',
      'IBRD = 8, FBRD = 44',
    ],
    correctAnswer: 'IBRD = 104, FBRD = 11',
    formula:
      'BRD = 16,000,000 / (16 × 9600) = 104.1667 → IBRD = 104; FBRD = floor(0.1667 × 64 + 0.5) = 11',
    explanation:
      'BRD = 16,000,000 / (16 × 9600) = 104.16667. The integer portion is IBRD = 104, and the fractional register is floor(0.16667 × 64 + 0.5) = floor(11.167) = 11.',
    labId: 'lab-8-6',
  },

  // =========================================================================
  // LECTURE 09 — Interrupts, NVIC & TM4C123 GPIO Interrupts
  // =========================================================================
  {
    id: 'L09-Q01',
    lectureId: 9,
    topic: 'Interrupts vs Polling Design Choice',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 11 - Lect9_with_diagrams.pptx Slides 4–6 (Q1)',
    prompt:
      'For a battery-powered smoke detector that rarely detects smoke but must sound an alarm immediately when triggered, why is an interrupt-driven design superior to polling?',
    options: [
      'The MCU can stay in low-power sleep until the sensor triggers an interrupt, saving battery while guaranteeing low-latency response.',
      'Polling cannot read digital GPIO pins on ARM Cortex-M4 microcontrollers.',
      'Interrupts completely eliminate the need for a sensor.',
      'Polling requires an external crystal oscillator whereas interrupts do not.',
    ],
    correctAnswer:
      'The MCU can stay in low-power sleep until the sensor triggers an interrupt, saving battery while guaranteeing low-latency response.',
    explanation:
      'Polling wastes CPU cycles and battery power checking a rare event continuously. Interrupts allow deep sleep between events and trigger immediate hardware-vectored execution when smoke is detected.',
    labId: 'lab-9-1',
  },
  {
    id: 'L09-Q02',
    lectureId: 9,
    topic: 'ARM Cortex-M4 NVIC Priority & Preemption',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 11 - Lect9_with_diagrams.pptx Slides 10–12 (Q2)',
    prompt:
      'On the ARM Cortex-M4 NVIC, Interrupt A has priority level 2 and Interrupt B has priority level 5. If Interrupt A arrives while Interrupt B’s ISR is currently executing, what happens?',
    options: [
      'Interrupt A preempts Interrupt B because a LOWER priority number means HIGHER urgency in the NVIC.',
      'Interrupt B finishes first because 5 is numerically greater than 2.',
      'Both ISRs execute simultaneously on the same single core.',
      'Interrupt A is permanently discarded by the NVIC.',
    ],
    correctAnswer:
      'Interrupt A preempts Interrupt B because a LOWER priority number means HIGHER urgency in the NVIC.',
    explanation:
      'In the ARM Cortex-M NVIC, priority 0 is the highest programmable priority. Since 2 < 5, Interrupt A has higher priority and immediately nests (preempts) Interrupt B.',
    labId: 'lab-9-3',
  },
  {
    id: 'L09-Q03',
    lectureId: 9,
    topic: 'Enabling GPIO Port F IRQ in NVIC',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 11 - Lect9_with_diagrams.pptx Slide 18',
    prompt:
      'GPIO Port F on the TM4C123 is assigned IRQ number 30. Which C statement enables GPIO Port F interrupts in the NVIC?',
    options: [
      'NVIC_EN0_R |= (1 << 30);',
      'NVIC_EN1_R |= (1 << 30);',
      'NVIC_EN0_R |= (1 << 4);',
      'NVIC_PRI7_R = 30;',
    ],
    correctAnswer: 'NVIC_EN0_R |= (1 << 30);',
    explanation:
      'NVIC_EN0_R controls IRQs 0 through 31 (one bit per IRQ). Setting bit 30 (0x40000000) enables IRQ 30 (GPIO Port F) in the NVIC.',
    labId: 'lab-9-4',
  },
  {
    id: 'L09-Q04',
    lectureId: 9,
    topic: 'TM4C123 PF4 (SW1) Falling-Edge Configuration',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 11 - Lect9_with_diagrams.pptx Slides 20–22 (Q3)',
    prompt:
      'Switch SW1 on the Tiva C LaunchPad is wired to PF4 with an internal pull-up resistor (active-low: HIGH when released, LOW when pressed). What GPIO interrupt trigger register bits configure PF4 to interrupt on button press (falling edge)?',
    options: [
      'GPIOIS = 0 (edge-sensitive), GPIOIBE = 0 (single-edge), GPIOIEV = 0 (falling edge)',
      'GPIOIS = 1 (level-sensitive), GPIOIBE = 1 (both edges), GPIOIEV = 1 (rising edge)',
      'GPIOIS = 0 (edge-sensitive), GPIOIBE = 0 (single-edge), GPIOIEV = 1 (rising edge)',
      'GPIOIS = 1 (level-sensitive), GPIOIBE = 0 (single-edge), GPIOIEV = 0 (low level)',
    ],
    correctAnswer:
      'GPIOIS = 0 (edge-sensitive), GPIOIBE = 0 (single-edge), GPIOIEV = 0 (falling edge)',
    explanation:
      'Pressing the active-low switch creates a HIGH-to-LOW (falling) edge on PF4. This requires edge-sensitive (IS=0), controlled by IEV rather than both edges (IBE=0), and falling-edge selection (IEV=0).',
    labId: 'lab-9-4',
  },
  {
    id: 'L09-Q05',
    lectureId: 9,
    topic: 'TM4C123 PF0 Unlock Sequence',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 11 - Lect9_with_diagrams.pptx Slide 17',
    prompt:
      'PF0 (SW2) is locked by default on the TM4C123 because it is multiplexed with NMI. Which magic 32-bit value must be written to GPIO_PORTF_LOCK_R before setting bit 0 in GPIO_PORTF_CR_R?',
    options: ['0x4C4F434B', '0xDEADBEEF', '0x40025000', '0x0000001F'],
    correctAnswer: '0x4C4F434B',
    explanation:
      'Writing 0x4C4F434B (ASCII characters "LOCK") to GPIO_PORTF_LOCK_R unlocks the Commit Register (GPIO_PORTF_CR_R), allowing PF0 to be reconfigured as a normal GPIO input.',
    labId: 'lab-9-4',
  },
  {
    id: 'L09-Q06',
    lectureId: 9,
    topic: 'Debugging ISR Infinite Re-Firing',
    type: 'mcq',
    difficulty: 'advanced',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 11 - Lect9_with_diagrams.pptx Slide 25 (Q4)',
    prompt:
      'After pressing SW1 once, your program enters GPIOF_Handler() and then immediately re-enters it in an infinite loop, freezing main(). What is the most likely bug?',
    options: [
      'The ISR forgot to clear the interrupt flag by writing a 1 to the corresponding bit in GPIO_PORTF_ICR_R.',
      'The ISR forgot to disable the global system clock.',
      'GPIO_PORTF_DIR_R was configured as input instead of output.',
      'The NVIC priority was set to 0 instead of 7.',
    ],
    correctAnswer:
      'The ISR forgot to clear the interrupt flag by writing a 1 to the corresponding bit in GPIO_PORTF_ICR_R.',
    explanation:
      'If the peripheral interrupt flag is not cleared via GPIOICR before returning from the ISR, the NVIC sees the interrupt line still asserted and immediately re-triggers GPIOF_Handler() forever.',
    labId: 'lab-9-5',
  },

  // =========================================================================
  // LECTURE 10 — Real-Time Operating Systems (TI-RTOS & SYS/BIOS)
  // =========================================================================
  {
    id: 'L10-Q01',
    lectureId: 10,
    topic: 'Bare Metal vs RTOS Selection',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 12 - Lect10_RTOS_Lecture.pptx Slides 4–6 (Discuss 1)',
    prompt:
      'You are designing a very simple, low-cost wall thermostat that reads one temperature sensor every second and toggles a single relay. Which software architecture is most appropriate?',
    options: [
      'Bare metal (superloop / simple timer interrupt) to avoid unnecessary RTOS RAM/ROM overhead and complexity.',
      'A full multi-threaded RTOS with 16 tasks and TCP/IP stack.',
      'A desktop Linux distribution with virtual memory.',
      'A hardware FPGA soft-core running Windows.',
    ],
    correctAnswer:
      'Bare metal (superloop / simple timer interrupt) to avoid unnecessary RTOS RAM/ROM overhead and complexity.',
    explanation:
      'Bare metal is ideal for simple, single-purpose, cost-constrained embedded devices. An RTOS pays off when managing multiple concurrent, asynchronous tasks with strict real-time deadlines and complex I/O.',
    labId: 'lab-10-5',
  },
  {
    id: 'L10-Q02',
    lectureId: 10,
    topic: 'TI-RTOS SYS/BIOS Thread Priority Hierarchy',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 12 - Lect10_RTOS_Lecture.pptx Slides 9–11 (Discuss 2)',
    prompt:
      'In TI-RTOS (SYS/BIOS), which sequence lists threads strictly from HIGHEST priority to LOWEST priority?',
    options: [
      'Hwi > Swi > Task (priority 10) > Task (priority 5) > Idle',
      'Hwi > Swi > Task (priority 5) > Task (priority 10) > Idle',
      'Task (priority 10) > Hwi > Swi > Task (priority 5) > Idle',
      'Idle > Task (priority 5) > Swi > Hwi',
    ],
    correctAnswer:
      'Hwi > Swi > Task (priority 10) > Task (priority 5) > Idle',
    explanation:
      'SYS/BIOS enforces Hwi > Swi > Tasks > Idle. Crucially, unlike ARM NVIC interrupt numbers, a LARGER SYS/BIOS Task priority number means HIGHER priority (Task 10 preempts Task 5).',
    labId: 'lab-10-2',
  },
  {
    id: 'L10-Q03',
    lectureId: 10,
    topic: 'TI-RTOS Task Parameter & Sleep Timing',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 12 - Lect10_RTOS_Lecture.pptx Slides 14–16 (Discuss 3)',
    prompt:
      'In the TI-RTOS `empty_min` heartbeat example, `heartBeatFxn` calls `Task_sleep((UInt)arg0)` inside a `while (1)` loop to toggle an LED. If `taskParams.arg0` is changed from `1000` to `250`, how does the LED behavior change?',
    options: [
      'The LED blinks 4x faster (toggling every 250 ticks instead of every 1000 ticks).',
      'The LED blinks 4x slower.',
      'The task priority drops from 1000 to 250.',
      'The LED stays permanently ON because 250 is too small for Task_sleep.',
    ],
    correctAnswer:
      'The LED blinks 4x faster (toggling every 250 ticks instead of every 1000 ticks).',
    explanation:
      'Reducing the sleep duration from 1000 ticks to 250 ticks divides the toggle period by 4, making the LED blink 4 times faster.',
    labId: 'lab-10-1',
  },
  {
    id: 'L10-Q04',
    lectureId: 10,
    topic: 'BIOS_start() Control Flow',
    type: 'tf',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 12 - Lect10_RTOS_Lecture.pptx Slide 15',
    prompt:
      'In a TI-RTOS `main()` function, C statements placed immediately after `BIOS_start();` execute once every time the Idle loop runs.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      '`BIOS_start()` hands control permanently to the SYS/BIOS scheduler and never returns. Any code placed after `BIOS_start();` in `main()` is unreachable and never executes.',
    labId: 'lab-10-1',
  },
  {
    id: 'L10-Q05',
    lectureId: 10,
    topic: 'Semaphores vs Busy-Waiting',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 12 - Lect10_RTOS_Lecture.pptx Slides 17–18',
    prompt:
      'Why is blocking on `Semaphore_pend(sem, BIOS_WAIT_FOREVER)` vastly preferred over a busy-wait loop (`while (!flag);`) in an RTOS task?',
    options: [
      '`Semaphore_pend` moves the task to the Blocked state consuming 0% CPU so other tasks or low-power Idle can run, whereas busy-waiting burns 100% CPU.',
      '`Semaphore_pend` executes faster because it disables all hardware interrupts.',
      'Busy-waiting is syntactically illegal in C when using TI-RTOS.',
      '`Semaphore_pend` automatically increases the CPU clock speed.',
    ],
    correctAnswer:
      '`Semaphore_pend` moves the task to the Blocked state consuming 0% CPU so other tasks or low-power Idle can run, whereas busy-waiting burns 100% CPU.',
    explanation:
      'When a semaphore count is 0, `Semaphore_pend` suspends the task without wasting CPU cycles. Once an ISR or another task calls `Semaphore_post`, the kernel readies the blocked task immediately.',
    labId: 'lab-10-3',
  },
  {
    id: 'L10-Q06',
    lectureId: 10,
    topic: 'RTOS Scheduling & Priority Inversion',
    type: 'mcq',
    difficulty: 'advanced',
    sourceType: 'Original Practice Question',
    sourceRef: 'Week 12 - Lect10_RTOS_Lecture.pptx Slide 19 (IPC Extension)',
    prompt:
      'Which concurrency hazard occurs when a high-priority task is blocked waiting for a shared resource held by a low-priority task, while an unrelated medium-priority task preempts the low-priority task?',
    options: [
      'Priority Inversion',
      'Stack Underflow',
      'Clock Drift',
      'Bus Contention',
    ],
    correctAnswer: 'Priority Inversion',
    explanation:
      'Priority inversion delays a high-priority task behind a medium-priority task. RTOS mutexes mitigate this via Priority Inheritance (temporarily boosting the low-priority holder’s priority).',
    labId: 'lab-10-6',
  },

  // =========================================================================
  // LECTURE 11 — Introduction to FPGAs & Reconfigurable Hardware
  // =========================================================================
  {
    id: 'L11-Q01',
    lectureId: 11,
    topic: 'FPGA Core Architecture',
    type: 'mcq',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 13 - Lect11_Intro_to_FPGA.pptx Slides 5–8 (Q1)',
    prompt:
      'What are the fundamental building blocks that make an FPGA reconfigurable in the field?',
    options: [
      'Configurable Logic Blocks (containing LUTs and flip-flops) connected by a programmable routing/interconnect fabric.',
      'A fixed array of x86 CPU cores running a C interpreter.',
      'Permanent metal mask layers etched only during silicon fabrication.',
      'Analog operational amplifiers wired through mechanical relays.',
    ],
    correctAnswer:
      'Configurable Logic Blocks (containing LUTs and flip-flops) connected by a programmable routing/interconnect fabric.',
    explanation:
      'An FPGA implements custom digital circuits by loading truth tables into Lookup Tables (LUTs) inside CLBs and configuring programmable switch matrices to wire them together.',
    labId: 'lab-11-1',
  },
  {
    id: 'L11-Q02',
    lectureId: 11,
    topic: 'LUT Memory Capacity (4-Input LUT)',
    type: 'numeric',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 13 - Lect11_Intro_to_FPGA.pptx Slide 9 (Q2)',
    prompt:
      'How many configuration memory bits are required to store the full truth table of a 4-input Lookup Table (4-LUT) inside an FPGA?',
    correctAnswer: '16',
    numericTolerance: 0,
    formula: 'LUT bits = 2^k = 2^4 = 16 bits',
    explanation:
      'A k-input LUT stores one output bit for each of the 2^k input combinations. For k = 4, 2^4 = 16 memory bits.',
    labId: 'lab-11-2',
  },
  {
    id: 'L11-Q03',
    lectureId: 11,
    topic: 'LUT Memory Capacity (6-Input LUT)',
    type: 'numeric',
    difficulty: 'beginner',
    sourceType: 'Adapted from Course Examples',
    sourceRef: 'Week 13 - Lect11_Intro_to_FPGA.pptx Slide 9',
    prompt:
      'Modern Xilinx/AMD 7-Series and UltraScale FPGAs use 6-input LUTs. How many configuration memory bits does a single 6-input LUT contain?',
    correctAnswer: '64',
    numericTolerance: 0,
    formula: 'LUT bits = 2^k = 2^6 = 64 bits',
    explanation:
      'A 6-input LUT requires 2^6 = 64 SRAM configuration bits to represent any arbitrary 6-variable Boolean function.',
    labId: 'lab-11-2',
  },
  {
    id: 'L11-Q04',
    lectureId: 11,
    topic: 'SRAM-Based FPGA Volatility',
    type: 'tf',
    difficulty: 'beginner',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 13 - Lect11_Intro_to_FPGA.pptx Slide 13 (Q3)',
    prompt:
      'SRAM-based FPGAs are non-volatile and automatically retain their programmed hardware configuration after power is turned off.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    explanation:
      'SRAM configuration cells are volatile—they lose their bitstream when power is removed. On every power-up, an SRAM-based FPGA must reload its configuration from external non-volatile memory (such as QSPI Flash).',
    labId: 'lab-11-1',
  },
  {
    id: 'L11-Q05',
    lectureId: 11,
    topic: 'VHDL Synthesis: Sequential Logic Inference',
    type: 'mcq',
    difficulty: 'intermediate',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 13 - Lect11_Intro_to_FPGA.pptx Slides 22–24 (Q4)',
    prompt:
      'In synthesizable VHDL, placing signal assignments inside `if rising_edge(clk) then ... end if;` inside a clocked process infers which hardware primitive?',
    options: [
      'A D Flip-Flop (synchronous register)',
      'A purely combinational AND gate',
      'An asynchronous tri-state buffer',
      'A 4-to-1 analog multiplexer',
    ],
    correctAnswer: 'A D Flip-Flop (synchronous register)',
    explanation:
      'Edge-triggered sensitivity (`rising_edge(clk)`) tells the synthesis tool to map the signal update to synchronous D Flip-Flops clocked on the rising edge of `clk`.',
    labId: 'lab-11-5',
  },
  {
    id: 'L11-Q06',
    lectureId: 11,
    topic: 'Static Timing Analysis (STA) & SoC FPGAs',
    type: 'mcq',
    difficulty: 'advanced',
    sourceType: 'Supplied Course Material',
    sourceRef: 'Week 13 - Lect11_Intro_to_FPGA.pptx Slides 20, 30–32 (Q5–Q6)',
    prompt:
      'What does a NEGATIVE slack value in Static Timing Analysis (STA) signify, and how do Processing System (PS) and Programmable Logic (PL) communicate inside an SoC FPGA like Xilinx Zynq?',
    options: [
      'Negative slack means a setup timing violation (fix by pipelining/shortening the critical path or lowering clock frequency); Zynq PS and PL communicate over on-chip AXI buses.',
      'Negative slack means extra timing margin allowing a higher clock rate; Zynq PS and PL communicate over external UART cables.',
      'Negative slack means the FPGA ran out of LUTs; Zynq PS and PL communicate over I2C only.',
      'Negative slack is normal for SRAM FPGAs; Zynq has no ARM processor cores.',
    ],
    correctAnswer:
      'Negative slack means a setup timing violation (fix by pipelining/shortening the critical path or lowering clock frequency); Zynq PS and PL communicate over on-chip AXI buses.',
    explanation:
      'Slack = Required Arrival Time − Actual Arrival Time. Negative slack means signals arrive too late for the next clock edge (violating setup time), resolved by shortening the critical path (e.g., pipelining) or slowing the clock. SoC FPGAs like Zynq tightly couple ARM PS cores and FPGA PL fabric via high-throughput AXI interconnects.',
    labId: 'lab-11-6',
  },
];

export function getQuestionsByLecture(lectureId: number): PracticeQuestion[] {
  return QUESTION_BANK.filter((q) => q.lectureId === lectureId);
}

export function getQuestionById(id: string): PracticeQuestion | undefined {
  return QUESTION_BANK.find((q) => q.id === id);
}
