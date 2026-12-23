# EmbeddedLab — Sources & Technical References

## 1. Primary Academic Course Material
All course content, equations, instructor code examples, and supplied practice questions originate from **CCS4207 Embedded Systems Programming**, Arab Academy for Science, Technology & Maritime Transport (AASTMT), taught by **Dr. Ehab Elsehely**:

- `Embedded_Systems_Complete_Course.md` (compiled course notes across Weeks 01–13)
- `Lectures/Week 01 - lect1.pptx`, `Week 01 - lect 1 question_portal.pdf`, `Week 01 - lect 1 answer of question.pdf`
- `Lectures/Week 02 - lect2.pptx`, `Week 02 - lect 2 questions.pdf`, `Week 02 - lect 2 answer of questions.pdf`
- `Lectures/Week 03 - lect3.pptx`, `Week 03 - lect 3 questions.pdf`, `Week 03 - lect 3 Q answer.pdf`
- `Lectures/Week 04 - lect4.pptx`, `Week 04 - lect 4 questions.pdf`
- `Lectures/Week 06 - lect 5.pdf`, `Week 06 - lect 5 questions.pdf`
- `Lectures/Week 08 - lect6.pdf`, `Week 08 - Lecture6_Assignment.pdf`
- `Lectures/Week 09 - Lecture_07_Enhanced.pptx`
- `Lectures/Week 10 - Lecture_08_notes.pptx`, `Week 10 - Lecture_08_Questions.pdf`
- `Lectures/Week 11 - Lect9_with_diagrams.pptx`
- `Lectures/Week 12 - Lect10_RTOS_Lecture_Instructor_Edition.pptx`
- `Lectures/Week 13 - Lect11_Intro_to_FPGA_Lecture.pptx`

## 2. Official Hardware & Software Technical Documentation
Hardware register addresses, pinouts, bus maps, and RTOS conventions were verified against:
- **Texas Instruments TM4C123GH6PM Microcontroller Datasheet (SPMS376E)** — GPIO APB/AHB base addresses, register offsets (`0x000`–`0x52C`), `GPIOLOCK` key (`0x4C4F434B`), ADC0/ADC1 `AIN0`–`AIN11` pinout, UART5 `IBRD`/`FBRD` equations, NVIC IRQ 30 (GPIO Port F).
- **Texas Instruments EK-TM4C123GXL Tiva C LaunchPad User's Guide (SPMU296)** — Onboard RGB LED (`PF1`/`PF2`/`PF3`), `SW1` (`PF4`), `SW2` (`PF0`), Stellaris ICDI, BoosterPack headers `J1`–`J4`.
- **ARM Cortex-M4 Technical Reference Manual (ARMv7E-M)** — 4 GB memory map regions, IBUS/DBUS/SBUS bus matrix, core registers (`R0`–`R15`, `xPSR`), NVIC priority ordering (0 = highest).
- **Texas Instruments TI-RTOS / SYS/BIOS User's Guide (SPRUEX3)** — Thread priority hierarchy (`Hwi > Swi > Task [0..31, higher number = higher priority] > Idle`), `Task_sleep`, `Semaphore_pend`/`Semaphore_post`, `BIOS_start()`.
- **Course Textbooks**: Tammy Noergaard (*Embedded Systems Architecture*), Shibu K.V. (*Introduction to Embedded Systems*), Raj Kamal (*Embedded Systems*), Daniel W. Lewis (*Fundamentals of Embedded Software with ARM Cortex-M3*).

## 3. Reference Design Inspiration
- **Computer Graphics Portal** (`https://github.com/4awmy/computer-graphics-portal`) — Inspected read-only for educational philosophy combining inline interactive visualizers with structured lecture explanations and practice exercises. EmbeddedLab is an independent, original codebase.

## 4. Visual Assets
All technical diagrams, board illustrations, waveforms, and component graphics in EmbeddedLab are **original vector SVGs** authored directly in React/TypeScript — no unlicensed third-party screenshots or proprietary UI clones are used.
