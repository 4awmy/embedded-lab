import type { Bit } from '../core/types';

// --- SPI Simulator ---

export type SpiEdge = 'rising' | 'falling';
export type SpiBitOrder = 'MSB' | 'LSB';

export interface SpiTimelineStep {
  step: number;
  bitIndex: number; // 0..7 in transmission order
  phase: 'idle_start' | 'leading_edge' | 'trailing_edge' | 'idle_end';
  cs: Bit;
  sck: Bit;
  mosi: Bit;
  miso: Bit;
  isSamplePoint: boolean;
  isShiftPoint: boolean;
}

export interface SpiSimulationResult {
  mode: 0 | 1 | 2 | 3;
  cpol: Bit;
  cpha: Bit;
  bitOrder: SpiBitOrder;
  idleLevel: Bit;
  samplingEdge: SpiEdge;
  shiftEdge: SpiEdge;
  txByte: number;
  rxByte: number;
  txBits: Bit[];
  rxBits: Bit[];
  reconstructedTx: number;
  reconstructedRx: number;
  timeline: SpiTimelineStep[];
}

/**
 * Simulate an 8-bit full-duplex SPI transaction across all 4 clock modes (CPOL/CPHA)
 * and MSB-first or LSB-first bit ordering.
 */
export function simulateSpi(
  txByte: number,
  rxByte: number,
  cpol: 0 | 1,
  cpha: 0 | 1,
  bitOrder: SpiBitOrder = 'MSB',
): SpiSimulationResult {
  const tx = txByte & 0xff;
  const rx = rxByte & 0xff;
  const mode = ((cpol << 1) | cpha) as 0 | 1 | 2 | 3;
  const idleLevel: Bit = cpol;
  const activeLevel: Bit = (cpol ^ 1) as Bit;

  const leadingEdge: SpiEdge = cpol === 0 ? 'rising' : 'falling';
  const trailingEdge: SpiEdge = cpol === 0 ? 'falling' : 'rising';
  const samplingEdge: SpiEdge = cpha === 0 ? leadingEdge : trailingEdge;
  const shiftEdge: SpiEdge = cpha === 0 ? trailingEdge : leadingEdge;

  const txBits: Bit[] = [];
  const rxBits: Bit[] = [];
  for (let i = 0; i < 8; i++) {
    const bitPos = bitOrder === 'MSB' ? 7 - i : i;
    txBits.push(((tx >> bitPos) & 1) as Bit);
    rxBits.push(((rx >> bitPos) & 1) as Bit);
  }

  const timeline: SpiTimelineStep[] = [];
  let step = 0;

  // CS high idle before frame
  timeline.push({
    step: step++,
    bitIndex: -1,
    phase: 'idle_start',
    cs: 1,
    sck: idleLevel,
    mosi: txBits[0],
    miso: rxBits[0],
    isSamplePoint: false,
    isShiftPoint: false,
  });

  const sampledMosi: Bit[] = [];
  const sampledMiso: Bit[] = [];

  for (let i = 0; i < 8; i++) {
    const mosiBit = txBits[i];
    const misoBit = rxBits[i];

    // Leading clock edge (idle -> active)
    const sampleOnLeading = cpha === 0;
    timeline.push({
      step: step++,
      bitIndex: i,
      phase: 'leading_edge',
      cs: 0,
      sck: activeLevel,
      mosi: mosiBit,
      miso: misoBit,
      isSamplePoint: sampleOnLeading,
      isShiftPoint: !sampleOnLeading,
    });
    if (sampleOnLeading) {
      sampledMosi.push(mosiBit);
      sampledMiso.push(misoBit);
    }

    // Trailing clock edge (active -> idle)
    const sampleOnTrailing = cpha === 1;
    timeline.push({
      step: step++,
      bitIndex: i,
      phase: 'trailing_edge',
      cs: 0,
      sck: idleLevel,
      mosi: mosiBit,
      miso: misoBit,
      isSamplePoint: sampleOnTrailing,
      isShiftPoint: !sampleOnTrailing,
    });
    if (sampleOnTrailing) {
      sampledMosi.push(mosiBit);
      sampledMiso.push(misoBit);
    }
  }

  // CS returns high
  timeline.push({
    step: step++,
    bitIndex: 8,
    phase: 'idle_end',
    cs: 1,
    sck: idleLevel,
    mosi: 0,
    miso: 0,
    isSamplePoint: false,
    isShiftPoint: false,
  });

  let reconstructedTx = 0;
  let reconstructedRx = 0;
  for (let i = 0; i < 8; i++) {
    const bitPos = bitOrder === 'MSB' ? 7 - i : i;
    reconstructedTx |= sampledMosi[i] << bitPos;
    reconstructedRx |= sampledMiso[i] << bitPos;
  }

  return {
    mode,
    cpol,
    cpha,
    bitOrder,
    idleLevel,
    samplingEdge,
    shiftEdge,
    txByte: tx,
    rxByte: rx,
    txBits,
    rxBits,
    reconstructedTx,
    reconstructedRx,
    timeline,
  };
}

// --- I2C Simulator ---

export type I2cOwner = 'controller' | 'target' | 'pullup';
export type I2cSegmentKind =
  | 'IDLE'
  | 'START'
  | 'REPEATED_START'
  | 'ADDR_BIT'
  | 'RW_BIT'
  | 'ACK'
  | 'NACK'
  | 'DATA_BIT'
  | 'STOP';

export interface I2cSegment {
  index: number;
  kind: I2cSegmentKind;
  label: string;
  sda: Bit;
  scl: Bit;
  owner: I2cOwner;
  byteIndex?: number;
  bitValue?: Bit;
}

export interface I2cSimulationResult {
  address7Bit: number;
  addressByte: number;
  isRead: boolean;
  ackAddress: boolean;
  ackData: boolean;
  repeatedStart: boolean;
  bytesTransferred: number;
  abortedOnNack: boolean;
  segments: I2cSegment[];
}

/**
 * Simulate an I2C bus transaction with START, 7-bit address, R/W bit,
 * ACK/NACK handshakes, data bytes, optional Repeated START, and STOP.
 */
export function simulateI2c(
  address7Bit: number,
  isRead: boolean,
  dataBytes: number[],
  ackAddress: boolean = true,
  ackData: boolean = true,
  repeatedStart: boolean = false,
): I2cSimulationResult {
  const addr7 = address7Bit & 0x7f;
  const rwBit: Bit = isRead ? 1 : 0;
  const addressByte = ((addr7 << 1) | rwBit) & 0xff;
  const segments: I2cSegment[] = [];
  let idx = 0;

  const push = (
    kind: I2cSegmentKind,
    label: string,
    sda: Bit,
    scl: Bit,
    owner: I2cOwner,
    extra?: { byteIndex?: number; bitValue?: Bit },
  ) => {
    segments.push({ index: idx++, kind, label, sda, scl, owner, ...extra });
  };

  // Bus Idle (pulled high)
  push('IDLE', 'IDLE', 1, 1, 'pullup');
  // START: SDA falls while SCL is high
  push('START', 'S', 0, 1, 'controller');

  // 7-bit Address (MSB first: A6..A0)
  for (let b = 6; b >= 0; b--) {
    const bit = ((addr7 >> b) & 1) as Bit;
    push('ADDR_BIT', `A${b}`, bit, 1, 'controller', { bitValue: bit });
  }

  // R/W bit
  push('RW_BIT', isRead ? 'R(1)' : 'W(0)', rwBit, 1, 'controller', { bitValue: rwBit });

  // Address ACK/NACK (target pulls SDA low for ACK; pullup keeps high for NACK)
  if (ackAddress) {
    push('ACK', 'ACK', 0, 1, 'target', { bitValue: 0 });
  } else {
    push('NACK', 'NACK', 1, 1, 'pullup', { bitValue: 1 });
  }

  let bytesTransferred = 0;
  let abortedOnNack = !ackAddress;

  if (ackAddress) {
    for (let byteIdx = 0; byteIdx < dataBytes.length; byteIdx++) {
      const byteVal = dataBytes[byteIdx] & 0xff;
      const dataOwner: I2cOwner = isRead ? 'target' : 'controller';
      for (let b = 7; b >= 0; b--) {
        const bit = ((byteVal >> b) & 1) as Bit;
        push('DATA_BIT', `D${b}`, bit, 1, dataOwner, { byteIndex: byteIdx, bitValue: bit });
      }
      bytesTransferred++;

      const isLastReadByte = isRead && byteIdx === dataBytes.length - 1;
      const sendAck = ackData && !isLastReadByte;
      const ackOwner: I2cOwner = sendAck ? (isRead ? 'controller' : 'target') : 'pullup';

      if (sendAck) {
        push('ACK', 'ACK', 0, 1, ackOwner, { byteIndex: byteIdx, bitValue: 0 });
      } else {
        push('NACK', 'NACK', 1, 1, ackOwner, { byteIndex: byteIdx, bitValue: 1 });
        if (!ackData) {
          abortedOnNack = true;
          break;
        }
      }
    }
  }

  if (repeatedStart) {
    push('REPEATED_START', 'Sr', 0, 1, 'controller');
  }

  // STOP: SDA rises while SCL is high
  push('STOP', 'P', 1, 1, 'controller');

  return {
    address7Bit: addr7,
    addressByte,
    isRead,
    ackAddress,
    ackData,
    repeatedStart,
    bytesTransferred,
    abortedOnNack,
    segments,
  };
}

// --- UART Simulator ---

export type UartParity = 'none' | 'even' | 'odd';
export type UartBitKind = 'idle' | 'start' | 'data' | 'parity' | 'stop';

export interface UartBitSegment {
  index: number;
  kind: UartBitKind;
  label: string;
  level: Bit;
  startTimeSec: number;
  endTimeSec: number;
}

export interface UartSimulationResult {
  byte: number;
  baudRate: number;
  dataBits: 5 | 6 | 7 | 8;
  parity: UartParity;
  stopBits: 1 | 2;
  bitDurationSec: number;
  frameDurationSec: number;
  totalBits: number;
  parityBit: Bit | null;
  bits: UartBitSegment[];
  sysClkHz: number;
  brd: number;
  ibrd: number;
  fbrd: number;
  actualBaudRate: number;
  baudErrorPct: number;
  rxBaudRate: number;
  framingError: boolean;
}

/**
 * Simulate an asynchronous UART frame (LSB-first) and compute TM4C123GH6PM
 * UARTIBRD / UARTFBRD baud-rate divisor registers and baud-mismatch framing errors.
 */
export function simulateUart(
  byte: number,
  baudRate: number,
  dataBits: 5 | 6 | 7 | 8 = 8,
  parity: UartParity = 'none',
  stopBits: 1 | 2 = 1,
  sysClkHz: number = 16_000_000,
  rxBaudRate?: number,
): UartSimulationResult {
  const safeBaud = Math.max(1, baudRate);
  const safeRxBaud = rxBaudRate !== undefined ? Math.max(1, rxBaudRate) : safeBaud;
  const dataMask = (1 << dataBits) - 1;
  const maskedByte = byte & dataMask;

  const bitDurationSec = 1 / safeBaud;
  const parityCount = parity === 'none' ? 0 : 1;
  const totalBits = 1 + dataBits + parityCount + stopBits;
  const frameDurationSec = totalBits * bitDurationSec;

  const bits: UartBitSegment[] = [];
  let idx = 0;

  // Leading idle line state (logic HIGH)
  bits.push({
    index: idx++,
    kind: 'idle',
    label: 'IDLE',
    level: 1,
    startTimeSec: -bitDurationSec,
    endTimeSec: 0,
  });

  // Start bit (logic LOW)
  let t = 0;
  bits.push({
    index: idx++,
    kind: 'start',
    label: 'START',
    level: 0,
    startTimeSec: t,
    endTimeSec: t + bitDurationSec,
  });
  t += bitDurationSec;

  // Data bits (LSB first)
  let onesCount = 0;
  for (let b = 0; b < dataBits; b++) {
    const bitVal = ((maskedByte >> b) & 1) as Bit;
    onesCount += bitVal;
    bits.push({
      index: idx++,
      kind: 'data',
      label: `D${b}`,
      level: bitVal,
      startTimeSec: t,
      endTimeSec: t + bitDurationSec,
    });
    t += bitDurationSec;
  }

  // Optional parity bit
  let parityBit: Bit | null = null;
  if (parity !== 'none') {
    parityBit = (
      parity === 'even' ? (onesCount % 2 === 0 ? 0 : 1) : onesCount % 2 === 0 ? 1 : 0
    ) as Bit;
    bits.push({
      index: idx++,
      kind: 'parity',
      label: parity === 'even' ? 'PE' : 'PO',
      level: parityBit,
      startTimeSec: t,
      endTimeSec: t + bitDurationSec,
    });
    t += bitDurationSec;
  }

  // Stop bit(s) (logic HIGH)
  for (let s = 0; s < stopBits; s++) {
    bits.push({
      index: idx++,
      kind: 'stop',
      label: stopBits === 1 ? 'STOP' : `STOP${s + 1}`,
      level: 1,
      startTimeSec: t,
      endTimeSec: t + bitDurationSec,
    });
    t += bitDurationSec;
  }

  // TM4C123GH6PM Baud-Rate Divisor: BRD = SysClk / (16 * Baud)
  const brd = sysClkHz / (16 * safeBaud);
  const ibrd = Math.floor(brd);
  const fbrd = Math.floor((brd - ibrd) * 64 + 0.5);
  const effectiveDivisor = ibrd + fbrd / 64;
  const actualBaudRate = effectiveDivisor > 0 ? sysClkHz / (16 * effectiveDivisor) : safeBaud;
  const baudErrorPct = ((actualBaudRate - safeBaud) / safeBaud) * 100;

  // Framing error if cumulative sample-point drift across the frame reaches >= 0.5 bit time
  const rxMismatchRatio = Math.abs(safeRxBaud - safeBaud) / safeBaud;
  const framingError = rxMismatchRatio * totalBits >= 0.5;

  return {
    byte: maskedByte,
    baudRate: safeBaud,
    dataBits,
    parity,
    stopBits,
    bitDurationSec,
    frameDurationSec,
    totalBits,
    parityBit,
    bits,
    sysClkHz,
    brd,
    ibrd,
    fbrd,
    actualBaudRate,
    baudErrorPct,
    rxBaudRate: safeRxBaud,
    framingError,
  };
}
