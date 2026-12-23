# EmbeddedLab — Test & Verification Results

> **Executed**: 2026-12-23  
> **Environment**: Windows, Node v26.13.1, npm 11.20.0, Vite 6.4.6, Vitest 3.2.7, TypeScript 5.8.3 (strict mode)

## 1. Automated Unit Tests (`npm test`)
- **Runner**: Vitest 3.2.7 (`tests/unit/simulations.test.ts`)
- **Result**: **33 / 33 PASSED** (0 failed, 0 skipped)

| Domain | Verified Cases | Status |
|---|---|---|
| **ADC** | 0 V, midscale, full-scale, input clipping (`Vin > Vref`), 3/10/12/14-bit resolutions, dual conventions (ideal `floor(Vin/Vref × 2^N)` & instructor `round(Vin/Vref × (2^N-1))`), Nyquist aliasing | PASS |
| **Endianness** | `0x12345678` → Big-Endian `12 34 56 78`, Little-Endian `78 56 34 12`; 16-bit conversion & byte addresses | PASS |
| **Digital Logic** | Exhaustive input combinations for all 7 gates (AND, OR, NOT, NAND, NOR, XOR, XNOR), Boolean expression parser, 2/3/4-variable K-Map simplification + truth-table equivalence, DAG circuit cycle & unconnected-input detection | PASS |
| **TM4C123 GPIO** | Clock-disabled BusFault, clock-enabled writes, PF0 lock protection & unlock (`0x4C4F434B`), input/output direction, digital enable (`DEN`), data masking, RGB LED evaluation | PASS |
| **Memory Mapping** | $2^n \times W$ address space, Cortex-M4 4 GB regions, verified TM4C123 APB & AHB base + offset (`Port F GPIODIR = 0x40025400`, `Port B AHB GPIOIM = 0x40059410`), 32-bit bitwise ops | PASS |
| **SPI** | All 4 modes (Modes 0–3), idle clock level, leading/trailing sampling edges, MSB/LSB bit order, TX/RX byte reconstruction | PASS |
| **I2C** | START, STOP, 7-bit addressing, R/W bit, ACK/NACK, Repeated START, SDA bus ownership | PASS |
| **UART** | 9600 baud 8N1 = 10 bits, duration `10/9600 ≈ 1.0417 ms`, even/odd parity, TM4C123 16 MHz 9600 baud → `IBRD = 104`, `FBRD = 11`, baud-mismatch framing error | PASS |
| **Interrupts** | Masked `GPIOIM`, disabled `NVIC`, pending state, ISR execution, uncleared `GPIOICR` infinite re-fire detection, Cortex-M NVIC lower-number-higher-priority nesting | PASS |
| **TI-RTOS / SYS/BIOS** | Arrival, preemption (larger task priority = higher priority), Hwi > Swi > Task > Idle, idle time, deterministic ID tie-breaking, semaphore `pend`/`post` blocking & unblocking | PASS |
| **FPGA** | 2/3-input LUT truth table & Boolean gate identification, D Flip-Flop rising-edge & reset transitions, STA positive & negative timing slack (`Period - PathDelay`) | PASS |

## 2. TypeScript Strict Typecheck & Production Build
- `npm run lint` (`tsc --noEmit`): **PASS (0 errors)**
- `npm run build` (`tsc -b && vite build`): **PASS (1,682 modules transformed, built in ~5s)**

## 3. Live Visual & Route Verification (`vite preview` @ `http://localhost:4173/`)
Rendered and inspected at `1440×900` in headless Chromium via `impeccable shot`:
- Home Workspace (`docs/screenshots/home/1440x900.png`) — Verified sidebar, progress counters, live Port F LaunchPad preview, featured labs, and roadmap.
- Lecture 05 ARM & TM4C123 (`docs/screenshots/lecture5/1440x900.png`) — Verified learning objectives and interactive ARM Cortex-M4 Architecture Explorer.
- Lecture 08 SPI/I2C/UART (`docs/screenshots/lecture8/1440x900.png`) — Verified SPI 4-Mode Logic Analyzer, ADS1118 Mode 1 Preset, and live waveforms.
- Presentation Mode (`docs/screenshots/presentation/1440x900.png`) — Verified fullscreen 10-slide layout and keyboard-shortcut footer.

## 4. Known Issues / Notes
- Production JS chunk is ~931 kB minified (~258 kB gzipped) because all 55 labs are eagerly bundled for instant offline switching; route-based `React.lazy()` code-splitting is a straightforward future optimization if smaller initial payloads are desired.
- External GitHub repository creation / live cloud deployment was not executed automatically without explicit user authorization; `.github/workflows/deploy.yml` and `docs/DEPLOYMENT.md` are included and ready.
