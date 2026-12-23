# EmbeddedLab — CCS4207 Interactive Embedded Systems Platform

**EmbeddedLab** is a complete, browser-local, offline-capable interactive engineering learning and simulation platform built for **Embedded Systems Programming (CCS4207)** at the **Arab Academy for Science, Technology & Maritime Transport (AASTMT)**, taught by **Dr. Ehab Elsehely**.

- **Developer**: Omar Hossam Eldin Hamdy
- **Coverage**: All 11 Lectures (Weeks 01–13)
- **Interactive Laboratories**: 55 deterministic engineering simulations
- **Practice & Exam Bank**: 66 verified questions with source provenance, formulas, and explanations

## Key Features
- **All 11 Lectures** with learning objectives, verified equations, comparison tables, instructor code examples, and embedded knowledge checks.
- **Virtual Tiva C LaunchPad (EK-TM4C123GXL)** & **TM4C123GH6PM GPIO Register Simulator** (`RCGCGPIO`, `LOCK = 0x4C4F434B`, `CR`, `DIR`, `PUR`, `DEN`, `DATA`).
- **Digital Logic & Architecture Suite**: 7 logic gates, combinational circuit builder with cycle detection, 2/3/4-variable Gray-code K-Map simplifier, Harvard vs. Von Neumann, 3/5-stage pipeline, Endianness, and DSP moving-average playground.
- **Clock Tree & Dual-Convention ADC Lab**: Backwards frequency planner, ADC oscilloscope, Nyquist aliasing visualizer, and dual-formula calculator (ideal $V_{\text{ref}}/2^N$ vs. Lecture 7 $(V_{\text{in}}/V_{\text{ref}})(2^N-1)$).
- **Serial Protocol Logic Analyzers**: 4-mode SPI (`CPOL`/`CPHA` + ADS1118), I2C transaction & SDA ownership visualizer, UART frame + TM4C123 `IBRD`/`FBRD` calculator, and protocol debugger.
- **Interrupts, TI-RTOS & FPGA Labs**: Interrupt enable pipeline, Cortex-M NVIC priority nesting, `PF4`/`PF0` IRQ 30 simulator, SYS/BIOS fixed-priority preemptive Gantt scheduler, semaphores, FPGA LUT playground, D Flip-Flop timing, VHDL/Verilog visualizer, and STA slack calculator.
- **Integrated Projects & Virtual Workbench**: Unified LaunchPad Workbench, Smart Thermostat, Digital Voltmeter, TRAX Virtual Robot, and FPGA 7-Segment Counter.
- **Presentation Mode**: Fullscreen 10-step university demonstration sequence with keyboard shortcuts (`←`/`→`, `F`, `R`, `Esc`).
- **100% Offline-Ready**: Zero runtime CDN dependencies, local Vite build, `HashRouter`, and PWA service worker.

## Quick Start
```powershell
npm install
npm run dev        # Development server (http://localhost:5173)
npm test           # Run Vitest unit test suite
npm run build      # TypeScript check + production bundle
npm run preview    # Local offline server (http://localhost:4173)
```

## Technology Stack
- React 19 + TypeScript 5.8 (strict mode)
- Vite 6 + Tailwind CSS 4
- Zustand (persisted local progress & theme)
- Lucide React icons + original SVG technical diagrams
- Vitest (unit testing)

## Documentation
- [Course Coverage Matrix](docs/COURSE_COVERAGE_MATRIX.md)
- [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Simulation Models & Assumptions](docs/SIMULATION_MODELS.md)
- [Sources & Hardware Verification](docs/SOURCES.md)
- [Test Results](docs/TEST_RESULTS.md)
- [Presentation Guide](docs/PRESENTATION_GUIDE.md)
- [Deployment & Offline Guide](docs/DEPLOYMENT.md)

## Known Limitations
- Firmware Code Laboratory uses deterministic educational execution traces and static HDL reference views rather than an in-browser native ARM GCC or VHDL synthesis compiler.
- FPGA programmable routing and TRAX virtual robot are conceptual educational models.
