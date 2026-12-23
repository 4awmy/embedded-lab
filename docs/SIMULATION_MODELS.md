# EmbeddedLab — Simulation Models & Assumptions

Every simulator in `src/simulation/` is implemented as a deterministic, pure TypeScript model with explicit assumptions and limitations.

## 1. Architecture, Pipeline, Endianness & Real-Time (`architectureSim.ts`)
- **Endianness**: Maps 16-bit and 32-bit unsigned integers to byte addresses `[base .. base + width - 1]`. Big-Endian places MSB at `base`; Little-Endian places LSB at `base`.
- **Instruction Pipeline**: Defaults to a 3-stage Fetch/Decode/Execute model; optional 5-stage generalized mode is explicitly labeled as generalized rather than a specific Cortex-M microarchitecture. Supports single-cycle stall injection.
- **Real-Time Deadlines**: `completionTime = arrival + execution`, `responseTime = execution`, `slack = deadline - completionTime`. Hard real-time violations (`slack < 0`) are flagged as fatal system failures.
- **DSP Moving Average**: Uses seeded `mulberry32` PRNG for reproducible noisy sine signals and computes a causal $M$-point moving average ($y[n] = \frac{1}{M}\sum_{k=0}^{M-1} x[n-k]$).

## 2. Digital Logic, K-Maps & Circuits (`logicSim.ts`)
- **Logic Gates**: Exact Boolean truth tables for AND, OR, NOT, NAND, NOR, XOR, XNOR.
- **K-Map Simplifier**: 2-, 3-, and 4-variable Gray-code maps using Quine-McCluskey prime implicant generation and exact minimum cover with optional don't-care (`X`) terms; every simplified SOP is automatically verified against the original truth table.
- **Circuit Evaluator**: Combinational DAG evaluator with cycle detection and unconnected-input reporting. Models ideal Boolean propagation (not analog RC/transistor delays).

## 3. TM4C123GH6PM GPIO Port F (`gpioSim.ts`)
- Models `SYSCTL_RCGCGPIO_R` bit 5 (`0x20`), `GPIOLOCK` (`0x4C4F434B`), `GPIOCR`, `GPIODIR`, `GPIOAFSEL`, `GPIOPUR`, `GPIOPDR`, `GPIODEN`, and `GPIODATA`.
- Accessing Port F while `RCGCGPIO[5] == 0` raises a simulated BusFault/HardFault warning.
- Writing to PF0 configuration bits while locked is ignored, matching TI TM4C123GH6PM NMI-pin protection.

## 4. Memory, Buses & Bit Manipulation (`memorySim.ts`)
- **Address Space**: $\text{Locations} = 2^n$, $\text{Total Bytes} = 2^n \times \text{WordSize}$.
- **Cortex-M4 Memory Map**: Verified 4 GB regions (`0x00000000` Code, `0x20000000` SRAM, `0x40000000` Peripherals, `0x60000000` Ext RAM, `0xA0000000` Ext Device, `0xE0000000` PPB).
- **TM4C123 GPIO Base + Offset**: Verified APB (`0x40004000`–`0x40025000`) and AHB (`0x40058000`–`0x4005D000`) bases with datasheet offsets (`0x000`–`0x52C`).

## 5. Clock Tree & ADC (`adcSim.ts`)
- **Clock Tree**: $f_{\text{out}} = f_{\text{in}} / \text{Divider}$. Backwards frequency planner finds valid $\text{Main Clock} = f_{\text{target}} \times D \le f_{\max}$.
- **ADC Dual-Convention Transparency**:
  - *Ideal Quantizer*: $\text{LSB} = V_{\text{ref}} / 2^N$, $\text{Code} = \text{clamp}(\lfloor (V_{\text{in}}/V_{\text{ref}}) \cdot 2^N \rfloor, 0, 2^N - 1)$.
  - *Instructor Lecture 7 Formula*: $\text{Code} = \text{clamp}(\text{round}((V_{\text{in}}/V_{\text{ref}}) \cdot (2^N - 1)), 0, 2^N - 1)$.
  - Both values are displayed side by side so students understand the difference.
- **Aliasing**: Evaluates Nyquist condition ($f_s > 2 f_{\text{sig}}$) and plots sampled points against the continuous input.

## 6. Serial Protocols (`protocolsSim.ts`)
- **SPI**: Supports all 4 modes (`CPOL` ∈ {0,1}, `CPHA` ∈ {0,1}), MSB/LSB bit order, idle clock level, leading/trailing sampling vs shift edges, and full byte reconstruction.
- **I2C**: Models START, 7-bit address, R/W bit, ACK/NACK, data bytes, optional Repeated START, STOP, and per-phase SDA ownership (`Controller`, `Target`, `Pull-Up`).
- **UART**: Models Idle, Start (0), 5–8 Data bits (LSB first), optional Even/Odd Parity, 1–2 Stop bits (1), $\text{Bit Duration} = 1/\text{Baud}$, $\text{Frame Duration} = N_{\text{bits}}/\text{Baud}$, TM4C123 `IBRD`/`FBRD` ($\text{BRD} = \text{SysClk}/(16 \times \text{Baud})$), and illustrative baud-mismatch framing errors.

## 7. Interrupts & NVIC (`interruptSim.ts`)
- **Pipeline**: Checks Event → Clock → Pin Config → Edge Match → `GPIOIM` → `NVIC_EN0` → `GPIOICR` clear. Uncleared `GPIOICR` flags an infinite ISR re-entry fault.
- **NVIC Priority**: Follows ARM Cortex-M rules (**lower priority number = higher priority**, `0` highest) with preemptive nesting.

## 8. TI-RTOS / SYS/BIOS Scheduler (`rtosSim.ts`)
- Follows TI SYS/BIOS convention: **Hwi > Swi > Task (0–31, larger number = higher priority) > Idle**.
- Fixed-priority preemptive scheduling with deterministic tie-breaking by task ID; computes waiting, response, completion times, and deadline misses.
- Semaphore engine models binary/counting `Semaphore_pend` blocking and `Semaphore_post` unblocking.

## 9. FPGA Fabric, LUT, Flip-Flop & STA (`fpgaSim.ts`)
- **LUT**: $2^k$-bit SRAM truth table lookup with automatic Boolean gate identification for 2-input LUTs.
- **D Flip-Flop**: Synchronous rising-edge sampling with reset override.
- **Static Timing Analysis**: $\text{Slack} = T_{\text{clk}} - T_{\text{path}}$; negative slack reports a setup timing violation.
- **Limitations**: Programmable routing and HDL visualizers are conceptual educational models, not vendor place-and-route or synthesis compilers.
