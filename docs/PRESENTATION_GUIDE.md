# EmbeddedLab — University Presentation Guide

## Recommended Live Demonstration Sequence (10–12 Minutes)

Launch **Presentation Mode** (`#/presentation` or click **Present** in the top bar). Use `←` / `→` arrows to advance, `F` for fullscreen, `R` to reset the active simulator, and `Esc` to exit.

1. **Slide 1 — Course Roadmap**: Highlight 100% coverage of all 11 CCS4207 lectures (Weeks 01–13), 55 interactive labs, and 66 verified practice questions.
2. **Slide 2 — Virtual Tiva C LaunchPad (EK-TM4C123GXL)**: Click the TM4C123GH6PM MCU, RGB LED (`PF1`–`PF3`), and `SW1`/`SW2` to show verified pinouts and datasheet registers.
3. **Slide 3 — GPIO Register & Clock Gating Simulator**: Turn `RCGCGPIO[5]` OFF to demonstrate the BusFault protection, then enable it and toggle `PF1`–`PF3` bits to illuminate the RGB LED.
4. **Slide 4 — ADC Oscilloscope**: Reduce resolution from 12-bit to 3-bit to make quantization steps visible, then push `Vin > Vref` to show clipping and compare ideal $2^N$ vs. Lecture 7 $(2^N - 1)$ formulas.
5. **Slide 5 — SPI 4-Mode Logic Analyzer**: Load the **ADS1118 Mode 1** preset (`CPOL=0, CPHA=1`), then switch to Mode 0 and Mode 3 to show sampling-edge shifts in real time.
6. **Slide 6 — Interrupt Pipeline**: Disable `GPIOICR` clearing to demonstrate the classic infinite ISR re-firing bug from Lecture 9, then toggle `GPIOIM` and `NVIC` gates.
7. **Slide 7 — TI-RTOS / SYS/BIOS Scheduler**: Show fixed-priority preemption (pointing out the key exam distinction: Cortex-M NVIC uses **0 = highest**, whereas TI-RTOS SYS/BIOS Tasks use **larger number = higher priority**).
8. **Slide 8 — FPGA LUT Playground**: Flip individual SRAM truth-table bits in a 2-input LUT to synthesize XOR/NAND/AND gates directly in reconfigurable hardware.
9. **Slide 9 — Integrated Projects & Virtual Workbench**: Drag the Virtual Potentiometer (`PE3/AIN0`) to stream live readings over `UART5`, and press `SW1` to toggle `PF3` via IRQ 30.
10. **Slide 10 — Practice Zone & Exam Mode**: Show source provenance labels (*Supplied Course Material*, *Adapted*, *Original*), instant formula feedback, and weak-topic tracking.

## Anticipated Professor Questions & Answers
- **Q: Is this compiling real ARM C code in the browser?**  
  *A: No — EmbeddedLab transparently labels Educational Execution Traces vs. Static Reference HDL and uses deterministic TypeScript hardware models verified against the TM4C123GH6PM datasheet with automated Vitest unit tests.*
- **Q: Why does Lecture 7 show two ADC formulas?**  
  *A: Lecture 7 Slide 28 uses $(V_{\text{in}}/V_{\text{ref}}) \times (2^N - 1)$ while ideal quantizer theory uses $\lfloor (V_{\text{in}}/V_{\text{ref}}) \times 2^N \rfloor$. Showing both teaches students why $V_{\text{ref}}$ maps to `4095` while step size is $V_{\text{ref}}/2^N$.*
- **Q: What if the university hall has no internet?**  
  *A: EmbeddedLab has zero CDN dependencies and ships with a local production build (`npm run preview`) plus PWA service-worker caching.*

## Offline Backup Plan
Before the presentation, run once on the presentation laptop:
```powershell
cd embedded-lab
npm run build
npm run preview
```
Open `http://localhost:4173/` in Chrome/Edge — works 100% offline with Wi-Fi disabled.
