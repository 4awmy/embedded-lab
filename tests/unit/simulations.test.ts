import { describe, it, expect } from 'vitest';
import { toHex, toBin, clamp, mulberry32, formatBytesIEC } from '../../src/simulation/core/types';
import {
  convertEndianness,
  simulatePipeline,
  evaluateDeadline,
  simulateDspFilter,
} from '../../src/simulation/architecture/architectureSim';
import {
  evaluateGate,
  generateGateTruthTable,
  evaluateBooleanExpr,
  simplifyKMap,
  evaluateCircuit,
  type GateType,
} from '../../src/simulation/logic/logicSim';
import {
  GPIO_PORTF_LOCK_KEY,
  PORTF_CLOCK_BIT,
  createInitialPortF,
  unlockPF0,
  applyRegisterWrite,
  evaluatePortFPins,
} from '../../src/simulation/gpio/gpioSim';
import {
  calculateAddressSpace,
  lookupMemoryRegion,
  calculateGpioAddress,
  manipulateRegister,
} from '../../src/simulation/memory/memorySim';
import {
  computeClockTree,
  planFrequency,
  calculateAdc,
  sampleAnalogWaveform,
} from '../../src/simulation/adc/adcSim';
import {
  simulateSpi,
  simulateI2c,
  simulateUart,
} from '../../src/simulation/protocols/protocolsSim';
import {
  evaluateInterruptPipeline,
  simulateNvicSchedule,
  comparePollingVsInterrupt,
} from '../../src/simulation/interrupts/interruptSim';
import {
  simulateRtosSchedule,
  createSemaphore,
  stepSemaphore,
} from '../../src/simulation/rtos/rtosSim';
import {
  evaluateLut,
  identifyLutFunction,
  simulateDFlipFlop,
  calculateTimingSlack,
} from '../../src/simulation/fpga/fpgaSim';

describe('Core Helpers', () => {
  it('formats unsigned hex and binary strings accurately', () => {
    expect(toHex(0x12345678, 8)).toBe('0x12345678');
    expect(toHex(0xdeadbeef, 8)).toBe('0xDEADBEEF');
    expect(toHex(0x0f, 2, false)).toBe('0F');
    expect(toBin(0b10100101, 8, 4)).toBe('1010_0101');
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(formatBytesIEC(65536)).toBe('64 KiB');
    expect(formatBytesIEC(1024 * 1024)).toBe('1 MiB');
  });

  it('produces deterministic sequences from mulberry32 PRNG', () => {
    const r1 = mulberry32(12345);
    const r2 = mulberry32(12345);
    const seq1 = [r1(), r1(), r1(), r1()];
    const seq2 = [r2(), r2(), r2(), r2()];
    expect(seq1).toEqual(seq2);
    seq1.forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    });
  });
});

describe('Architecture Simulations', () => {
  it('converts 32-bit 0x12345678 to Big-Endian and Little-Endian with exact addresses', () => {
    const res = convertEndianness(0x12345678, 32, 0x20000000);
    expect(res.bigEndianBytes).toEqual([0x12, 0x34, 0x56, 0x78]);
    expect(res.littleEndianBytes).toEqual([0x78, 0x56, 0x34, 0x12]);
    expect(res.bigEndian.map((b) => b.address)).toEqual([
      0x20000000, 0x20000001, 0x20000002, 0x20000003,
    ]);
    expect(res.littleEndian[0].byteHex).toBe('0x78');
    expect(res.littleEndian[3].byteHex).toBe('0x12');
  });

  it('converts 16-bit values to Big-Endian and Little-Endian', () => {
    const res = convertEndianness(0xabcd, 16, 0x20000100);
    expect(res.bigEndianBytes).toEqual([0xab, 0xcd]);
    expect(res.littleEndianBytes).toEqual([0xcd, 0xab]);
    expect(res.bigEndian).toHaveLength(2);
    expect(res.littleEndian[1].address).toBe(0x20000101);
  });

  it('simulates 3-stage and 5-stage pipelines with and without stall', () => {
    const instrs = ['LDR R0, [R1]', 'ADD R0, R0, #1', 'STR R0, [R1]', 'BX LR'];
    const p3 = simulatePipeline(instrs);
    expect(p3.stageNames).toEqual(['Fetch', 'Decode', 'Execute']);
    expect(p3.totalCycles).toBe(6); // N + S - 1 = 4 + 3 - 1
    expect(p3.completedCount).toBe(4);

    const p3Stall = simulatePipeline(instrs, 3, 3);
    expect(p3Stall.totalCycles).toBe(7);
    expect(p3Stall.cycles[2].stalled).toBe(true);
    expect(p3Stall.completedCount).toBe(4);

    const p5 = simulatePipeline(instrs, undefined, 5);
    expect(p5.stageNames).toEqual(['Fetch', 'Decode', 'Execute', 'Memory', 'Writeback']);
    expect(p5.totalCycles).toBe(8); // 4 + 5 - 1
  });

  it('evaluates hard and soft real-time deadlines and slack', () => {
    const ok = evaluateDeadline(2, 5, 10, 'hard');
    expect(ok.completionTime).toBe(7);
    expect(ok.responseTime).toBe(5);
    expect(ok.slack).toBe(3);
    expect(ok.met).toBe(true);
    expect(ok.severity).toBe('ok');

    const hardMiss = evaluateDeadline(2, 9, 10, 'hard');
    expect(hardMiss.slack).toBe(-1);
    expect(hardMiss.met).toBe(false);
    expect(hardMiss.severity).toBe('catastrophic');

    const softMiss = evaluateDeadline(2, 9, 10, 'soft');
    expect(softMiss.met).toBe(false);
    expect(softMiss.severity).toBe('degraded');
  });

  it('filters noisy sinusoidal signals deterministically with moving average DSP', () => {
    const dsp1 = simulateDspFilter(5, 0.4, 200, 5, 99);
    const dsp2 = simulateDspFilter(5, 0.4, 200, 5, 99);
    expect(dsp1.samples).toEqual(dsp2.samples);
    expect(dsp1.filteredRmsError).toBeLessThan(dsp1.noisyRmsError);
  });
});

describe('Logic Gates, Boolean Expressions, K-Map & Circuits', () => {
  it('evaluates all 7 logic gates across every input combination', () => {
    const expected: Record<GateType, number[]> = {
      NOT: [1, 0],
      AND: [0, 0, 0, 1],
      OR: [0, 1, 1, 1],
      NAND: [1, 1, 1, 0],
      NOR: [1, 0, 0, 0],
      XOR: [0, 1, 1, 0],
      XNOR: [1, 0, 0, 1],
    };

    (Object.keys(expected) as GateType[]).forEach((gate) => {
      const table = generateGateTruthTable(gate);
      expect(table.map((r) => r.output)).toEqual(expected[gate]);
    });

    expect(evaluateGate('AND', [1, 1, 1])).toBe(1);
    expect(evaluateGate('AND', [1, 0, 1])).toBe(0);
  });

  it('parses and evaluates arbitrary Boolean expressions', () => {
    expect(evaluateBooleanExpr('!(A & B) | (C ^ D)', { A: 1, B: 1, C: 1, D: 0 })).toBe(1);
    expect(evaluateBooleanExpr('!(A & B) | (C ^ D)', { A: 1, B: 1, C: 1, D: 1 })).toBe(0);
    expect(evaluateBooleanExpr("A'B + AB'", { A: 1, B: 0 })).toBe(1);
    expect(evaluateBooleanExpr("A'B + AB'", { A: 1, B: 1 })).toBe(0);
  });

  it('simplifies 2-, 3-, and 4-variable K-Maps and verifies truth-table equivalence', () => {
    // 2-var: m(1, 3) => B
    const k2 = simplifyKMap(2, [1, 3]);
    expect(k2.verifiedEquivalent).toBe(true);
    expect(k2.expression).toBe('B');

    // 3-var: m(0, 2, 4, 6) => C'
    const k3 = simplifyKMap(3, [0, 2, 4, 6]);
    expect(k3.verifiedEquivalent).toBe(true);
    expect(k3.expression).toBe("C'");

    // 4-var: m(0, 1, 2, 3, 8, 9, 10, 11) => B'
    const k4 = simplifyKMap(4, [0, 1, 2, 3, 8, 9, 10, 11]);
    expect(k4.verifiedEquivalent).toBe(true);
    expect(k4.expression).toBe("B'");

    // 4-var with don't cares
    const k4dc = simplifyKMap(4, [0, 2, 5, 7, 8, 10, 13, 15], [1, 4]);
    expect(k4dc.verifiedEquivalent).toBe(true);

    // Edge cases: empty (0) and tautology (1)
    expect(simplifyKMap(2, []).expression).toBe('0');
    expect(simplifyKMap(2, [0, 1, 2, 3]).expression).toBe('1');
  });

  it('evaluates combinational DAG circuits, detecting cycles and unconnected inputs', () => {
    const dag = evaluateCircuit(
      [
        { id: 'A', type: 'INPUT', value: 1 },
        { id: 'B', type: 'INPUT', value: 0 },
        { id: 'G1', type: 'XOR' },
        { id: 'G2', type: 'NOT' },
        { id: 'OUT', type: 'OUTPUT' },
      ],
      [
        { id: 'e1', from: 'A', to: 'G1', toPort: 0 },
        { id: 'e2', from: 'B', to: 'G1', toPort: 1 },
        { id: 'e3', from: 'G1', to: 'G2', toPort: 0 },
        { id: 'e4', from: 'G2', to: 'OUT', toPort: 0 },
      ],
    );
    expect(dag.hasCycle).toBe(false);
    expect(dag.unconnectedInputs).toEqual([]);
    expect(dag.outputs['OUT']).toBe(0); // !(1 ^ 0) = 0

    // Cycle detection
    const cyclic = evaluateCircuit(
      [
        { id: 'N1', type: 'NOT' },
        { id: 'N2', type: 'NOT' },
      ],
      [
        { id: 'c1', from: 'N1', to: 'N2' },
        { id: 'c2', from: 'N2', to: 'N1' },
      ],
    );
    expect(cyclic.hasCycle).toBe(true);
    expect(cyclic.cycleNodes).toEqual(['N1', 'N2']);

    // Unconnected input detection
    const unconnected = evaluateCircuit(
      [
        { id: 'A', type: 'INPUT', value: 1 },
        { id: 'G1', type: 'AND' },
      ],
      [{ id: 'e1', from: 'A', to: 'G1' }],
    );
    expect(unconnected.unconnectedInputs).toContain('G1');
  });
});

describe('TM4C123GH6PM GPIO Port F Simulation', () => {
  it('blocks register writes when Port F clock is disabled', () => {
    const initial = createInitialPortF();
    const evalInit = evaluatePortFPins(initial);
    expect(evalInit.clockEnabled).toBe(false);
    expect(evalInit.fault).not.toBeNull();

    const writeAttempt = applyRegisterWrite(initial, 'dir', 'set', 0x0e);
    expect(writeAttempt.applied).toBe(false);
    expect(writeAttempt.fault).toContain('BusFault');
    expect(writeAttempt.state.dir).toBe(0x00);
  });

  it('enforces PF0 lock protection until GPIOLOCK=0x4C4F434B and GPIOCR bit 0 set', () => {
    let state = createInitialPortF();
    state = applyRegisterWrite(state, 'rcgcgpio', 'set', PORTF_CLOCK_BIT).state;

    // Attempt to enable DEN on PF0 while locked
    const blockedDen = applyRegisterWrite(state, 'den', 'set', 0x01);
    expect(blockedDen.applied).toBe(false);
    expect(blockedDen.blockedBits).toBe(0x01);
    expect(blockedDen.state.den & 0x01).toBe(0);

    // Attempt to write CR while GPIOLOCK is locked
    const blockedCr = applyRegisterWrite(state, 'cr', 'set', 0x01);
    expect(blockedCr.applied).toBe(false);

    // Unlock via register write
    state = applyRegisterWrite(state, 'lock', 'assign', GPIO_PORTF_LOCK_KEY).state;
    expect(state.lock).toBe(0);
    state = applyRegisterWrite(state, 'cr', 'set', 0x01).state;
    expect(state.cr & 0x01).toBe(1);

    // Now DEN and PUR on PF0 succeed
    const okDen = applyRegisterWrite(state, 'den', 'set', 0x01);
    expect(okDen.applied).toBe(true);
    expect(okDen.state.den & 0x01).toBe(1);

    // Also verify unlockPF0 helper
    const unlocked = unlockPF0(createInitialPortF());
    expect(unlocked.lock).toBe(0);
    expect(unlocked.cr & 0x01).toBe(1);
  });

  it('evaluates RGB LEDs, active-low switches, and GPIODATA masking accurately', () => {
    let state = createInitialPortF();
    state = applyRegisterWrite(state, 'rcgcgpio', 'set', PORTF_CLOCK_BIT).state;
    state = unlockPF0(state);
    state = applyRegisterWrite(state, 'dir', 'assign', 0x0e).state; // PF1-PF3 output, PF0/PF4 input
    state = applyRegisterWrite(state, 'pur', 'assign', 0x11).state; // Pull-up on SW1 & SW2
    state = applyRegisterWrite(state, 'den', 'assign', 0x1f).state; // Digital enable all 5 pins

    // Write Red + Blue = Magenta (PF1 | PF2 = 0x06)
    state = applyRegisterWrite(state, 'data', 'assign', 0x06).state;
    let ev = evaluatePortFPins(state);
    expect(ev.leds.red).toBe(true);
    expect(ev.leds.blue).toBe(true);
    expect(ev.leds.green).toBe(false);
    expect(ev.leds.colorName).toBe('Magenta');

    // Masked write touching ONLY PF3 (mask = 0x08) preserves PF1 & PF2
    state = applyRegisterWrite(state, 'data', 'assign', 0x08, 0x08).state;
    ev = evaluatePortFPins(state);
    expect(ev.leds.colorName).toBe('White');

    // Press SW1 (PF4 active-low)
    state = { ...state, sw1Pressed: true };
    ev = evaluatePortFPins(state);
    expect(ev.pins[4].logicLevel).toBe(0);
    expect(ev.pins[4].active).toBe(true);
    expect(ev.pins[0].logicLevel).toBe(1);
    expect(ev.pins[0].active).toBe(false);
  });
});

describe('Memory Mapping & Bit Manipulation', () => {
  it('calculates address space 2^n locations and byte capacity', () => {
    const space16 = calculateAddressSpace(16, 1);
    expect(space16.locations).toBe(65536);
    expect(space16.totalBytes).toBe(65536);
    expect(space16.formattedSize).toBe('64 KiB');

    const space32 = calculateAddressSpace(32, 1);
    expect(space32.locations).toBe(4294967296);
    expect(space32.formattedSize).toBe('4 GiB');
  });

  it('maps addresses to verified ARM Cortex-M4 memory regions', () => {
    expect(lookupMemoryRegion(0x00000000).id).toBe('code');
    expect(lookupMemoryRegion(0x20001000).id).toBe('sram');
    expect(lookupMemoryRegion(0x400253fc).id).toBe('peripherals');
    expect(lookupMemoryRegion(0x60000000).id).toBe('external_ram');
    expect(lookupMemoryRegion(0xa0000000).id).toBe('external_device');
    expect(lookupMemoryRegion(0xe000e100).id).toBe('ppb');
  });

  it('calculates verified TM4C123GH6PM APB and AHB GPIO addresses', () => {
    expect(calculateGpioAddress('F', 'APB', 'GPIODIR').address).toBe(0x40025400);
    expect(calculateGpioAddress('F', 'APB', 'GPIODEN').address).toBe(0x4002551c);
    expect(calculateGpioAddress('F', 'APB', 'GPIOLOCK').address).toBe(0x40025520);
    expect(calculateGpioAddress('F', 'APB', 'GPIOCR').address).toBe(0x40025524);
    expect(calculateGpioAddress('A', 'APB', 'GPIODATA').address).toBe(0x40004000);
    expect(calculateGpioAddress('F', 'AHB', 'GPIODIR').address).toBe(0x4005d400);
    expect(calculateGpioAddress('A', 'AHB', 'GPIOPCTL').address).toBe(0x4005852c);
  });

  it('performs 32-bit register bit manipulations and generates exact C expressions', () => {
    const s1 = manipulateRegister(0x00, 'set', 0x0e, 'GPIO_PORTF_DIR_R');
    expect(s1.nextValue).toBe(0x0e);
    expect(s1.cExpression).toBe('GPIO_PORTF_DIR_R |= 0x0E;');

    const s2 = manipulateRegister(0x0f, 'clear', 0x02, 'REG');
    expect(s2.nextValue).toBe(0x0d);
    expect(s2.cExpression).toBe('REG &= ~0x02;');

    const s3 = manipulateRegister(0x05, 'toggle', 0x03, 'REG');
    expect(s3.nextValue).toBe(0x06);
    expect(s3.cExpression).toBe('REG ^= 0x03;');
  });
});

describe('Clock Tree, ADC & Waveform Sampling', () => {
  it('computes clock tree frequencies and finds optimal divider', () => {
    const tree = computeClockTree(80_000_000, 2, 4, 8);
    expect(tree.mainClockHz).toBe(40_000_000);
    expect(tree.subClockHz).toBe(10_000_000);
    expect(tree.auxClockHz).toBe(10_000_000);

    const plan = planFrequency(16_000_000, 80_000_000, [1, 2, 4, 5, 8, 10]);
    expect(plan.bestDivider).toBe(5);
    expect(plan.achievedHz).toBe(16_000_000);
    expect(plan.exact).toBe(true);
  });

  it('computes ADC conversion for 0V, midscale, full-scale, clipping, and multiple resolutions', () => {
    // 12-bit, 3.3V
    const zero = calculateAdc(0, 3.3, 12);
    expect(zero.levels).toBe(4096);
    expect(zero.maxCode).toBe(4095);
    expect(zero.idealFloorCode).toBe(0);
    expect(zero.instructorScaledCode).toBe(0);
    expect(zero.clipped).toBe(false);

    const mid = calculateAdc(1.65, 3.3, 12);
    expect(mid.idealFloorCode).toBe(2048);
    expect(mid.instructorScaledCode).toBe(2048);
    expect(mid.maxQuantizationErrorV).toBeCloseTo(3.3 / 4096 / 2, 8);

    const full = calculateAdc(3.3, 3.3, 12);
    expect(full.idealFloorCode).toBe(4095);
    expect(full.instructorScaledCode).toBe(4095);
    expect(full.clipped).toBe(false);

    // Clipping above Vref and below 0V
    const over = calculateAdc(5.0, 3.3, 12);
    expect(over.clipped).toBe(true);
    expect(over.idealFloorCode).toBe(4095);
    expect(over.instructorScaledCode).toBe(4095);

    const under = calculateAdc(-0.5, 3.3, 12);
    expect(under.clipped).toBe(true);
    expect(under.idealFloorCode).toBe(0);

    // 8-bit, 5.0V
    const adc8 = calculateAdc(2.5, 5.0, 8);
    expect(adc8.levels).toBe(256);
    expect(adc8.idealFloorCode).toBe(128);
    expect(adc8.instructorScaledCode).toBe(128);
    expect(adc8.idealBinary).toBe('10000000');
  });

  it('detects Nyquist aliasing in analog waveform sampling', () => {
    const clean = sampleAnalogWaveform(100, 1.0, 1.65, 1000, 12, 3.3, 0.02);
    expect(clean.nyquistHz).toBe(500);
    expect(clean.isAliased).toBe(false);
    expect(clean.aliasedFreqHz).toBeCloseTo(100, 5);

    const aliased = sampleAnalogWaveform(800, 1.0, 1.65, 1000, 12, 3.3, 0.02);
    expect(aliased.isAliased).toBe(true);
    expect(aliased.aliasedFreqHz).toBeCloseTo(200, 5);
  });
});

describe('Serial Protocols (SPI, I2C, UART)', () => {
  it('simulates all 4 SPI modes with correct idle level, sampling edges, and byte reconstruction', () => {
    const expectedModes: Array<{
      cpol: 0 | 1;
      cpha: 0 | 1;
      mode: number;
      idle: 0 | 1;
      sample: 'rising' | 'falling';
    }> = [
      { cpol: 0, cpha: 0, mode: 0, idle: 0, sample: 'rising' },
      { cpol: 0, cpha: 1, mode: 1, idle: 0, sample: 'falling' },
      { cpol: 1, cpha: 0, mode: 2, idle: 1, sample: 'falling' },
      { cpol: 1, cpha: 1, mode: 3, idle: 1, sample: 'rising' },
    ];

    for (const cfg of expectedModes) {
      const resMsb = simulateSpi(0xa5, 0x3c, cfg.cpol, cfg.cpha, 'MSB');
      expect(resMsb.mode).toBe(cfg.mode);
      expect(resMsb.idleLevel).toBe(cfg.idle);
      expect(resMsb.samplingEdge).toBe(cfg.sample);
      expect(resMsb.reconstructedTx).toBe(0xa5);
      expect(resMsb.reconstructedRx).toBe(0x3c);

      const resLsb = simulateSpi(0xa5, 0x3c, cfg.cpol, cfg.cpha, 'LSB');
      expect(resLsb.reconstructedTx).toBe(0xa5);
      expect(resLsb.reconstructedRx).toBe(0x3c);
    }
  });

  it('simulates I2C START, 7-bit address, R/W, ACK, NACK, and Repeated START', () => {
    const writeOk = simulateI2c(0x50, false, [0x12, 0x34], true, true, false);
    expect(writeOk.addressByte).toBe(0xa0); // (0x50 << 1) | 0
    expect(writeOk.bytesTransferred).toBe(2);
    expect(writeOk.abortedOnNack).toBe(false);
    expect(writeOk.segments.some((s) => s.kind === 'START')).toBe(true);
    expect(writeOk.segments.some((s) => s.kind === 'STOP')).toBe(true);

    const addrNack = simulateI2c(0x50, false, [0x12], false, true, false);
    expect(addrNack.bytesTransferred).toBe(0);
    expect(addrNack.abortedOnNack).toBe(true);
    expect(addrNack.segments.some((s) => s.kind === 'NACK' && s.owner === 'pullup')).toBe(true);

    const repStart = simulateI2c(0x68, true, [0x55], true, true, true);
    expect(repStart.addressByte).toBe(0xd1); // (0x68 << 1) | 1
    expect(repStart.segments.some((s) => s.kind === 'REPEATED_START')).toBe(true);
  });

  it('simulates UART 9600 8N1 timing, parity, TM4C123 IBRD/FBRD, and framing error', () => {
    const u = simulateUart(0x41, 9600, 8, 'none', 1, 16_000_000);
    expect(u.totalBits).toBe(10);
    expect(u.frameDurationSec).toBeCloseTo(10 / 9600, 6); // ~1.0417 ms
    expect(u.ibrd).toBe(104);
    expect(u.fbrd).toBe(11);
    expect(u.framingError).toBe(false);

    // 0x41 = 0b01000001 has two 1s -> even parity = 0, odd parity = 1
    const uEven = simulateUart(0x41, 9600, 8, 'even', 1);
    expect(uEven.parityBit).toBe(0);
    expect(uEven.totalBits).toBe(11);

    const uOdd = simulateUart(0x41, 9600, 8, 'odd', 1);
    expect(uOdd.parityBit).toBe(1);

    // Large RX baud mismatch triggers framing error
    const uMismatch = simulateUart(0x41, 9600, 8, 'none', 1, 16_000_000, 11520);
    expect(uMismatch.framingError).toBe(true);
  });
});

describe('Interrupts & Cortex-M NVIC Nesting', () => {
  it('evaluates interrupt pipeline stages including masking, NVIC disable, and ICR infinite re-fire', () => {
    const base = {
      eventOccurred: true,
      clockEnabled: true,
      pinConfigured: true,
      edgeMatch: true,
      maskedInPeripheral: false,
      nvicEnabled: true,
      icrCleared: true,
    };

    const serviced = evaluateInterruptPipeline(base);
    expect(serviced.status).toBe('serviced');
    expect(serviced.isrExecuted).toBe(true);
    expect(serviced.infiniteRefire).toBe(false);

    const masked = evaluateInterruptPipeline({ ...base, maskedInPeripheral: true });
    expect(masked.status).toBe('blocked');
    expect(masked.blockedAt).toBe('peripheral_mask');
    expect(masked.risPending).toBe(true);
    expect(masked.misAsserted).toBe(false);

    const nvicOff = evaluateInterruptPipeline({ ...base, nvicEnabled: false });
    expect(nvicOff.status).toBe('blocked');
    expect(nvicOff.blockedAt).toBe('nvic');
    expect(nvicOff.misAsserted).toBe(true);
    expect(nvicOff.isrExecuted).toBe(false);

    const refire = evaluateInterruptPipeline({ ...base, icrCleared: false });
    expect(refire.status).toBe('infinite_refire');
    expect(refire.isrExecuted).toBe(true);
    expect(refire.infiniteRefire).toBe(true);
  });

  it('simulates Cortex-M NVIC preemption where lower priority number preempts higher number', () => {
    const res = simulateNvicSchedule([
      { id: 'IRQ_LOW', name: 'UART0', arrival: 0, duration: 4, priority: 3 },
      { id: 'IRQ_HIGH', name: 'Timer0', arrival: 1, duration: 2, priority: 1 },
    ]);
    expect(res.preemptions).toBe(1);
    expect(res.maxNestingDepth).toBe(2);
    // Tick 0: IRQ_LOW, Ticks 1-2: IRQ_HIGH preempts, Ticks 3-5: IRQ_LOW finishes
    expect(res.timeline.map((t) => t.activeIrqId)).toEqual([
      'IRQ_LOW',
      'IRQ_HIGH',
      'IRQ_HIGH',
      'IRQ_LOW',
      'IRQ_LOW',
      'IRQ_LOW',
    ]);
  });

  it('compares polling vs interrupt response latency', () => {
    const cmp = comparePollingVsInterrupt(1.2, 5, 0.05, 0.5);
    expect(cmp.pollingDetectedAt).toBe(5);
    expect(cmp.pollingDetectionLatency).toBeCloseTo(3.8, 5);
    expect(cmp.interruptDetectionLatency).toBeCloseTo(0.05, 5);
    expect(cmp.winner).toBe('interrupt');
  });
});

describe('SYS/BIOS RTOS Scheduler & Semaphores', () => {
  it('preempts using SYS/BIOS convention (larger priority number = higher priority) and runs Idle', () => {
    const sched = simulateRtosSchedule(
      [
        { id: 'T1', name: 'LowTask', priority: 2, arrival: 0, execution: 4, deadline: 10 },
        { id: 'T2', name: 'HighTask', priority: 5, arrival: 1, execution: 2, deadline: 5 },
      ],
      8,
    );
    expect(sched.preemptions).toBe(1);
    expect(sched.timeline.map((t) => t.activeTaskId)).toEqual([
      'T1',
      'T2',
      'T2',
      'T1',
      'T1',
      'T1',
      'IDLE',
      'IDLE',
    ]);
    expect(sched.idleTicks).toBe(2);
    const t2 = sched.metrics.find((m) => m.id === 'T2')!;
    expect(t2.completionTime).toBe(3);
    expect(t2.deadlineMissed).toBe(false);
  });

  it('breaks priority ties deterministically by task ID and supports blocking/unblocking', () => {
    const tie = simulateRtosSchedule(
      [
        { id: 'B_TASK', name: 'B', priority: 3, arrival: 0, execution: 2 },
        { id: 'A_TASK', name: 'A', priority: 3, arrival: 0, execution: 2 },
      ],
      4,
    );
    expect(tie.timeline.map((t) => t.activeTaskId)).toEqual([
      'A_TASK',
      'A_TASK',
      'B_TASK',
      'B_TASK',
    ]);

    const blocked = simulateRtosSchedule(
      [
        {
          id: 'T_HIGH',
          name: 'High',
          priority: 10,
          arrival: 0,
          execution: 2,
          blockAtExecTick: 1,
          unblockAtTime: 3,
        },
        { id: 'T_LOW', name: 'Low', priority: 2, arrival: 0, execution: 3 },
      ],
      5,
    );
    expect(blocked.timeline.map((t) => t.activeTaskId)).toEqual([
      'T_HIGH',
      'T_LOW',
      'T_LOW',
      'T_HIGH',
      'T_LOW',
    ]);
  });

  it('simulates binary and counting semaphore pend/post blocking and unblocking', () => {
    let sem = createSemaphore('binary', 1);
    const r1 = stepSemaphore(sem, { type: 'pend', taskId: 'T1' });
    expect(r1.outcome).toBe('acquired');
    expect(r1.state.count).toBe(0);
    sem = r1.state;

    const r2 = stepSemaphore(sem, { type: 'pend', taskId: 'T2' });
    expect(r2.outcome).toBe('blocked');
    expect(r2.state.waitQueue).toEqual(['T2']);
    sem = r2.state;

    const r3 = stepSemaphore(sem, { type: 'post', taskId: 'T1' });
    expect(r3.outcome).toBe('unblocked');
    expect(r3.unblockedTaskId).toBe('T2');
    expect(r3.state.waitQueue).toEqual([]);
  });
});

describe('FPGA LUT, D Flip-Flop & Static Timing Analysis', () => {
  it('evaluates LUT truth tables and identifies 2-input Boolean functions', () => {
    const xorTable: (0 | 1)[] = [0, 1, 1, 0];
    expect(identifyLutFunction(xorTable)).toBe('XOR');
    expect(evaluateLut([0, 0], xorTable).output).toBe(0);
    expect(evaluateLut([0, 1], xorTable).output).toBe(1);
    expect(evaluateLut([1, 0], xorTable).output).toBe(1);
    expect(evaluateLut([1, 1], xorTable).output).toBe(0);

    const andTable: (0 | 1)[] = [0, 0, 0, 1];
    expect(evaluateLut([1, 1], andTable).functionName).toBe('AND');
  });

  it('simulates rising-edge D Flip-Flop with reset', () => {
    const sim = simulateDFlipFlop(5, [1, 0, 1, 1, 1], [0, 0, 0, 1, 0]);
    expect(sim.qSequence).toEqual([1, 0, 1, 0, 1]);
    expect(sim.finalQ).toBe(1);
  });

  it('calculates positive and negative Static Timing Analysis (STA) slack', () => {
    const pass = calculateTimingSlack(10, 7.5);
    expect(pass.slackNs).toBeCloseTo(2.5, 5);
    expect(pass.met).toBe(true);
    expect(pass.status).toBe('PASS');

    const fail = calculateTimingSlack(10, 12.2);
    expect(fail.slackNs).toBeCloseTo(-2.2, 5);
    expect(fail.met).toBe(false);
    expect(fail.status).toBe('TIMING_VIOLATION');
  });
});
