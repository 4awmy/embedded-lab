export interface LectureEquation {
  label: string;
  formula: string;
  note?: string;
}

export interface LectureTable {
  headers: string[];
  rows: string[][];
}

export interface LectureCode {
  title: string;
  language: string;
  snippet: string;
  note?: string;
}

export interface LectureSection {
  heading: string;
  body: string[];
  bullets?: string[];
  equations?: LectureEquation[];
  table?: LectureTable;
  code?: LectureCode;
}

export interface LectureExample {
  title: string;
  description: string;
}

export interface LectureContent {
  id: number;
  slug: string;
  week: string;
  title: string;
  subtitle: string;
  sourceFile: string;
  slideCount: number;
  objectives: string[];
  summary: string;
  sections: LectureSection[];
  realWorldExamples: LectureExample[];
  hardwareRefs: string[];
  labIds: string[];
  sources: string[];
}

export const LECTURES: LectureContent[] = [
  // =========================================================================
  // LECTURE 01
  // =========================================================================
  {
    id: 1,
    slug: 'intro-to-embedded-systems',
    week: 'Week 01',
    title: 'Introduction to Embedded Systems',
    subtitle: 'Foundations, History, General-Purpose vs. Embedded Computing & Space/Automotive Case Studies',
    sourceFile: 'Week 01 - lect1.pptx',
    slideCount: 36,
    objectives: [
      'Define an embedded system as a tight integration of dedicated hardware and firmware stored in ROM/Flash.',
      'Contrast General-Purpose Computing Systems (GP) with Embedded Systems (ES) across architecture, OS, power, cost, and real-time constraints.',
      'Explain the ~100:1 global market ratio of embedded processors to desktop/server CPUs.',
      'Trace major historical milestones from the Minuteman-I (1961) and Apollo Guidance Computer to the Intel 4004 (1971) and modern Mars rovers.',
      'Analyze real-world safety-critical embedded deployments in aerospace, automotive braking/traction, and industrial fluid control.',
    ],
    summary:
      'Lecture 01 introduces embedded systems as application-specific computing systems built from dedicated hardware and firmware stored in non-volatile ROM or Flash. It contrasts embedded platforms against general-purpose computers, highlights the 100:1 embedded-to-PC processor volume ratio, and examines landmark deployments including the Apollo Guidance Computer, Minuteman-I, Intel 4004, NASA Mars rovers, BMW 850i ABS/ASC+T, and industrial fluid control.',
    sections: [
      {
        heading: 'What Is an Embedded System?',
        body: [
          'An embedded system is an electronic/electro-mechanical system designed to perform one or a few dedicated functions—often with real-time computing constraints—as part of a larger mechanical or electrical product.',
          'Unlike desktop computers that load arbitrary user programs from secondary storage, an embedded system tightly couples application-specific hardware with firmware permanently stored in non-volatile memory (ROM or Flash).',
        ],
        bullets: [
          'Core elements: Processor/MCU/DSP/FPGA core, non-volatile program memory (ROM/Flash), volatile working memory (RAM), sensors, actuators, and communication interfaces.',
          'Market scale: Embedded processors outnumber general-purpose desktop and server CPUs by roughly 100:1 worldwide across consumer electronics, vehicles, medical devices, and industrial automation.',
          'Reactive and real-time: Most embedded systems continuously sample physical environments and must produce control responses within strict timing bounds.',
        ],
      },
      {
        heading: 'General-Purpose (GP) vs. Embedded Systems (ES)',
        body: [
          'Although both categories execute instructions on digital processors, their engineering trade-offs differ fundamentally in flexibility, resource budgets, reliability, and timing determinism.',
        ],
        table: {
          headers: ['Dimension', 'General-Purpose System (GP)', 'Embedded System (ES)'],
          rows: [
            ['Primary Purpose', 'Runs diverse, user-installed applications', 'Dedicated to one or a few fixed functions'],
            ['Software Storage', 'Loaded dynamically from SSD/HDD into RAM', 'Firmware stored in ROM / Flash memory'],
            ['Operating System', 'GPOS (Windows, Linux, macOS)', 'Bare-metal firmware or RTOS (VxWorks, TI-RTOS, FreeRTOS)'],
            ['Timing Model', 'Average-case throughput & interactive responsiveness', 'Deterministic worst-case execution & real-time deadlines'],
            ['Power & Form Factor', 'Tens to hundreds of watts; desktop/rack enclosures', 'Microwatts to a few watts; compact, battery or vehicle powered'],
            ['Reliability & Uptime', 'User-tolerated reboots and crashes', 'Continuous 24/7 operation; watchdog & fail-safe requirements'],
            ['Unit Cost Sensitivity', 'Moderate to high retail price', 'Extreme cost optimization at high production volume'],
          ],
        },
      },
      {
        heading: 'Historical Milestones in Embedded Computing',
        body: [
          'Modern embedded engineering evolved from aerospace guidance computers and early integrated-circuit microprocessors designed for dedicated real-time control.',
        ],
        bullets: [
          'Minuteman-I ICBM (1961): Featured the Autonetics D-17 guidance computer—widely recognized as the first mass-produced embedded system, driving early integrated-circuit manufacturing.',
          'Apollo Guidance Computer (AGC, MIT Instrumentation Lab): Guided Apollo lunar missions with 4K words of fixed ROM (magnetic rope core memory; later expanded in Block II), 256 words of erasable RAM, a 1.024 MHz clock, and the iconic DSKY (Display and Keyboard) interface.',
          'Intel 4004 (1971): The first commercial single-chip 4-bit microprocessor (2,300 transistors), originally engineered for the Busicom desktop calculator—ushering in the microprocessor-based embedded era.',
        ],
      },
      {
        heading: 'Spacecraft Case Study: NASA Mars Rovers',
        body: [
          'Planetary rovers exemplify extreme embedded constraints: radiation-hardened processors, deterministic RTOS scheduling, strict power envelopes, and autonomous fault recovery millions of kilometers from Earth.',
        ],
        table: {
          headers: ['Rover / Mission', 'Year', 'Processor / Architecture', 'OS / Key Embedded Highlights'],
          rows: [
            ['Sojourner', '1997', 'Intel 80C85 (8-bit, 2 MHz)', 'Custom cyclic executive; 512 KB RAM, 176 KB Flash'],
            ['Mars Pathfinder (Lander)', '1997', 'IBM RAD6000 (32-bit PowerPC)', 'VxWorks RTOS; famous priority-inversion watchdog reset fixed in flight'],
            ['Spirit & Opportunity (MER)', '2004', 'BAE RAD6000 (20 MHz)', 'VxWorks RTOS; 128 MB DRAM, 256 MB Flash; operated years past 90-sol spec'],
            ['Curiosity (MSL)', '2012', 'BAE RAD750 (200 MHz, rad-hard)', 'VxWorks RTOS; dual-redundant rover compute elements (RCE-A / RCE-B)'],
            ['Perseverance (Mars 2020)', '2021', 'BAE RAD750 (200 MHz, rad-hard)', 'VxWorks RTOS; 256 MB DRAM, 2 GB Flash; vision-assisted terrain navigation'],
          ],
        },
      },
    ],
    realWorldExamples: [
      {
        title: 'BMW 850i ABS & ASC+T',
        description:
          'Automotive electronic control units (ECUs) continuously read wheel-speed sensors and modulate hydraulic brake pressure (Anti-lock Braking System) and engine torque/traction (ASC+T) within milliseconds to prevent wheel lockup and skidding.',
      },
      {
        title: 'Apollo Guidance Computer (AGC) & DSKY',
        description:
          'Executed real-time navigation, guidance, and thruster control on 4K words ROM, 256 words RAM, and a 1.024 MHz clock, interfacing with astronauts via Verb/Noun codes on the DSKY panel.',
      },
      {
        title: 'Industrial Fluid Control System',
        description:
          'Closed-loop embedded controller reading flow-rate, level, and pressure sensors to actuate proportional valves and pumps, maintaining safe chemical/water process setpoints continuously.',
      },
    ],
    hardwareRefs: ['Apollo Guidance Computer (AGC)', 'Intel 4004', 'BAE RAD750', 'Automotive ECU (ABS/ASC+T)'],
    labIds: ['es-classifier'],
    sources: [
      'Lectures/Week 01 - lect1.pptx (CCS4207, Dr. Ehab Elsehely, AASTMT)',
      'Lectures/Week 01 - lect 1 question_portal.pdf',
      'Lectures/Week 01 - lect 1 answer of question.pdf',
    ],
  },

  // =========================================================================
  // LECTURE 02
  // =========================================================================
  {
    id: 2,
    slug: 'purposes-classifications-design-goals',
    week: 'Week 02',
    title: 'Purposes, Classifications & Embedded Design Goals',
    subtitle: 'Six Core Purposes, Four Taxonomies, uP vs. MCU, Real-Time Constraints, Tasks/Threads & Languages',
    sourceFile: 'Week 02 - lect2.pptx',
    slideCount: 39,
    objectives: [
      'Identify the 6 core purposes of embedded systems from data acquisition to application-specific UI.',
      'Classify embedded systems across 4 orthogonal axes: generation, complexity, real-time determinism, and triggering mechanism.',
      'Compare Microprocessors (uP) vs. Microcontrollers (MCU) and GPPs vs. ASIPs.',
      'Evaluate key embedded design goals including 24/7/365 reliability, numeric representation, and unit vs. NRE cost.',
      'Distinguish tasks from threads and compare C, Assembly, C++, and Java in terms of determinism and code-size overhead.',
    ],
    summary:
      'Lecture 02 builds a systematic taxonomy of embedded systems. It details their 6 primary purposes and 4 classification axes, contrasts microprocessors with microcontrollers (such as 8051 and AVR) and GPPs with ASIPs, examines reliability and numeric representation design goals, and analyzes concurrency (tasks vs. threads) and programming language trade-offs.',
    sections: [
      {
        heading: 'Six Core Purposes of Embedded Systems',
        body: [
          'Every embedded product—from a blood-glucose meter to an avionics flight computer—maps onto one or more of six fundamental engineering roles:',
        ],
        bullets: [
          '1. Data Collection / Storage / Representation: Acquiring analog or digital measurements (sensors, cameras), storing logs, and formatting output for displays or memory cards.',
          '2. Data Communication: Bridging wired or wireless networks (routers, modems, CAN gateways, Bluetooth/Wi-Fi nodes).',
          '3. Data (Signal) Processing: Filtering, compressing, or transforming signals (hearing aids, speech codecs, radar/audio DSPs).',
          '4. Monitoring: Observing system variables without directly actuating control (ECG monitors, digital multimeters, environmental loggers).',
          '5. Control: Closed-loop regulation of physical actuators based on sensor feedback (HVAC thermostats, cruise control, motor drives).',
          '6. Application-Specific User Interface: Dedicated physical controls such as keypads, touchscreens, LEDs, and buzzers tailored to the product.',
        ],
      },
      {
        heading: 'Four Classifications of Embedded Systems',
        body: [
          'Embedded systems are categorized along four complementary dimensions that dictate processor choice, software architecture, and verification rigor.',
        ],
        table: {
          headers: ['Classification Axis', 'Categories', 'Key Characteristics'],
          rows: [
            [
              '1. Generation',
              '1st, 2nd, 3rd, 4th Gen',
              '1st: 8-bit (8085/Z80); 2nd: 16-bit (8051/80186); 3rd: 32-bit (ARM/DSP/ASIC); 4th: SoC, multi-core & reconfigurable',
            ],
            [
              '2. Complexity & Performance',
              'Small, Medium, Large-Scale',
              'Small: 8/16-bit bare-metal; Medium: 16/32-bit MCU + RTOS; Large: 32/64-bit SoC, high-speed buses & multi-core',
            ],
            [
              '3. Deterministic Behavior',
              'Hard Real-Time vs. Soft Real-Time',
              'Hard RT: missing a deadline is catastrophic (airbag, pacemaker); Soft RT: occasional missed deadlines degrade QoS (audio/video streaming)',
            ],
            [
              '4. Triggering Mechanism',
              'Event-Triggered vs. Time-Triggered',
              'Event-triggered: responds asynchronously to external interrupts; Time-triggered: executes tasks on a strict periodic clock schedule',
            ],
          ],
        },
      },
      {
        heading: 'Microprocessor (uP) vs. Microcontroller (MCU) & GPP vs. ASIP',
        body: [
          'Choosing the right compute engine hinges on whether peripherals and memory should reside on-chip (MCU) or externally (uP), and whether the instruction set is general-purpose (GPP) or domain-tuned (ASIP).',
        ],
        table: {
          headers: ['Feature', 'Microprocessor (uP)', 'Microcontroller (MCU — e.g., 8051, AVR, TM4C123)'],
          rows: [
            ['Integration', 'CPU core only; RAM, ROM, timers & I/O are external chips', 'Single-chip SoC: CPU + Flash + SRAM + Timers + ADC + UART/SPI/I2C'],
            ['System Cost & PCB Area', 'Higher BOM cost and larger multi-chip PCB footprint', 'Low BOM cost, compact footprint, minimal external components'],
            ['Power Consumption', 'Higher power (external bus switching + discrete ICs)', 'Ultra-low power with integrated sleep/standby modes'],
            ['Typical Use Case', 'PCs, servers, high-end gateways requiring expandable RAM', 'Dedicated control: appliances, automotive ECUs, IoT sensors'],
          ],
        },
        bullets: [
          'GPP (General-Purpose Processor): Flexible instruction set designed for broad workloads; fast time-to-market using standard compilers.',
          'ASIP (Application-Specific Instruction-Set Processor): Custom ISA extensions tailored to a target domain (e.g., DSP, cryptography, network packet processing) for superior performance-per-watt.',
        ],
      },
      {
        heading: 'Design Goals, Concurrency (Task vs. Thread) & Language Trade-Offs',
        body: [
          'Embedded engineers balance competing constraints: continuous reliability (24/7/365 uptime without human intervention), numeric representation (fixed-point vs. floating-point hardware cost and precision), unit manufacturing cost vs. NRE, power budget, and strict timing.',
          'Software concurrency is structured using Tasks (independent execution units with isolated context/resources in an RTOS or OS) and Threads (lightweight execution flows sharing an address space for low-overhead context switching).',
        ],
        table: {
          headers: ['Language', 'Hardware Control', 'Code Size & Runtime Overhead', 'Typical Embedded Role'],
          rows: [
            ['Assembly', 'Direct cycle & register control', 'Minimal footprint (baseline); non-portable', 'Startup boot code, context switchers, tight DSP loops'],
            ['C', 'Direct memory-mapped register & bit access', 'Compact, deterministic, near-assembly efficiency', 'Dominant industry standard for MCU firmware & RTOS kernels'],
            ['C++', 'High control + OOP/templates', '~2x code size if RTTI/exceptions/heavy STL used', 'Complex middleware, robotics, modern embedded frameworks'],
            ['Java', 'Abstracted via JVM; no direct register pointers', '~2x+ footprint + non-deterministic GC pauses', 'High-level HMI, smartcards (Java Card), gateway apps'],
          ],
        },
      },
    ],
    realWorldExamples: [
      {
        title: 'Airbag Deployment Controller (Hard Real-Time, Event-Triggered)',
        description:
          'Triggered asynchronously by accelerometer impact events; must inflate within tens of milliseconds—any missed deadline constitutes total system failure.',
      },
      {
        title: 'Digital Audio / Video Streamer (Soft Real-Time)',
        description:
          'Averages 30–60 fps decoding; an occasional dropped frame degrades user experience slightly without causing physical harm or system crash.',
      },
      {
        title: '8051 / AVR Appliance Controller (Small-Scale MCU)',
        description:
          'Single-chip 8-bit MCU integrating Flash, RAM, timers, and GPIO to drive washing-machine relays, water-level sensors, and LED indicators at minimal unit cost.',
      },
    ],
    hardwareRefs: ['Intel 8051 MCU', 'Microchip AVR MCU', 'GPP vs. ASIP Cores'],
    labIds: ['es-classifier'],
    sources: [
      'Lectures/Week 02 - lect2.pptx (CCS4207, Dr. Ehab Elsehely, AASTMT)',
      'Lectures/Week 02 - lect 2 questions.pdf',
      'Lectures/Week 02 - lect 2 answer of questions.pdf',
    ],
  },

  // =========================================================================
  // LECTURE 03
  // =========================================================================
  {
    id: 3,
    slug: 'processors-memory-build-io-pcb',
    week: 'Week 03',
    title: 'Embedded Processors, Memory, Build Process, Sensors & PCB Flow',
    subtitle: 'DSPs, RISC vs. CISC, Harvard vs. Von Neumann, Pipelining, Endianness, Locator, I/O Devices & PCB Design',
    sourceFile: 'Week 03 - lect3.pptx',
    slideCount: 63,
    objectives: [
      'Explain why DSPs achieve 2–3x speedup on SOP, FFT, and single-cycle MAC workloads.',
      'Compare RISC vs. CISC, Harvard vs. Von Neumann, Pipelining, and Big- vs. Little-Endian byte ordering.',
      'Differentiate ASIC, PLD, and COTS implementation technologies alongside ROM, SRAM, DRAM, and Flash memory.',
      'Trace the embedded build pipeline—including the Locator stage and re-entrant libraries—and estimate real-world firmware footprints.',
      'Select and interface common embedded sensors (Hall, IR, PIR, ultrasonic), actuators (LED, 7-segment CA/CC, optocoupler, stepper, relay, piezo, push button), and follow the PCB design workflow.',
    ],
    summary:
      'Lecture 03 provides a comprehensive hardware-to-board survey of embedded systems. It covers DSP architectures, RISC/CISC, Harvard/Von Neumann, pipelining, endianness, ASIC/PLD/COTS trade-offs, memory families, the cross-compilation and Locator build flow, sensor/actuator interfacing, and end-to-end PCB fabrication.',
    sections: [
      {
        heading: 'DSPs, RISC vs. CISC & Memory Architectures',
        body: [
          'Digital Signal Processors (DSPs) are specialized processors engineered for real-time mathematical operations such as Sum-of-Products (SOP), Fast Fourier Transforms (FFT), and FIR/IIR filtering. Hardware Multiply-Accumulate (MAC) units, zero-overhead loops, and parallel memory fetches make DSPs 2–3x faster than general-purpose processors on signal-processing kernels.',
          'Architectural choices directly govern throughput, bus contention, and instruction decode complexity:',
        ],
        table: {
          headers: ['Architecture Pair', 'Option A', 'Option B'],
          rows: [
            [
              'ISA Philosophy',
              'RISC: Fixed-length instructions, load/store, large register file, easy pipelining (ARM, AVR, RISC-V)',
              'CISC: Variable-length complex instructions, memory-to-memory ops, dense code (x86, 68k)',
            ],
            [
              'Bus Organization',
              'Harvard: Separate instruction & data memories/buses; simultaneous fetch + data access (DSPs, Cortex-M Flash/SRAM)',
              'Von Neumann: Single shared bus & memory for code and data; simpler hardware but suffers bus bottleneck',
            ],
            [
              'Byte Ordering',
              'Big-Endian: MSB stored at lowest memory address (network byte order, PowerPC)',
              'Little-Endian: LSB stored at lowest memory address (x86, ARM Cortex-M default)',
            ],
          ],
        },
        bullets: [
          'Pipelining: Overlaps Fetch, Decode, and Execute stages across consecutive instructions to approach 1 instruction/cycle throughput (subject to data/control hazards).',
          'IC Technologies: COTS (off-the-shelf MCUs, lowest NRE), PLDs (CPLDs/FPGAs, reconfigurable logic), and ASICs (custom silicon, highest NRE but optimal unit cost/power at massive volume).',
        ],
      },
      {
        heading: 'Memory Hierarchy & Embedded Build Process (Locator)',
        body: [
          'Embedded systems partition memory between non-volatile storage (Mask ROM, PROM, EPROM, EEPROM, Flash) for firmware/constants and volatile memory (SRAM for fast on-chip stack/heap; DRAM for high-density external RAM).',
          'Unlike desktop linkers that emit relocatable executables for an OS loader, an embedded toolchain runs a Cross-Compiler, Assembler, Linker, and a Locator—which assigns exact physical ROM/Flash and RAM addresses using a linker script before generating a raw binary or Intel HEX image.',
        ],
        bullets: [
          'Re-entrant Libraries: Embedded standard libraries must avoid hidden static/global state so functions can be safely interrupted or called concurrently by multiple tasks/ISRs.',
          'Typical Real-World Footprints: Classic consumer products illustrate tight memory budgets—for example, a FAX machine (~512 KB ROM / ~64 KB RAM) and a CD player (~32–64 KB ROM / a few KB RAM).',
        ],
      },
      {
        heading: 'Sensors, Actuators & Interfacing Devices',
        body: [
          'Embedded controllers bridge the digital domain and physical world through input transducers (sensors) and output drivers (actuators/indicators).',
        ],
        table: {
          headers: ['Category', 'Component', 'Operating Principle & Interfacing Notes'],
          rows: [
            ['Sensor', 'Hall-Effect Sensor', 'Detects magnetic flux density; used for brushless motor commutation & RPM sensing'],
            ['Sensor', 'IR & PIR Sensors', 'IR detects reflected/modulated infrared light; PIR detects passive body-heat motion'],
            ['Sensor', 'Ultrasonic Sensor', 'Measures acoustic time-of-flight (d = v * t / 2) for contactless distance sensing'],
            ['Output', 'LED & 7-Segment (CA / CC)', 'Requires current-limiting resistor; Common Anode (active-low) vs. Common Cathode (active-high)'],
            ['Isolation', 'Optocoupler', 'Transfers signals via internal LED + phototransistor for galvanic high-voltage isolation'],
            ['Actuator', 'Stepper Motor & Relay', 'Stepper rotates in discrete angular steps; Relay switches high-power loads (needs flyback diode)'],
            ['I/O', 'Piezo Buzzer & Push Button', 'Piezo generates audio tones via PWM/DC; Push buttons require pull-up/down resistors & debouncing'],
          ],
        },
      },
      {
        heading: 'Printed Circuit Board (PCB) Design Workflow',
        body: [
          'Translating an embedded schematic into reliable physical hardware follows a disciplined multi-stage PCB workflow:',
        ],
        bullets: [
          '1. Schematic Capture: Draw electrical connectivity, power rails, decoupling capacitors, and net labels.',
          '2. Footprint & Package Mapping: Bind every schematic symbol to its exact physical SMD/THT land pattern.',
          '3. Component Placement: Position connectors, MCU, crystals, and power stages to minimize trace lengths and EMI.',
          '4. Trace Routing & Ground Planes: Route signal/power tracks with controlled widths, clearances, and solid ground return paths.',
          '5. DRC & Gerber Export: Run Design Rule Checks (clearance, silkscreen, drill sizes) and export Gerber/Excellon files for fabrication and soldering.',
        ],
      },
    ],
    realWorldExamples: [
      {
        title: 'Digital FAX Machine & CD Player Firmware Footprints',
        description:
          'Demonstrate how dedicated consumer devices pack motor control, codecs, and UI logic into kilobytes of ROM and RAM using C/Assembly and Locator memory maps.',
      },
      {
        title: 'Opto-Isolated Relay Driver Stage',
        description:
          'Protects a 3.3 V microcontroller GPIO pin from 220 V AC mains noise and inductive kickback using an optocoupler, transistor driver, and flyback diode.',
      },
    ],
    hardwareRefs: ['DSP MAC Core', '7-Segment (CA/CC)', 'Optocoupler', 'Stepper Motor & Relay', 'Hall/PIR/Ultrasonic Sensors'],
    labIds: ['endian-memory', 'pipeline-sim'],
    sources: [
      'Lectures/Week 03 - lect3.pptx (CCS4207, Dr. Ehab Elsehely, AASTMT)',
      'Lectures/Week 03 - lect 3 questions.pdf',
      'Lectures/Week 03 - lect 3 Q answer.pdf',
    ],
  },

  // =========================================================================
  // LECTURE 04
  // =========================================================================
  {
    id: 4,
    slug: 'digital-logic-and-kmap-optimization',
    week: 'Week 04',
    title: 'Digital Circuit Design & Logic Optimization',
    subtitle: 'Logic Gates, Truth Tables, Boolean Algebra, De Morgan Laws, Canonical Forms, K-Maps & Gate Minimization',
    sourceFile: 'Week 04 - lect4.pptx',
    slideCount: 38,
    objectives: [
      'Analyze and construct truth tables for basic (AND, OR, NOT) and universal/derived gates (NAND, NOR, XOR, XNOR).',
      'Simplify Boolean expressions using algebraic identities and De Morgan’s laws.',
      'Convert between truth tables and canonical Sum-of-Products (SOP) and Product-of-Sums (POS) forms.',
      'Apply 2-, 3-, and 4-variable Karnaugh maps with Gray code ordering and wrap-around grouping to derive minimal expressions.',
      'Optimize combinational circuits to reduce total gate count, literal count, and critical-path logic depth.',
    ],
    summary:
      'Lecture 04 establishes the digital logic foundations underlying processor datapaths, address decoders, and FPGA LUTs. It covers basic and universal logic gates, Boolean algebra and De Morgan’s theorems, canonical SOP/POS representations, 2/3/4-variable Karnaugh map minimization with Gray code adjacency, and structural circuit optimization for minimal gate count and propagation delay.',
    sections: [
      {
        heading: 'Basic & Universal Logic Gates',
        body: [
          'All combinational digital circuits—from address decoders to arithmetic logic units—are constructed from elementary Boolean gates. NAND and NOR are functionally complete (universal) because any Boolean function can be realized using only NAND gates or only NOR gates.',
        ],
        table: {
          headers: ['Gate', 'Boolean Expression', 'Output = 1 Condition (2-Input A, B)', 'Key Property'],
          rows: [
            ['NOT', 'Y = A\'', 'A = 0', 'Logical inversion (unary)'],
            ['AND', 'Y = A · B', 'A = 1 and B = 1', 'Product term / masking'],
            ['OR', 'Y = A + B', 'A = 1 or B = 1 (or both)', 'Sum term / bit setting'],
            ['NAND', 'Y = (A · B)\'', 'Not both 1 (00, 01, 10)', 'Universal gate; efficient in CMOS'],
            ['NOR', 'Y = (A + B)\'', 'Both 0 (00)', 'Universal gate'],
            ['XOR', 'Y = A ⊕ B = A\'B + AB\'', 'A ≠ B (01, 10)', 'Parity, half-adder sum, bit toggle'],
            ['XNOR', 'Y = (A ⊕ B)\' = AB + A\'B\'', 'A = B (00, 11)', 'Bitwise equality comparator'],
          ],
        },
      },
      {
        heading: 'Boolean Algebra, De Morgan’s Laws & Canonical Forms',
        body: [
          'Boolean theorems allow algebraic reduction of logic expressions before hardware synthesis. Every truth table can be expressed uniquely in canonical Sum-of-Products (SOP, summing minterms where F = 1) or Product-of-Sums (POS, multiplying maxterms where F = 0).',
        ],
        equations: [
          {
            label: 'De Morgan’s First Law',
            formula: '(A · B)\' = A\' + B\'',
            note: 'A NAND gate is equivalent to an OR gate with inverted inputs (bubbled-OR).',
          },
          {
            label: 'De Morgan’s Second Law',
            formula: '(A + B)\' = A\' · B\'',
            note: 'A NOR gate is equivalent to an AND gate with inverted inputs (bubbled-AND).',
          },
          {
            label: 'Absorption & Consensus',
            formula: 'A + A·B = A   |   A + A\'·B = A + B',
            note: 'Eliminates redundant literals directly in algebraic simplification.',
          },
          {
            label: 'Canonical SOP & POS',
            formula: 'F(A,B,C) = Σm(1, 3, 5, 7) = ΠM(0, 2, 4, 6)',
            note: 'Minterms (1-rows) and Maxterms (0-rows) are exact complements.',
          },
        ],
      },
      {
        heading: 'Karnaugh Maps (2, 3 & 4 Variables)',
        body: [
          'Karnaugh maps (K-maps) provide a visual, error-resistant method for minimizing Boolean functions of 2 to 4 variables by arranging cells in Gray code order (00, 01, 11, 10) so that physically adjacent cells—including wrap-around edges and all four corners—differ by exactly one variable.',
        ],
        bullets: [
          'Group sizes must be powers of 2: 1, 2, 4, 8, or 16 cells (larger groups eliminate more literals: a group of 2^k cells removes k variables).',
          'Wrap-around adjacency: Leftmost and rightmost columns are adjacent; top and bottom rows are adjacent; the 4 corners of a 4-variable K-map form a valid group of 4.',
          'Prime Implicants & Essential Prime Implicants: Always select essential prime implicants first (groups covering a 1 that no other prime implicant covers), then cover remaining 1s with minimum overlap.',
          'Don’t-Care Conditions (X): Unused input combinations may be treated as 1 or 0—whichever yields larger groups and simpler hardware.',
        ],
      },
      {
        heading: 'Combinational Circuit Design & Structural Optimization',
        body: [
          'After deriving a minimal Boolean equation, hardware engineers optimize the physical gate network for area (gate & literal count), fan-in limits, and speed (logic depth / worst-case propagation delay along the critical path).',
        ],
        bullets: [
          'Two-level SOP/POS realization minimizes logic depth (2 gate levels) for high speed.',
          'Multi-level factoring (e.g., sharing common sub-expressions) reduces total gate count and silicon area at the cost of slightly greater depth.',
          'NAND-only / NOR-only conversion using De Morgan’s laws maps directly onto standard CMOS cell libraries.',
        ],
      },
    ],
    realWorldExamples: [
      {
        title: 'Memory Address Decoder Logic',
        description:
          'Uses minimized SOP/NAND gate networks to decode high-order address lines into active-low chip-select signals for Flash, SRAM, and peripheral registers.',
      },
      {
        title: 'BCD-to-7-Segment Display Decoder',
        description:
          'A classic 4-variable K-map design problem where unused BCD codes (10–15) act as don’t-cares (X) to dramatically reduce gate count for each LED segment.',
      },
    ],
    hardwareRefs: ['Combinational Logic Gates', '4-Variable K-Map Decoder', 'NAND/NOR CMOS Cells'],
    labIds: ['logic-kmap'],
    sources: [
      'Lectures/Week 04 - lect4.pptx (CCS4207, Dr. Ehab Elsehely, AASTMT)',
      'Lectures/Week 04 - lect 4 questions.pdf',
    ],
  },

  // =========================================================================
  // LECTURE 05
  // =========================================================================
  {
    id: 5,
    slug: 'arm-cortex-m4-and-tm4c123',
    week: 'Week 06',
    title: 'ARM Architecture & TM4C123GH6PM Microcontroller',
    subtitle: 'ARM History, Cortex-A/R/M Families, Cortex-M4 Peripherals, TM4C123 Specs, Memory Map, GPIO Clock Gating & CCS Setup',
    sourceFile: 'Week 06 - lect 5.pdf',
    slideCount: 33,
    objectives: [
      'Trace ARM’s evolution from Acorn Computers (1978) and ARM Ltd. (1990) to the IP licensing model and ARM7TDMI Thumb architecture.',
      'Differentiate ARM Cortex-A, Cortex-R, and Cortex-M processor profiles and identify Cortex-M4 core peripherals (NVIC, SysTick, MPU, ICD).',
      'Recall key specifications of the TI TM4C123GH6PM microcontroller (80 MHz, 256 KB Flash, 32 KB SRAM, 2 KB EEPROM, 43 GPIOs, peripherals).',
      'Map TM4C123 GPIO Port A–F APB base addresses and explain clock gating via RCGCGPIO.',
      'Write direct register-access C macros (such as GPIO_PORTF_DIR_R) and configure alternate functions via AFSEL and PCTL in CCS/TivaWare.',
    ],
    summary:
      'Lecture 05 transitions from general embedded concepts to our target course platform: the ARM Cortex-M4F-based TI TM4C123GH6PM (Tiva C LaunchPad). It covers ARM history and licensing, Cortex-A/R/M families, Cortex-M4 core peripherals, TM4C123 specifications, the 4 GB memory map, GPIO APB base addresses, clock gating, register-access macros, and Code Composer Studio (CCS) setup.',
    sections: [
      {
        heading: 'ARM History, Licensing Model & Cortex Families',
        body: [
          'ARM originated at Acorn Computers (founded 1978 in Cambridge, UK), which developed the Acorn RISC Machine in 1985. In 1990, Advanced RISC Machines (ARM Ltd.) was spun out as a joint venture between Acorn, Apple, and VLSI Technology.',
          'Rather than fabricating silicon itself, ARM licenses processor IP cores to semiconductor partners (TI, ST, NXP, Apple, Qualcomm). The landmark ARM7TDMI introduced the 16-bit Thumb instruction set, delivering 32-bit performance with 16-bit code density—cementing ARM’s dominance in embedded devices.',
        ],
        table: {
          headers: ['Cortex Family', 'Target Domain', 'Key Architectural Features'],
          rows: [
            ['Cortex-A (Application)', 'Smartphones, tablets, Linux/Android SoCs', 'MMU for virtual memory, deep superscalar pipelines, high clock speeds'],
            ['Cortex-R (Real-Time)', 'Automotive powertrains, storage, 5G modems', 'Deterministic low-latency response, ECC memory, lockstep safety redundancy'],
            ['Cortex-M (Microcontroller)', 'Embedded MCUs, IoT, motor/sensor control', 'Thumb-2 ISA, low power, deterministic NVIC interrupts, no MMU (optional MPU)'],
          ],
        },
        bullets: [
          'Cortex-M4 Core Peripherals: NVIC (Nested Vectored Interrupt Controller), SysTick (24-bit system timer), MPU (Memory Protection Unit), and ICD / SWD Debug interface, plus optional single-precision FPU (Cortex-M4F).',
        ],
      },
      {
        heading: 'TI TM4C123GH6PM Specifications & Memory Regions',
        body: [
          'The Tiva C LaunchPad (EK-TM4C123GXL) is powered by the TM4C123GH6PM 32-bit ARM Cortex-M4F microcontroller operating up to 80 MHz.',
        ],
        table: {
          headers: ['Resource', 'TM4C123GH6PM Specification'],
          rows: [
            ['CPU Core & Clock', '32-bit ARM Cortex-M4F (with FPU & DSP extensions), up to 80 MHz'],
            ['On-Chip Memory', '256 KB Flash, 32 KB SRAM, 2 KB EEPROM'],
            ['GPIO Pins', '43 programmable GPIOs organized across Ports A–F'],
            ['Serial Interfaces', '8 × UART, 4 × I2C, 4 × SSI (SPI), 2 × CAN, USB 2.0 OTG'],
            ['Analog & Timers', '2 × 12-bit ADC (12 channels, 1 MSPS), 6 × 32-bit + 6 × 64-bit Timers, 16 PWM outputs'],
          ],
        },
        bullets: [
          '4 GB Unified Address Space Regions: Code/Flash (`0x0000_0000`–`0x1FFF_FFFF`), SRAM (`0x2000_0000`–`0x3FFF_FFFF`), On-Chip Peripherals (`0x4000_0000`–`0x5FFF_FFFF`), External RAM/Device (`0x6000_0000`–`0xDFFF_FFFF`), Private Peripheral Bus (`0xE000_0000`–`0xFFFF_FFFF`).',
        ],
      },
      {
        heading: 'GPIO Port A–F APB Base Addresses, Clock Gating & Alternate Functions',
        body: [
          'To conserve power, every peripheral on the TM4C123 boots with its clock disabled (clock gating). Firmware MUST enable the port clock in SYSCTL_RCGCGPIO_R (`0x400FE608`) and wait for stabilization (or check PRGPIO) before reading or writing any GPIO register—otherwise the CPU triggers a BusFault/HardFault.',
          'Each pin can operate either as standard digital GPIO (`AFSEL = 0`) or as a multiplexed peripheral signal (UART, SSI, I2C, PWM, Timer) by setting its bit in `GPIO_PORTx_AFSEL_R` and writing the 4-bit mux encoding into `GPIO_PORTx_PCTL_R`.',
        ],
        table: {
          headers: ['GPIO Port', 'APB Base Address', 'RCGCGPIO Bit', 'Typical LaunchPad Usage'],
          rows: [
            ['Port A', '0x40004000', 'Bit 0 (0x01)', 'UART0 (PA0/PA1 virtual COM), SSI0'],
            ['Port B', '0x40005000', 'Bit 1 (0x02)', 'I2C0, Timer/PWM, general I/O'],
            ['Port C', '0x40006000', 'Bit 2 (0x04)', 'JTAG/SWD debug pins (PC0–PC3 — do not overwrite!)'],
            ['Port D', '0x40007000', 'Bit 3 (0x08)', 'PD7 NMI-locked; USB/SSI/ADC'],
            ['Port E', '0x40024000', 'Bit 4 (0x10)', 'ADC AIN0 (PE3), UART5 (PE4/PE5)'],
            ['Port F', '0x40025000', 'Bit 5 (0x20)', 'On-board RGB LED (PF1–PF3) & SW1/SW2 (PF4/PF0)'],
          ],
        },
        code: {
          title: 'Direct Memory-Mapped Register Access Macro (Port F)',
          language: 'c',
          snippet: `#include <stdint.h>

#define SYSCTL_RCGCGPIO_R  (*((volatile uint32_t *)0x400FE608))
#define GPIO_PORTF_DIR_R   (*((volatile uint32_t *)0x40025400))
#define GPIO_PORTF_DEN_R   (*((volatile uint32_t *)0x4002551C))
#define GPIO_PORTF_DATA_R  (*((volatile uint32_t *)0x400253FC))

void PortF_RedLED_Init(void) {
    SYSCTL_RCGCGPIO_R |= 0x20;          // 1. Enable clock for Port F (bit 5)
    while ((SYSCTL_RCGCGPIO_R & 0x20) == 0) {} // Wait for clock ready
    GPIO_PORTF_DIR_R  |= 0x02;          // 2. Set PF1 (Red LED) as output
    GPIO_PORTF_DEN_R  |= 0x02;          // 3. Enable digital function on PF1
    GPIO_PORTF_DATA_R |= 0x02;          // 4. Turn Red LED ON
}`,
          note: 'volatile prevents the compiler from caching or optimizing away hardware register reads/writes.',
        },
      },
      {
        heading: 'Code Composer Studio (CCS) & TivaWare Setup',
        body: [
          'Lab development uses Texas Instruments Code Composer Studio (CCS) alongside the TivaWare peripheral driver library and Stellaris In-Circuit Debug Interface (ICDI) over USB.',
        ],
        bullets: [
          'Create a CCS Project targeting TM4C123GH6PM with Stellaris ICDI debugger selected.',
          'Include device register header (`tm4c123gh6pm.h`) for bare-metal register programming or link `driverlib.lib` for TivaWare API calls.',
          'Build produces an ELF executable (`.out`), flashed directly into on-chip Flash at `0x0000_0000` for single-step debugging and live register inspection.',
        ],
      },
    ],
    realWorldExamples: [
      {
        title: 'EK-TM4C123GXL LaunchPad Evaluation Board',
        description:
          'Course lab board featuring the TM4C123GH6PM MCU, integrated ICDI USB debugger, RGB LED on PF1–PF3, and two user pushbuttons on PF4 (SW1) and PF0 (SW2).',
      },
      {
        title: 'Clock-Gating Power Optimization in Battery Nodes',
        description:
          'Keeping unused UART, ADC, and GPIO port clocks gated off via RCGC registers cuts dynamic switching power significantly in portable medical and IoT instruments.',
      },
    ],
    hardwareRefs: ['TM4C123GH6PM', 'ARM Cortex-M4F', 'GPIO Port A–F', 'SYSCTL_RCGCGPIO_R', 'CCS & TivaWare'],
    labIds: ['gpio-bitlab', 'tm4c-explorer'],
    sources: [
      'Lectures/Week 06 - lect 5.pdf (CCS4207, Dr. Ehab Elsehely, AASTMT)',
      'Lectures/Week 06 - lect 5 questions.pdf',
    ],
  },

  // =========================================================================
  // LECTURE 06
  // =========================================================================
  {
    id: 6,
    slug: 'memory-bus-registers-gpio-bitops',
    week: 'Week 08',
    title: 'Memory Systems, ARM Bus Matrix, Core Registers & GPIO Bit Manipulation',
    subtitle: 'SRAM/DRAM/EEPROM/Flash, Address Capacity, IBUS/DBUS/SBUS, R0–R15/xPSR Trace, APB vs. AHB & C Bitwise Ops',
    sourceFile: 'Week 08 - lect6.pdf',
    slideCount: 30,
    objectives: [
      'Compare volatile (SRAM vs. DRAM) and non-volatile (ROM, EPROM, EEPROM vs. Flash) memories across speed, density, and endurance.',
      'Calculate addressable memory capacity from address bus width n and word width W (Capacity = 2^n × W).',
      'Explain the ARM Cortex-M4 Harvard Bus Matrix (IBUS, DBUS, SBUS) and core register set (R0–R12, SP/MSP/PSP, LR, PC, xPSR).',
      'Trace PC, LR, and SP changes across a C function call from main() to some_function() and back.',
      'Use APB vs. AHB GPIO base addresses, key register offsets (0x000–0x52C), and safe C bit-manipulation idioms (|=, &= ~, ^=).',
    ],
    summary:
      'Lecture 06 dives beneath C code into the Cortex-M4 memory subsystem and programmer’s model. It compares SRAM, DRAM, EEPROM, and Flash, derives address-bus capacity, explains the IBUS/DBUS/SBUS matrix, traces core registers (R0–R15, xPSR) across function calls, maps APB vs. AHB GPIO register offsets, and formalizes bit-manipulation patterns.',
    sections: [
      {
        heading: 'Volatile & Non-Volatile Memory Technologies',
        body: [
          'Embedded microcontrollers combine fast volatile SRAM for stack/variables with non-volatile Flash (and often EEPROM) for firmware and calibration parameters. Understanding erase granularity, write latency, and endurance prevents premature memory wear-out.',
        ],
        table: {
          headers: ['Memory Type', 'Volatility', 'Access / Erase Granularity', 'Typical Latency & Endurance'],
          rows: [
            ['SRAM (6T cell)', 'Volatile', 'Byte/Word random R/W', 'Nanosecond access; no refresh; unlimited cycles; lower density'],
            ['DRAM (1T1C cell)', 'Volatile', 'Row/Column; requires periodic refresh', 'Slower than SRAM; high density & lower cost per bit'],
            ['EEPROM', 'Non-Volatile', 'Byte-level erase & write', '~1 µs read / byte-programmable; ~10^6 erase/write cycles'],
            ['Flash Memory', 'Non-Volatile', 'Page/Sector/Block erase', '~10 µs / block-erased; ~10^4 erase/write cycles; high density'],
          ],
        },
        equations: [
          {
            label: 'Addressable Memory Capacity',
            formula: 'Capacity = 2^n × W',
            note: 'n = number of address lines, W = data word width. Example: 32-bit byte-addressed bus -> 2^32 × 1 B = 4 GB.',
          },
        ],
      },
      {
        heading: 'ARM Bus Matrix & Cortex-M4F Core Registers',
        body: [
          'The Cortex-M4 implements a modified Harvard architecture via an internal Bus Matrix that lets instruction fetches and data transfers proceed in parallel:',
        ],
        bullets: [
          'IBUS (I-Code Bus): Fetches instructions and vector table entries from the Code region (`0x0000_0000`–`0x1FFF_FFFF`).',
          'DBUS (D-Code Bus): Reads literal pools and constant data from the Code/Flash region.',
          'SBUS (System Bus): Accesses SRAM (`0x2000_0000+`) and on-chip peripherals (`0x4000_0000+`).',
        ],
        table: {
          headers: ['Register', 'Alias', 'Role in Cortex-M4F Execution'],
          rows: [
            ['R0 – R3', 'Argument / Scratch', 'Pass function arguments 1–4 and return values (R0); caller-saved'],
            ['R4 – R11', 'Variable Registers', 'Hold local variables across calls; callee-saved on stack'],
            ['R12', 'IP', 'Intra-procedure-call scratch register'],
            ['R13', 'SP (MSP / PSP)', 'Stack Pointer: Main Stack Pointer (handlers/reset) & Process Stack Pointer (OS threads)'],
            ['R14', 'LR', 'Link Register: stores return address when BL executes (or EXC_RETURN in ISRs)'],
            ['R15', 'PC', 'Program Counter: holds address of current/next instruction'],
            ['xPSR', 'APSR / IPSR / EPSR', 'Combined Program Status Register: ALU flags (N, Z, C, V), active exception #, Thumb bit'],
          ],
        },
        code: {
          title: 'Function Call Register Trace: main() -> some_function()',
          language: 'c',
          snippet: `void some_function(uint32_t x) {
    // Entry: R0 = x, LR = return address in main(), SP decremented if pushing R4/LR
    volatile uint32_t y = x + 1;
    (void)y;
    // Exit: BX LR loads PC <- LR, resuming main() at the next instruction
}

int main(void) {
    some_function(42);   // Compiles to: MOV R0, #42 ; BL some_function
    while (1) {}
}`,
          note: 'Branch-with-Link (BL) atomically saves the next instruction address into LR and loads the target address into PC.',
        },
      },
      {
        heading: 'GPIO APB vs. AHB Base Addresses & Register Offsets',
        body: [
          'TM4C123 GPIO ports are accessible over either the legacy APB (Advanced Peripheral Bus, default) or the faster single-cycle AHB (Advanced High-Performance Bus, enabled via `SYSCTL_GPIOHBCTL_R`). Register offsets from the port base address are identical on both buses.',
        ],
        table: {
          headers: ['Port', 'APB Base', 'AHB Base', 'Key Offsets (Same for APB & AHB)'],
          rows: [
            ['Port A', '0x40004000', '0x40058000', '0x000–0x3FC: GPIODATA (bit-masked; 0x3FC = all 8 bits)'],
            ['Port B', '0x40005000', '0x40059000', '0x400: GPIODIR (0 = Input, 1 = Output)'],
            ['Port C', '0x40006000', '0x4005A000', '0x404–0x41C: Interrupt regs (IS, IBE, IEV, IM, RIS, MIS, ICR)'],
            ['Port D', '0x40007000', '0x4005B000', '0x420: GPIOAFSEL (Alternate Function Select)'],
            ['Port E', '0x40024000', '0x4005C000', '0x510 / 0x514 / 0x51C: GPIOPUR, GPIOPDR, GPIODEN'],
            ['Port F', '0x40025000', '0x4005D000', '0x520 / 0x524 / 0x528 / 0x52C: LOCK, CR, AMSEL, PCTL'],
          ],
        },
      },
      {
        heading: 'Safe Bit Manipulation in Embedded C',
        body: [
          'Because multiple pins or configuration flags share a single 32-bit hardware register, firmware must modify target bits without disturbing neighboring bits using read-modify-write bitwise idioms:',
        ],
        code: {
          title: 'Bitwise Set, Clear, Toggle & Test Idioms',
          language: 'c',
          snippet: `// Set bit 1 (PF1 Red LED ON) without changing other Port F pins
GPIO_PORTF_DATA_R |=  (1U << 1);

// Clear bit 1 (PF1 Red LED OFF)
GPIO_PORTF_DATA_R &= ~(1U << 1);

// Toggle bit 2 (PF2 Blue LED)
GPIO_PORTF_DATA_R ^=  (1U << 2);

// Test bit 4 (PF4 SW1, active-low)
if ((GPIO_PORTF_DATA_R & (1U << 4)) == 0U) {
    // Switch SW1 is pressed
}`,
          note: 'Always use unsigned literals (1U) when shifting to avoid undefined behavior on bit 31.',
        },
      },
    ],
    realWorldExamples: [
      {
        title: 'Calibration Storage in On-Chip EEPROM vs. Flash',
        description:
          'Sensor offset tables that update frequently are stored in the TM4C123 2 KB EEPROM (10^6 cycles, byte-writable) rather than program Flash (10^4 cycles, 1 KB sector erase).',
      },
      {
        title: 'Bit-Masked Atomic GPIO Writes (0x000–0x3FC)',
        description:
          'Writing to Port F Base + (mask << 2) lets the TM4C123 update only selected pins in a single bus write, eliminating read-modify-write race conditions with interrupts.',
      },
    ],
    hardwareRefs: ['ARM Bus Matrix (IBUS/DBUS/SBUS)', 'Cortex-M4F Core Registers', 'TM4C123 APB/AHB GPIO', 'EEPROM vs. Flash'],
    labIds: ['gpio-bitlab', 'memory-bus-lab'],
    sources: [
      'Lectures/Week 08 - lect6.pdf (CCS4207, Dr. Ehab Elsehely, AASTMT)',
      'Lectures/Week 08 - Lecture6_Assignment.pdf',
    ],
  },

  // =========================================================================
  // LECTURE 07
  // =========================================================================
  {
    id: 7,
    slug: 'clock-systems-and-adc',
    week: 'Week 09',
    title: 'Clock Systems, Frequency Planning & Analog-to-Digital Conversion (ADC)',
    subtitle: 'XT1/DCO/FLL/PLL, Clock Trees, Backwards Planning, Quantization, Nyquist, Vref Clipping & TM4C123 ADC0/ADC1',
    sourceFile: 'Week 09 - Lecture_07_Enhanced.pptx',
    slideCount: 34,
    objectives: [
      'Compare external crystal oscillators (XT1/CLKIN) with internal clock sources (DCO, FLL, PLL, LFOSC) across accuracy, startup time, and power.',
      'Design clock trees (Main, Sub-main, Auxiliary) using backwards frequency planning to satisfy peripheral clock limits.',
      'Trace the 3-stage ADC pipeline (Sample -> Quantize -> Encode) and compute resolution Vref / 2^N.',
      'Contrast the instructor code formula (Vin/Vref)*(2^N - 1) with the ideal floor quantizer floor((Vin/Vref)*2^N) and apply Nyquist’s theorem (fs > 2 fmax).',
      'Configure TM4C123 ADC0/ADC1 channels (AIN0–AIN11, specifically PE3 = AIN0 Pin 6) and prevent Vref clipping.',
    ],
    summary:
      'Lecture 07 covers two foundational microcontroller subsystems: clock generation/distribution and analog-to-digital conversion. It contrasts external crystals with internal DCO/FLL/PLL sources, walks through backwards frequency planning, formalizes ADC sampling, quantization, Nyquist criteria, and Vref selection, and maps these concepts onto TM4C123 ADC0/ADC1 hardware.',
    sections: [
      {
        heading: 'Clock Sources & Multi-Domain Clock Trees',
        body: [
          'Every synchronous digital circuit depends on stable clock pulses. Microcontrollers combine multiple oscillators into a flexible clock tree so high-speed peripherals and ultra-low-power timers can run simultaneously at optimal frequencies.',
        ],
        table: {
          headers: ['Clock Source', 'Type', 'Key Characteristics & Typical Role'],
          rows: [
            ['External Crystal (XT1 / MOSC / CLKIN)', 'External', 'High accuracy (±10–50 ppm); required for UART, USB, CAN, and precision timing'],
            ['Internal DCO / PIOSC', 'Internal RC', 'Fast startup (~µs), zero external BOM, moderate accuracy (~1–3%)'],
            ['FLL / PLL', 'Frequency Multiplier', 'Locks to a reference clock to synthesize high speeds (e.g., TM4C123 400 MHz PLL -> 80 MHz SYSCLK)'],
            ['LFOSC / LFIOSC', 'Low-Frequency Internal', 'Ultra-low power (~30–33 kHz) for deep-sleep wakeups and watchdog/RTC'],
          ],
        },
        bullets: [
          'Clock Tree Domains: Main Clock (MCLK / SYSCLK) drives the CPU core; Sub-Main Clock (SMCLK) feeds high-speed peripherals (SPI, UART, ADC); Auxiliary Clock (ACLK) feeds low-power RTC/timers during sleep.',
          'Backwards Frequency Planning: Start from the strictest peripheral or CPU maximum frequency limit and work backwards to choose the divider and source. Example: Given a 20 MHz oscillator and a 24 MHz ceiling (or a 10 MHz peripheral target), dividing by 2 yields 20 MHz / 2 = 10 MHz ≤ 24 MHz.',
        ],
      },
      {
        heading: 'ADC Pipeline: Sample -> Quantize -> Encode',
        body: [
          'An Analog-to-Digital Converter (ADC) translates a continuous-time, continuous-amplitude voltage Vin into a discrete N-bit binary code through three stages: (1) Sample & Hold freezes Vin on a sampling capacitor; (2) Quantization maps the held voltage to one of 2^N discrete levels; (3) Encoding outputs the N-bit binary word.',
        ],
        equations: [
          {
            label: 'ADC Resolution (1 LSB Step Size)',
            formula: 'Δ = V_ref / 2^N',
            note: 'For TM4C123 12-bit ADC with V_ref = 3.3 V: Δ = 3.3 / 4096 ≈ 0.8057 mV per step.',
          },
          {
            label: 'Instructor Linear Code Formula',
            formula: 'Code = round( (V_in / V_ref) × (2^N - 1) )',
            note: 'Maps 0 V -> 0 and V_in = V_ref -> 4095 (2^N - 1) smoothly across full scale.',
          },
          {
            label: 'Ideal Floor Quantizer',
            formula: 'Code = min( floor( (V_in / V_ref) × 2^N ), 2^N - 1 )',
            note: 'Models uniform step bins [k·Δ, (k+1)·Δ); saturates at 2^N - 1 when V_in ≥ V_ref.',
          },
          {
            label: 'Nyquist-Shannon Sampling Theorem',
            formula: 'f_s > 2 · f_max',
            note: 'Sampling below 2·f_max causes aliasing (high frequencies fold back as false low-frequency components).',
          },
        ],
      },
      {
        heading: 'Vref Selection, Clipping & TM4C123 ADC0/ADC1 Hardware',
        body: [
          'Selecting V_ref involves a direct trade-off between dynamic range and voltage resolution. If V_ref is much larger than the sensor’s maximum swing, most ADC codes go unused and quantization error grows. Conversely, if V_in exceeds V_ref, the ADC output clips (saturates) at 2^N - 1 (4095 for 12-bit), destroying waveform peaks.',
        ],
        bullets: [
          'TM4C123 Dual ADC Modules: ADC0 and ADC1 are 12-bit Successive Approximation Register (SAR) converters capable of up to 1 MSPS.',
          '12 Analog Input Channels: AIN0 through AIN11 shared across Ports B, D, and E; notably PE3 maps to AIN0 (Pin 6 on the 64-pin LQFP package).',
          'Sample Sequencers (SS0–SS3): Programmable hardware queues (SS0: 8 samples, SS1/SS2: 4 samples, SS3: 1 single sample) triggered by software, timers, comparators, or PWM.',
          'Pin Setup Requirement: Enable ADC clock (RCGCADC) & GPIO clock (RCGCGPIO), set AFSEL = 1, clear DEN = 0, and set AMSEL = 1 to disable digital buffers and connect the analog isolation switch.',
        ],
      },
    ],
    realWorldExamples: [
      {
        title: 'Potentiometer / Temperature Sensor on TM4C123 PE3 (AIN0)',
        description:
          'Sampling a 0–3.3 V analog sensor on Pin 6 (PE3/AIN0) using ADC0 Sample Sequencer 3 produces 12-bit readings from 0 to 4095 (~0.81 mV resolution).',
      },
      {
        title: 'Anti-Aliasing Filter in Digital Audio Sampling',
        description:
          'Audio signals up to 20 kHz are low-pass filtered before sampling at 44.1 kHz (> 2 × 20 kHz) to satisfy Nyquist and prevent ultrasonic noise from aliasing into the audible band.',
      },
    ],
    hardwareRefs: ['TM4C123 PLL & Clock Tree', 'TM4C123 ADC0 / ADC1', 'PE3 / AIN0 (Pin 6)', 'Sample Sequencer SS3'],
    labIds: ['clock-tree-lab', 'adc-quantizer'],
    sources: [
      'Lectures/Week 09 - Lecture_07_Enhanced.pptx (CCS4207, Dr. Ehab Elsehely, AASTMT)',
    ],
  },

  // =========================================================================
  // LECTURE 08
  // =========================================================================
  {
    id: 8,
    slug: 'serial-protocols-spi-i2c-uart',
    week: 'Week 10',
    title: 'Serial Communication Protocols: SPI, I2C & UART',
    subtitle: 'Parallel vs. Serial, SPI Modes 0–3 & ADS1118, I2C Framing, UART5 Setup, BRD/IBRD/FBRD & ADC0-to-UART5 C Code',
    sourceFile: 'Week 10 - Lecture_08_notes.pptx',
    slideCount: 32,
    objectives: [
      'Contrast parallel vs. serial communication in pin count, clock skew, crosstalk, and distance.',
      'Analyze 4-wire SPI (SS, SCLK, MOSI, MISO), Modes 0–3 (CPOL/CPHA), independent vs. daisy-chain topologies, and the ADS1118 Mode 1 transaction.',
      'Trace 2-wire I2C framing (SDA/SCL open-drain pull-ups, START/STOP, 7-bit address, R/W, ACK/NACK).',
      'Decode UART asynchronous frames and compute TM4C123 BRD, IBRD, and FBRD values (e.g., 16 MHz @ 9600 baud -> IBRD = 104, FBRD = 11).',
      'Implement the 6-step TM4C123 UART5 (PE4/PE5) initialization and stream ADC0 SS3 readings over UART5 in C.',
    ],
    summary:
      'Lecture 08 examines the three workhorse serial buses of embedded systems: SPI, I2C, and UART. It covers SPI clock modes and an ADS1118 Mode 1 walkthrough, I2C open-drain framing and addressing, UART asynchronous framing and baud-rate divisor math, and a complete TM4C123 C program bridging ADC0 SS3 to UART5.',
    sections: [
      {
        heading: 'Parallel vs. Serial & SPI (4-Wire Synchronous)',
        body: [
          'Parallel buses transmit multiple bits simultaneously over wide ribbons but suffer from high pin count, inter-trace skew, and crosstalk at high speeds. Serial protocols transmit one bit at a time over 2–4 wires, scaling cleanly across PCB traces and cables.',
          'SPI (Serial Peripheral Interface) is a full-duplex, synchronous master-slave bus using 4 signals: SS/CS (active-low Slave Select), SCLK (Master Clock), MOSI (Master Out Slave In), and MISO (Master In Slave Out). Multiple slaves can be wired via Independent SS lines (one CS pin per slave) or Daisy-Chained (MISO of slave N feeds MOSI of slave N+1).',
        ],
        table: {
          headers: ['SPI Mode', 'CPOL (Idle Clock)', 'CPHA (Sample Edge)', 'Data Sampling / Shifting Timing'],
          rows: [
            ['Mode 0', '0 (Idle LOW)', '0 (Leading Edge)', 'Sample on rising edge; shift on falling edge'],
            ['Mode 1', '0 (Idle LOW)', '1 (Trailing Edge)', 'Shift on rising edge; sample on falling edge (e.g., ADS1118)'],
            ['Mode 2', '1 (Idle HIGH)', '0 (Leading Edge)', 'Sample on falling edge; shift on rising edge'],
            ['Mode 3', '1 (Idle HIGH)', '1 (Trailing Edge)', 'Shift on falling edge; sample on rising edge'],
          ],
        },
        bullets: [
          'ADS1118 Worked Example (SPI Mode 1: CPOL=0, CPHA=1): While the master clocks out 16-bit configuration word `0x81C3` on MOSI, the ADS1118 simultaneously shifts back the 16-bit conversion result `0xE476` on MISO.',
        ],
      },
      {
        heading: 'I2C (2-Wire Synchronous) & UART (Asynchronous)',
        body: [
          'I2C (Inter-Integrated Circuit) connects up to 127 devices on just two open-drain wires—SDA (Serial Data) and SCL (Serial Clock)—held HIGH by external pull-up resistors. Every transaction begins with a START condition (SDA HIGH->LOW while SCL is HIGH), followed by a 7-bit slave address, 1 R/W bit, an ACK/NACK bit from the receiver, data bytes with ACK/NACK, and a STOP condition (SDA LOW->HIGH while SCL is HIGH).',
          'UART (Universal Asynchronous Receiver/Transmitter) requires no shared clock wire; TX and RX agree beforehand on baud rate and frame structure: Idle HIGH -> 1 Start bit (LOW) -> 5–8 Data bits (LSB-first) -> optional Parity bit -> 1 or 2 Stop bits (HIGH).',
        ],
        equations: [
          {
            label: 'TM4C123 Baud Rate Divisor (BRD)',
            formula: 'BRD = SysClk / (16 × BaudRate)',
            note: '16× oversampling clock (HSE = 0). Example: 16,000,000 / (16 × 9600) = 104.1667.',
          },
          {
            label: 'Integer & Fractional Baud Registers',
            formula: 'IBRD = floor(BRD) = 104   |   FBRD = floor(0.1667 × 64 + 0.5) = 11',
            note: 'Exact TM4C123 configuration for 9600 baud at 16 MHz system clock.',
          },
        ],
      },
      {
        heading: 'TM4C123 UART5 (PE4/PE5) 6-Step Setup & ADC0 SS3 -> UART5 Code',
        body: [
          'Configuring UART5 on Port E (`PE4` = U5Rx, `PE5` = U5Tx) follows a strict 6-step sequence: (1) Enable UART5 & Port E clocks (`RCGCUART`, `RCGCGPIO`); (2) Configure `PE4/PE5` digital & alternate function (`DEN`, `AFSEL`, `PCTL = 0x110000`); (3) Disable UART5 (`CTL = 0`); (4) Write `IBRD = 104` and `FBRD = 11`; (5) Select 8-N-1 frame & system clock (`LCRH = 0x60`, `CC = 0x0`); (6) Re-enable UART5 TX/RX (`CTL = 0x301`).',
        ],
        code: {
          title: 'TM4C123 ADC0 SS3 (PE3/AIN0) -> UART5 (PE4/PE5) Streaming Example',
          language: 'c',
          snippet: `#include <stdint.h>
#include <stdio.h>
#include "tm4c123gh6pm.h"

void UART5_Init(void) {
    SYSCTL_RCGCUART_R |= 0x20;              // 1. Enable UART5 clock
    SYSCTL_RCGCGPIO_R |= 0x10;              //    Enable Port E clock
    while ((SYSCTL_PRGPIO_R & 0x10) == 0) {}

    UART5_CTL_R  = 0;                       // 2. Disable UART5 during setup
    UART5_IBRD_R = 104;                     // 3. 16 MHz / (16 * 9600) = 104.1667
    UART5_FBRD_R = 11;                      //    floor(0.1667 * 64 + 0.5) = 11
    UART5_CC_R   = 0;                       // 4. Use system clock
    UART5_LCRH_R = 0x60;                    // 5. 8-bit, no parity, 1 stop bit
    UART5_CTL_R  = 0x301;                   // 6. Enable UART5, TXE, RXE

    GPIO_PORTE_DEN_R   |= 0x30;             // PE4, PE5 digital enable
    GPIO_PORTE_AFSEL_R |= 0x30;             // PE4, PE5 alternate function
    GPIO_PORTE_PCTL_R   = (GPIO_PORTE_PCTL_R & ~0x00FF0000) | 0x00110000;
}

void UART5_WriteChar(char c) {
    while ((UART5_FR_R & 0x20) != 0) {}     // Wait while TXFF (TX FIFO full)
    UART5_DR_R = (uint32_t)c;
}

uint16_t ADC0_ReadSS3(void) {
    ADC0_PSSI_R = 0x08;                     // Trigger SS3 conversion
    while ((ADC0_RIS_R & 0x08) == 0) {}     // Wait for completion flag
    uint16_t val = (uint16_t)(ADC0_SSFIFO3_R & 0xFFF);
    ADC0_ISC_R = 0x08;                      // Clear SS3 interrupt flag
    return val;
}`,
          note: 'Always write UART5_LCRH_R AFTER updating IBRD and FBRD because writing LCRH latches the new baud divisors into hardware.',
        },
      },
    ],
    realWorldExamples: [
      {
        title: 'TI ADS1118 16-Bit Thermocouple ADC over SPI Mode 1',
        description:
          'Demonstrates simultaneous full-duplex SPI Mode 1 transfer: writing config word 0x81C3 on MOSI while reading 16-bit sensor conversion 0xE476 on MISO.',
      },
      {
        title: 'Live Telemetry Bridge (ADC0 -> UART5 -> PC Serial Terminal)',
        description:
          'Acquires analog voltages on PE3 (AIN0) and transmits formatted ASCII telemetry at 9600 8-N-1 over PE4/PE5 to a host PC.',
      },
    ],
    hardwareRefs: ['SPI (MOSI/MISO/SCLK/SS)', 'TI ADS1118', 'I2C (SDA/SCL)', 'TM4C123 UART5 (PE4/PE5)', 'TM4C123 ADC0 SS3'],
    labIds: ['spi-i2c-uart-lab', 'uart-baud-calc'],
    sources: [
      'Lectures/Week 10 - Lecture_08_notes.pptx (CCS4207, Dr. Ehab Elsehely, AASTMT)',
      'Lectures/Week 10 - Lecture_08_Questions.pdf',
    ],
  },

  // =========================================================================
  // LECTURE 09
  // =========================================================================
  {
    id: 9,
    slug: 'interrupts-nvic-systick-gpio-isr',
    week: 'Week 11',
    title: 'Interrupts, NVIC, SysTick & Port F GPIO Interrupt Programming',
    subtitle: 'Polling vs. Interrupts, NVIC 256 Vectors, IVT Addresses, Priority/Nesting, 5-Step Recipe & Common ISR Bugs',
    sourceFile: 'Week 11 - Lect9_with_diagrams.pptx',
    slideCount: 27,
    objectives: [
      'Contrast polling loops with hardware interrupts in CPU utilization, latency, and energy efficiency.',
      'Explain the ARM Cortex-M4 NVIC architecture (256 vectors: 0–15 system, 16–255 IRQs), IVT layout, priority (0 = highest), and preemption/nesting.',
      'Configure the 24-bit SysTick timer and unlock/configure TM4C123 Port F pins (PF0–PF4).',
      'Apply the 5-step GPIO interrupt recipe and write a complete main() + GPIOF_Handler() ISR.',
      'Diagnose classic embedded interrupt bugs: missing ICR clear, locked PF0, missing PUR pull-up, and omitted volatile qualifiers.',
    ],
    summary:
      'Lecture 09 replaces wasteful busy-wait polling with event-driven hardware interrupts on the Cortex-M4 NVIC. It maps the Interrupt Vector Table (IVT), explains priority and nesting (where 0 is highest), introduces the 24-bit SysTick timer, details the Port F pinout and 5-step GPIO interrupt recipe, provides full C ISR code, and catalogs the most common ISR bugs.',
    sections: [
      {
        heading: 'Polling vs. Interrupts, NVIC & Interrupt Vector Table (IVT)',
        body: [
          'In polling, the CPU continuously loops checking peripheral status flags—wasting clock cycles and power while risking missed short events. With hardware interrupts, the CPU executes main tasks (or sleeps via WFI) until a peripheral asserts an IRQ; the NVIC automatically stacks R0–R3, R12, LR, PC, and xPSR and jumps directly to the Interrupt Service Routine (ISR).',
          'The Cortex-M4 NVIC supports up to 256 vectors: Exceptions 0–15 are core system exceptions, and Exceptions 16–255 correspond to external peripheral IRQs (IRQ 0–239). On TM4C123, each interrupt has a 3-bit priority (0–7) where **0 is the highest priority**; a higher-priority (lower-numbered) IRQ can preempt a currently running lower-priority ISR (interrupt nesting).',
        ],
        table: {
          headers: ['IVT Address', 'Vector #', 'Exception / IRQ Name', 'Description'],
          rows: [
            ['0x0000_0000', '0', 'Initial MSP', 'Loaded into Main Stack Pointer on power-on reset'],
            ['0x0000_0004', '1', 'Reset_Handler', 'Entry point executed immediately after reset'],
            ['0x0000_003C', '15', 'SysTick_Handler', '24-bit down-counting system timer interrupt'],
            ['0x0000_00B8', '46 (IRQ 30)', 'GPIOF_Handler', 'Port F external GPIO interrupt vector (NVIC EN0 bit 30)'],
          ],
        },
        bullets: [
          'SysTick Timer: 24-bit down-counter built into every Cortex-M core (`NVIC_ST_CTRL_R`, `NVIC_ST_RELOAD_R`, `NVIC_ST_CURRENT_R`) for deterministic periodic ticks.',
        ],
      },
      {
        heading: 'TM4C123 Port F Pinout & 5-Step GPIO Interrupt Recipe',
        body: [
          'Port F on the Tiva C LaunchPad houses both user pushbuttons and the RGB LED. Note that PF0 (SW2) is locked by default as an NMI pin and MUST be unlocked by writing `0x4C4F434B` to `GPIO_PORTF_LOCK_R` and setting bit 0 in `GPIO_PORTF_CR_R`.',
        ],
        table: {
          headers: ['Pin', 'LaunchPad Function', 'Direction / Polarity', 'Special Requirement'],
          rows: [
            ['PF0', 'SW2 Pushbutton', 'Input (Active-LOW)', 'Locked NMI pin: write LOCK = 0x4C4F434B, CR |= 0x01, PUR |= 0x01'],
            ['PF1', 'Red LED', 'Output (Active-HIGH)', 'DIR |= 0x02, DEN |= 0x02'],
            ['PF2', 'Blue LED', 'Output (Active-HIGH)', 'DIR |= 0x04, DEN |= 0x04'],
            ['PF3', 'Green LED', 'Output (Active-HIGH)', 'DIR |= 0x08, DEN |= 0x08'],
            ['PF4', 'SW1 Pushbutton', 'Input (Active-LOW)', 'Enable internal pull-up: PUR |= 0x10'],
          ],
        },
        bullets: [
          '5-Step GPIO Interrupt Configuration Recipe: (1) Mask interrupt during setup (`IM &= ~mask`); (2) Configure edge vs. level (`IS = 0`), single vs. both edges (`IBE = 0`), falling vs. rising (`IEV = 0` for falling-edge button press); (3) Clear any stale flag (`ICR |= mask`); (4) Unmask interrupt (`IM |= mask`); (5) Set NVIC priority (`PRI7`) and enable IRQ 30 (`NVIC_EN0_R |= (1U << 30)`).',
        ],
      },
      {
        heading: 'Complete Port F Interrupt Example & Common Bugs',
        body: [
          'Below is the complete interrupt-driven Port F implementation toggling the Red LED on SW1 (PF4) press and the Blue LED on SW2 (PF0) press.',
        ],
        code: {
          title: 'main() + GPIOF_Handler() Interrupt-Driven LED Toggle',
          language: 'c',
          snippet: `#include <stdint.h>
#include "tm4c123gh6pm.h"

volatile uint32_t sw1_presses = 0;

void GPIOF_Handler(void) {
    if (GPIO_PORTF_MIS_R & 0x10) {          // Check PF4 (SW1) masked status
        GPIO_PORTF_DATA_R ^= 0x02;          // Toggle PF1 (Red LED)
        sw1_presses++;
        GPIO_PORTF_ICR_R = 0x10;            // CRITICAL: Clear PF4 interrupt flag
    }
    if (GPIO_PORTF_MIS_R & 0x01) {          // Check PF0 (SW2) masked status
        GPIO_PORTF_DATA_R ^= 0x04;          // Toggle PF2 (Blue LED)
        GPIO_PORTF_ICR_R = 0x01;            // CRITICAL: Clear PF0 interrupt flag
    }
}

int main(void) {
    SYSCTL_RCGCGPIO_R |= 0x20;              // Enable Port F clock
    while ((SYSCTL_PRGPIO_R & 0x20) == 0) {}

    GPIO_PORTF_LOCK_R = 0x4C4F434B;         // Unlock PF0
    GPIO_PORTF_CR_R  |= 0x1F;               // Allow changes to PF0–PF4
    GPIO_PORTF_DIR_R  = 0x0E;               // PF1–PF3 output, PF0/PF4 input
    GPIO_PORTF_PUR_R |= 0x11;               // Pull-up resistors on PF0 & PF4
    GPIO_PORTF_DEN_R |= 0x1F;               // Digital enable PF0–PF4

    // 5-Step Interrupt Recipe for PF0 & PF4 (falling edge)
    GPIO_PORTF_IM_R  &= ~0x11;              // 1. Mask interrupts
    GPIO_PORTF_IS_R  &= ~0x11;              // 2. Edge-sensitive
    GPIO_PORTF_IBE_R &= ~0x11;              //    Single edge
    GPIO_PORTF_IEV_R &= ~0x11;              //    Falling edge (press)
    GPIO_PORTF_ICR_R  =  0x11;              // 3. Clear prior flags
    GPIO_PORTF_IM_R  |=  0x11;              // 4. Unmask PF0 & PF4

    NVIC_PRI7_R = (NVIC_PRI7_R & 0xFF00FFFF) | 0x00A00000; // Priority 5
    NVIC_EN0_R |= (1U << 30);               // 5. Enable IRQ 30 (Port F)

    while (1) {
        __asm(" WFI");                      // Sleep until next interrupt
    }
}`,
          note: 'Register GPIOF_Handler in the startup vector table (startup_ccs.c) at Vector 46 (IRQ 30).',
        },
        bullets: [
          'Bug 1 — Forgetting `GPIO_PORTF_ICR_R`: The interrupt flag stays asserted, causing the CPU to re-enter `GPIOF_Handler` infinitely and freeze `main()`.',
          'Bug 2 — Forgetting `LOCK = 0x4C4F434B` & `CR` for PF0: Writes to PF0 configuration registers are silently ignored.',
          'Bug 3 — Forgetting `PUR` on PF0/PF4: Floating switch inputs trigger spurious random interrupts from ambient noise.',
          'Bug 4 — Forgetting `volatile` on shared ISR variables: Compiler optimizes `while (!flag)` into an infinite loop by caching `flag` in a CPU register.',
        ],
      },
    ],
    realWorldExamples: [
      {
        title: 'Emergency Stop (E-Stop) Button on Industrial Machinery',
        description:
          'Assigned NVIC Priority 0 so a physical E-Stop press immediately preempts all lower-priority communication or display ISRs within nanoseconds.',
      },
      {
        title: 'Low-Power Wake-on-Interrupt Sensor Node',
        description:
          'Keeps the Cortex-M4 core halted via WFI (Wait For Interrupt), waking only on SysTick ticks or external sensor GPIO edges to extend battery life by orders of magnitude.',
      },
    ],
    hardwareRefs: ['Cortex-M4 NVIC', 'Interrupt Vector Table (IVT)', 'SysTick 24-Bit Timer', 'TM4C123 Port F (PF0–PF4)'],
    labIds: ['nvic-interrupt-lab', 'gpio-bitlab'],
    sources: [
      'Lectures/Week 11 - Lect9_with_diagrams.pptx (CCS4207, Dr. Ehab Elsehely, AASTMT)',
    ],
  },

  // =========================================================================
  // LECTURE 10
  // =========================================================================
  {
    id: 10,
    slug: 'real-time-operating-systems-ti-rtos',
    week: 'Week 12',
    title: 'Real-Time Operating Systems (RTOS) & TI-RTOS (SYS/BIOS)',
    subtitle: 'Bare-Metal vs. RTOS, SYS/BIOS Threading Hierarchy (Hwi/Swi/Task/Idle), Preemption, Semaphores & heartBeatFxn',
    sourceFile: 'Week 12 - Lect10_RTOS_Lecture_Instructor_Edition.pptx',
    slideCount: 20,
    objectives: [
      'Compare bare-metal super-loops against Real-Time Operating Systems (RTOS) for multi-feature embedded applications.',
      'Describe the TI-RTOS ecosystem (SYS/BIOS kernel, TI Drivers, and Middleware) and the empty_min starter project.',
      'Order the 4 SYS/BIOS thread tiers (Hwi > Swi > Task 0..31 > Idle) and note that higher Task priority numbers mean higher priority.',
      'Explain preemptive priority-based scheduling, context switching, Task_sleep() vs. Idle busy-wait, and why BIOS_start() never returns.',
      'Synchronize Hwis and Tasks safely using Semaphores (Semaphore_post / Semaphore_pend), Queues, Mutexes, and Event flags.',
    ],
    summary:
      'Lecture 10 introduces Real-Time Operating Systems through Texas Instruments TI-RTOS (SYS/BIOS). It contrasts bare-metal super-loops with preemptive multitasking, explains the 4-level SYS/BIOS threading hierarchy (Hwi, Swi, Task, Idle), clarifies task priority conventions, and demonstrates semaphore-driven synchronization with a complete heartBeatFxn and Timer Hwi C example.',
    sections: [
      {
        heading: 'Bare-Metal Super-Loop vs. RTOS & TI-RTOS Architecture',
        body: [
          'As firmware grows to juggle networking, sensor fusion, displays, and control loops simultaneously, a single bare-metal super-loop becomes brittle—one slow function delays every other subsystem. An RTOS decomposes firmware into independent, prioritized threads with deterministic worst-case response times.',
          'TI-RTOS bundles three integrated layers: (1) SYS/BIOS (the deterministic real-time microkernel), (2) TI Drivers (portable GPIO, UART, SPI, I2C, PWM APIs), and (3) Middleware (TCP/IP, USB, FAT file system). In CCS, the `empty_min` template provides a minimal pre-configured SYS/BIOS project footprint.',
        ],
      },
      {
        heading: 'SYS/BIOS 4-Tier Threading Hierarchy & Preemptive Scheduling',
        body: [
          'SYS/BIOS enforces a strict four-tier execution hierarchy. Any ready higher-tier thread immediately preempts a lower-tier thread via a fast context switch (saving/restoring CPU registers and switching stacks).',
        ],
        table: {
          headers: ['Tier (Highest -> Lowest)', 'Scheduling & Stack', 'Can Block / Pend?', 'Primary Use Case'],
          rows: [
            ['1. Hwi (Hardware Interrupt)', 'Hardware NVIC priority; uses system stack (MSP)', 'No (must stay ultra-short)', 'Capture hardware data, clear flag, post Swi/Semaphore'],
            ['2. Swi (Software Interrupt)', 'Software priority; shares system stack', 'No (run-to-completion)', 'Deferred interrupt processing too heavy for Hwi'],
            ['3. Task (Priority 0 .. 31)', 'Preemptive; each Task has its own stack (PSP)', 'Yes (Task_sleep, Semaphore_pend)', 'Main application threads; NOTE: higher # = higher priority!'],
            ['4. Idle Loop', 'Runs only when no Hwi/Swi/Task is ready', 'No', 'Background housekeeping, CPU load stats, low-power sleep'],
          ],
        },
        bullets: [
          'Priority Convention Pitfall: In ARM NVIC hardware, 0 is the highest priority—but in SYS/BIOS Tasks (0–31), a **higher number means higher priority** (Task Priority 5 preempts Task Priority 2).',
          '`Task_sleep(ticks)` vs. Busy-Wait: `Task_sleep()` moves the calling task to the Blocked state so lower-priority tasks or Idle can run, whereas a `for`-loop delay wastes 100% CPU and starves lower-priority tasks.',
          '`BIOS_start()`: Called at the end of `main()` after creating objects; starts the SYS/BIOS scheduler and **never returns**.',
        ],
      },
      {
        heading: 'Synchronization Primitives & Timer Hwi -> Semaphore -> Task Code',
        body: [
          'Safe inter-thread communication relies on kernel objects rather than ad-hoc global flags: Semaphores (`Semaphore_post` from Hwi/Swi/Task, `Semaphore_pend` in Tasks) for event signaling, Queues/Mailboxes for passing data messages, Mutexes (with priority inheritance) for protecting shared peripherals, and Event Flags for multi-condition wakeups.',
        ],
        code: {
          title: 'TI-RTOS heartBeatFxn & Timer Hwi Semaphore Synchronization',
          language: 'c',
          snippet: `#include <xdc/std.h>
#include <ti/sysbios/BIOS.h>
#include <ti/sysbios/knl/Task.h>
#include <ti/sysbios/knl/Semaphore.h>
#include <ti/drivers/GPIO.h>
#include "Board.h"

Semaphore_Handle sensorSem;

/* Hardware Interrupt (Timer Hwi): keep short, never block */
Void timerHwiFxn(UArg arg) {
    Semaphore_post(sensorSem);              // Signal sensorTask to run
}

/* Task 1: Periodic LED heartbeat using non-blocking Task_sleep */
Void heartBeatFxn(UArg arg0, UArg arg1) {
    while (1) {
        Task_sleep((UInt)arg0);             // Block for arg0 ticks (yields CPU)
        GPIO_toggle(Board_LED0);
    }
}

/* Task 2: Event-driven worker awakened by Timer Hwi Semaphore */
Void sensorTaskFxn(UArg arg0, UArg arg1) {
    while (1) {
        Semaphore_pend(sensorSem, BIOS_WAIT_FOREVER); // Sleep until Hwi posts
        // Perform ADC read / UART logging safely in Task context
    }
}

int main(void) {
    Board_initGeneral();
    Board_initGPIO();
    // Create sensorSem, heartBeatFxn & sensorTaskFxn (or configure in .cfg)
    BIOS_start();                           // Hands control to RTOS; never returns
    return 0;
}`,
          note: 'Deferring heavy work from timerHwiFxn to sensorTaskFxn via Semaphore_post keeps interrupt latency minimal while allowing blocking I/O in the Task.',
        },
      },
    ],
    realWorldExamples: [
      {
        title: 'Mars Rover Flight Software (VxWorks RTOS)',
        description:
          'Separates mobility control, science instrumentation, telemetry, and thermal regulation into prioritized RTOS tasks with mutexes and watchdog supervision.',
      },
      {
        title: 'Multi-Tasking Smart Thermostat (TI-RTOS)',
        description:
          'Runs a high-priority PID HVAC control task, a medium-priority Wi-Fi telemetry task, and a low-priority UI heartbeat task without blocking each other.',
      },
    ],
    hardwareRefs: ['TI-RTOS / SYS/BIOS', 'TM4C123GXL LaunchPad', 'Hwi / Swi / Task / Idle', 'Binary Semaphore'],
    labIds: ['rtos-scheduler-lab'],
    sources: [
      'Lectures/Week 12 - Lect10_RTOS_Lecture_Instructor_Edition.pptx (CCS4207, Dr. Ehab Elsehely, AASTMT)',
    ],
  },

  // =========================================================================
  // LECTURE 11
  // =========================================================================
  {
    id: 11,
    slug: 'introduction-to-fpga',
    week: 'Week 13',
    title: 'Introduction to FPGAs & Reconfigurable Hardware',
    subtitle: 'Bitstream Reconfigurability, XC2064, CLBs/LUTs, Hard Blocks, CPU/GPU/FPGA/ASIC, STA, VHDL, HLS & Zynq SoC',
    sourceFile: 'Week 13 - Lect11_Intro_to_FPGA_Lecture.pptx',
    slideCount: 33,
    objectives: [
      'Explain how FPGAs achieve true spatial hardware parallelism and field reconfigurability via configuration bitstreams.',
      'Describe internal FPGA building blocks: CLBs (k-input LUT with 2^k bits, D-FF, MUX), programmable routing, and hard blocks (BRAM, DSP A×B+C, PLL/MMCM).',
      'Compare SRAM, Flash, and Antifuse FPGA technologies and evaluate CPU vs. GPU vs. FPGA vs. ASIC trade-offs.',
      'Trace the complete FPGA design flow from HDL/HLS through Synthesis, Place & Route, Static Timing Analysis (Slack = Period − Delay), Bitstream, and ILA/SignalTap debugging.',
      'Interpret a VHDL 27-bit blink counter, an HLS C loop, and heterogeneous SoC FPGAs (Xilinx Zynq PS + PL + AXI).',
    ],
    summary:
      'Lecture 11 expands beyond sequential software processors into Field-Programmable Gate Arrays (FPGAs). It covers the 1985 Xilinx XC2064 milestone, CLB/LUT/D-FF architecture and hardened BRAM/DSP/PLL blocks, SRAM vs. Flash vs. Antifuse fabrics, CPU/GPU/FPGA/ASIC trade-offs, the RTL-to-bitstream flow with Static Timing Analysis, VHDL and HLS code examples, and Zynq SoC FPGAs.',
    sections: [
      {
        heading: 'FPGA Architecture: CLBs, LUTs, Routing & Hard Blocks',
        body: [
          'A Field-Programmable Gate Array (FPGA) is a semiconductor device whose internal digital logic circuits and interconnects are configured in the field by loading a binary **bitstream**. Unlike CPUs that fetch and execute instructions sequentially, FPGAs implement custom hardware pipelines with **true spatial parallelism**—executing hundreds of independent operations on the exact same clock edge.',
          'The era began in 1985 with the **Xilinx XC2064**, the world’s first commercial FPGA containing 64 Configurable Logic Blocks (CLBs). Modern FPGAs scale to millions of logic cells combining three primary resources:',
        ],
        bullets: [
          'CLB (Configurable Logic Block): Contains k-input Look-Up Tables (k-LUTs, storing 2^k truth-table bits to realize any k-input Boolean function), D Flip-Flops (D-FF) for synchronous registers, carry logic, and multiplexers (MUX).',
          'Programmable Routing Fabric: Hierarchical switch matrices and interconnect tracks wiring CLBs, I/O pins, and hard blocks together.',
          'Hardened IP Blocks: Dedicated silicon blocks for high efficiency—BRAM (Block RAM), DSP slices (hardened multiply-accumulate A × B + C), and PLL/MMCM (clock synthesis and phase alignment).',
          'Configuration Technologies: SRAM-based (volatile, infinitely reprogrammable, loads bitstream from external Flash on boot — dominant), Flash-based (non-volatile, instant-on, lower standby power), and Antifuse (one-time programmable, radiation-hardened for aerospace/defense).',
        ],
      },
      {
        heading: 'Compute Platform Comparison: CPU vs. GPU vs. FPGA vs. ASIC',
        body: [
          'Selecting between general-purpose processors, graphics accelerators, FPGAs, and custom ASICs depends on workload parallelism, latency determinism, power budget, and production volume.',
        ],
        table: {
          headers: ['Criterion', 'CPU', 'GPU', 'FPGA', 'ASIC'],
          rows: [
            ['Execution Model', 'Sequential / multi-core software', 'Massively parallel SIMD/SIMT', 'True spatial hardware parallelism', 'Fixed custom silicon datapath'],
            ['Flexibility', 'Highest (instant software update)', 'High (CUDA/OpenCL kernels)', 'High (reconfigurable bitstream)', 'None after tape-out'],
            ['Latency Determinism', 'Moderate (caches/OS jitter)', 'Throughput-oriented (batching)', 'Ultra-low, cycle-accurate', 'Lowest possible'],
            ['Power Efficiency', 'Low–Moderate', 'Moderate (high peak TDP)', 'High (custom datapaths)', 'Highest'],
            ['NRE Cost & Time-to-Market', 'Lowest / Fastest', 'Low / Fast', 'Moderate / Weeks–Months', 'Very High ($M+) / Years'],
          ],
        },
      },
      {
        heading: 'FPGA Design Flow & Static Timing Analysis (STA)',
        body: [
          'Transforming hardware descriptions into a working chip follows a rigorous EDA flow: HDL Entry (VHDL/Verilog) -> Behavioral Simulation -> Synthesis (RTL to LUT/FF netlist) -> Place & Route (P&R onto physical fabric) -> Static Timing Analysis (STA) -> Bitstream Generation -> On-Chip Verification using embedded logic analyzers (Xilinx ILA / Intel SignalTap).',
        ],
        equations: [
          {
            label: 'Static Timing Analysis (Setup Slack)',
            formula: 'Slack = T_period − T_delay   (Must satisfy Slack ≥ 0)',
            note: 'Positive slack confirms all register-to-register paths meet the target clock frequency; negative slack indicates a timing violation.',
          },
          {
            label: 'k-Input LUT Storage Capacity',
            formula: 'SRAM Bits per LUT = 2^k',
            note: 'A 6-input LUT stores 2^6 = 64 configuration bits and can implement any 6-variable Boolean function in one logic level.',
          },
        ],
      },
      {
        heading: 'VHDL Counter, High-Level Synthesis (HLS) & SoC FPGAs (Zynq)',
        body: [
          'Engineers describe FPGA hardware either at Register-Transfer Level (VHDL/Verilog) or via High-Level Synthesis (HLS), which compiles annotated C/C++ loops into pipelined RTL. Modern SoC FPGAs such as the **Xilinx Zynq** integrate a hard ARM Processing System (**PS**) with Programmable Logic (**PL**) over high-bandwidth **AXI** interconnects—combining Linux/RTOS software control with custom hardware acceleration on one die.',
        ],
        code: {
          title: 'VHDL 27-Bit LED Blink Counter & HLS C Loop Comparison',
          language: 'vhdl',
          snippet: `-- VHDL: 27-bit synchronous counter blinking an LED from a 100 MHz clock
library IEEE;
use IEEE.STD_LOGIC_1164.ALL;
use IEEE.NUMERIC_STD.ALL;

entity led_blink is
    Port ( clk : in  STD_LOGIC;
           led : out STD_LOGIC );
end led_blink;

architecture Behavioral of led_blink is
    signal cnt : unsigned(26 downto 0) := (others => '0');
begin
    process(clk)
    begin
        if rising_edge(clk) then
            cnt <= cnt + 1;           -- Hardware 27-bit adder + D-FFs
        end if;
    end process;
    led <= cnt(26);                   -- MSB toggles ~0.75 Hz at 100 MHz
end Behavioral;

/* --- Equivalent HLS C Loop Concept (Vivado/Vitis HLS) ---
void mac_accel(int a[64], int b[64], int *acc) {
    int sum = 0;
    for (int i = 0; i < 64; i++) {
        #pragma HLS PIPELINE II=1     // Synthesizes 1 MAC/clock hardware pipeline
        sum += a[i] * b[i];
    }
    *acc = sum;
}
*/`,
          note: 'Unlike C on a CPU, VHDL statements inside architecture describe physical wires and flip-flops operating concurrently every clock cycle.',
        },
      },
    ],
    realWorldExamples: [
      {
        title: 'Xilinx Zynq SoC in Autonomous Vision & Robotics',
        description:
          'Runs ROS/Linux on the ARM Cortex-A Processing System (PS) while offloading real-time 60 fps edge detection and motor PWM generation to the FPGA Programmable Logic (PL) over AXI.',
      },
      {
        title: 'Ultra-Low-Latency 5G Baseband & High-Frequency Networking',
        description:
          'Exploits hardened DSP slices (A×B+C) and deterministic nanosecond datapaths where CPU/GPU software jitter is unacceptable.',
      },
    ],
    hardwareRefs: ['Xilinx XC2064 (1985)', 'CLB (k-LUT + D-FF + MUX)', 'BRAM / DSP / PLL-MMCM', 'Xilinx Zynq (PS + PL + AXI)', 'ILA / SignalTap'],
    labIds: ['fpga-lut-sta-lab'],
    sources: [
      'Lectures/Week 13 - Lect11_Intro_to_FPGA_Lecture.pptx (CCS4207, Dr. Ehab Elsehely, AASTMT)',
    ],
  },
];

export function getLectureById(id: number): LectureContent | undefined {
  return LECTURES.find((lecture) => lecture.id === id);
}

export function getLectureBySlug(slug: string): LectureContent | undefined {
  return LECTURES.find((lecture) => lecture.slug === slug);
}

export default LECTURES;
