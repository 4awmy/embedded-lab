import type { Bit } from '../core/types';

export const GPIO_PORTF_LOCK_KEY = 0x4c4f434b;
export const PORTF_CLOCK_BIT = 0x20; // Bit 5 of SYSCTL_RCGCGPIO_R
export const PORTF_PIN_MASK = 0x1f; // PF0..PF4

export interface GpioPortFState {
  rcgcgpio: number; // SYSCTL_RCGCGPIO_R (bit 5 = Port F clock)
  lock: number; // GPIO_PORTF_LOCK_R (0 = unlocked, 1 = locked)
  cr: number; // GPIO_PORTF_CR_R (bit 0 = PF0 commit; bits 1..4 default 1)
  dir: number; // GPIO_PORTF_DIR_R (0 = input, 1 = output)
  afsel: number; // GPIO_PORTF_AFSEL_R (0 = GPIO, 1 = alternate function)
  pur: number; // GPIO_PORTF_PUR_R (pull-up enable)
  pdr: number; // GPIO_PORTF_PDR_R (pull-down enable)
  den: number; // GPIO_PORTF_DEN_R (digital enable)
  data: number; // GPIO_PORTF_DATA_R (output latch for output pins)
  sw1Pressed: boolean; // PF4 active-low switch
  sw2Pressed: boolean; // PF0 active-low switch
}

export type GpioRegisterName =
  | 'rcgcgpio'
  | 'lock'
  | 'cr'
  | 'dir'
  | 'afsel'
  | 'pur'
  | 'pdr'
  | 'den'
  | 'data';

export type GpioWriteOp = 'set' | 'clear' | 'toggle' | 'assign';

export interface GpioWriteResult {
  state: GpioPortFState;
  applied: boolean;
  fault: string | null;
  blockedBits: number;
}

export interface PortFPinStatus {
  pin: number;
  name: 'PF0' | 'PF1' | 'PF2' | 'PF3' | 'PF4';
  peripheral: string;
  direction: 'INPUT' | 'OUTPUT';
  digitalEnabled: boolean;
  alternateFunction: boolean;
  pullUp: boolean;
  pullDown: boolean;
  locked: boolean;
  logicLevel: Bit | null;
  active: boolean;
}

export interface PortFLedState {
  red: boolean;
  blue: boolean;
  green: boolean;
  colorName: string;
  hexColor: string;
}

export interface PortFEvaluation {
  clockEnabled: boolean;
  pf0Unlocked: boolean;
  pf0Committed: boolean;
  fault: string | null;
  pins: PortFPinStatus[];
  leds: PortFLedState;
  effectiveData: number;
}

/**
 * Create the hardware reset state of TM4C123GH6PM GPIO Port F.
 * Clock is disabled, GPIOLOCK is locked (1), PF0 is protected (CR bit 0 = 0),
 * while PF1..PF4 are uncommitted-free (CR bits 1..4 = 1).
 */
export function createInitialPortF(): GpioPortFState {
  return {
    rcgcgpio: 0x00,
    lock: 1,
    cr: 0x1e,
    dir: 0x00,
    afsel: 0x00,
    pur: 0x00,
    pdr: 0x00,
    den: 0x00,
    data: 0x00,
    sw1Pressed: false,
    sw2Pressed: false,
  };
}

/**
 * Unlock GPIOLOCK with 0x4C4F434B and commit PF0 in GPIOCR.
 */
export function unlockPF0(state: GpioPortFState): GpioPortFState {
  return {
    ...state,
    lock: 0,
    cr: (state.cr | 0x01) & PORTF_PIN_MASK,
  };
}

function computeBitOp(current: number, op: GpioWriteOp, value: number): number {
  switch (op) {
    case 'set':
      return (current | value) >>> 0;
    case 'clear':
      return (current & ~value) >>> 0;
    case 'toggle':
      return (current ^ value) >>> 0;
    case 'assign':
      return value >>> 0;
  }
}

/**
 * Apply a register write to TM4C123GH6PM GPIO Port F, enforcing:
 * - RCGCGPIO bit 5 clock gate (BusFault if clock disabled for Port F registers)
 * - GPIOLOCK / GPIOCR protection on PF0 for AFSEL, PUR, PDR, DEN
 * - Optional byte-masking on GPIODATA (writeMask defaults to 0x1F)
 */
export function applyRegisterWrite(
  state: GpioPortFState,
  reg: GpioRegisterName,
  op: GpioWriteOp,
  value: number,
  writeMask: number = PORTF_PIN_MASK,
): GpioWriteResult {
  const next: GpioPortFState = { ...state };

  if (reg === 'rcgcgpio') {
    next.rcgcgpio = computeBitOp(state.rcgcgpio, op, value) & 0x3f;
    return { state: next, applied: true, fault: null, blockedBits: 0 };
  }

  const clockEnabled = (state.rcgcgpio & PORTF_CLOCK_BIT) !== 0;
  if (!clockEnabled) {
    return {
      state: next,
      applied: false,
      fault: 'BusFault: GPIO Port F clock is disabled (SYSCTL_RCGCGPIO_R bit 5 is 0).',
      blockedBits: PORTF_PIN_MASK,
    };
  }

  if (reg === 'lock') {
    const written = computeBitOp(state.lock, op, value);
    next.lock = written === GPIO_PORTF_LOCK_KEY ? 0 : 1;
    return { state: next, applied: true, fault: null, blockedBits: 0 };
  }

  if (reg === 'cr') {
    if (state.lock !== 0) {
      return {
        state: next,
        applied: false,
        fault: 'Write ignored: GPIOLOCK is locked. Write 0x4C4F434B to GPIOLOCK before modifying GPIOCR.',
        blockedBits: PORTF_PIN_MASK,
      };
    }
    next.cr = computeBitOp(state.cr, op, value) & PORTF_PIN_MASK;
    return { state: next, applied: true, fault: null, blockedBits: 0 };
  }

  // Protected registers on TM4C123: AFSEL, PUR, PDR, DEN require GPIOCR bit = 1
  const crProtectedRegs: GpioRegisterName[] = ['afsel', 'pur', 'pdr', 'den'];
  if (crProtectedRegs.includes(reg)) {
    const desired = computeBitOp(state[reg], op, value) & PORTF_PIN_MASK;
    const allowedMask = state.cr & PORTF_PIN_MASK;
    const blockedBits = (desired ^ state[reg]) & ~allowedMask & PORTF_PIN_MASK;
    next[reg] = (state[reg] & ~allowedMask) | (desired & allowedMask);
    return {
      state: next,
      applied: blockedBits === 0,
      fault:
        blockedBits !== 0
          ? `PF0 write blocked: GPIOCR bit 0 is 0. Unlock GPIOLOCK (0x4C4F434B) and set GPIOCR |= 0x01 first.`
          : null,
      blockedBits,
    };
  }

  if (reg === 'dir') {
    next.dir = computeBitOp(state.dir, op, value) & PORTF_PIN_MASK;
    return { state: next, applied: true, fault: null, blockedBits: 0 };
  }

  // reg === 'data' with optional address-bit masking (bits [9:2] of offset -> 5-bit pin mask)
  const mask = writeMask & PORTF_PIN_MASK;
  const desired = computeBitOp(state.data, op, value) & PORTF_PIN_MASK;
  next.data = (state.data & ~mask) | (desired & mask);
  return { state: next, applied: true, fault: null, blockedBits: 0 };
}

function getLedColor(red: boolean, blue: boolean, green: boolean): { colorName: string; hexColor: string } {
  const code = (red ? 4 : 0) | (green ? 2 : 0) | (blue ? 1 : 0);
  switch (code) {
    case 0:
      return { colorName: 'Off', hexColor: '#1e293b' };
    case 1:
      return { colorName: 'Blue', hexColor: '#3b82f6' };
    case 2:
      return { colorName: 'Green', hexColor: '#22c55e' };
    case 3:
      return { colorName: 'Cyan', hexColor: '#06b6d4' };
    case 4:
      return { colorName: 'Red', hexColor: '#ef4444' };
    case 5:
      return { colorName: 'Magenta', hexColor: '#d946ef' };
    case 6:
      return { colorName: 'Yellow', hexColor: '#eab308' };
    case 7:
      return { colorName: 'White', hexColor: '#f8fafc' };
    default:
      return { colorName: 'Off', hexColor: '#1e293b' };
  }
}

const PIN_METADATA: Array<{ pin: number; name: PortFPinStatus['name']; peripheral: string }> = [
  { pin: 0, name: 'PF0', peripheral: 'SW2 (Active-Low)' },
  { pin: 1, name: 'PF1', peripheral: 'Red LED' },
  { pin: 2, name: 'PF2', peripheral: 'Blue LED' },
  { pin: 3, name: 'PF3', peripheral: 'Green LED' },
  { pin: 4, name: 'PF4', peripheral: 'SW1 (Active-Low)' },
];

/**
 * Evaluate the live hardware state of all 5 TM4C123 LaunchPad Port F pins and the RGB LED.
 */
export function evaluatePortFPins(state: GpioPortFState): PortFEvaluation {
  const clockEnabled = (state.rcgcgpio & PORTF_CLOCK_BIT) !== 0;
  const pf0Unlocked = state.lock === 0;
  const pf0Committed = (state.cr & 0x01) !== 0;

  let effectiveData = 0;
  const pins: PortFPinStatus[] = PIN_METADATA.map(({ pin, name, peripheral }) => {
    const bitMask = 1 << pin;
    const isOutput = (state.dir & bitMask) !== 0;
    const den = (state.den & bitMask) !== 0;
    const afsel = (state.afsel & bitMask) !== 0;
    const pur = (state.pur & bitMask) !== 0;
    const pdr = (state.pdr & bitMask) !== 0;
    const locked = pin === 0 && !pf0Committed;

    let logicLevel: Bit | null = null;
    if (clockEnabled && den && !afsel) {
      if (isOutput) {
        logicLevel = ((state.data & bitMask) !== 0 ? 1 : 0) as Bit;
      } else {
        // Input pin: switches are active-low (pull to GND when pressed)
        if (pin === 0) {
          logicLevel = state.sw2Pressed ? 0 : pur ? 1 : pdr ? 0 : null;
        } else if (pin === 4) {
          logicLevel = state.sw1Pressed ? 0 : pur ? 1 : pdr ? 0 : null;
        } else {
          logicLevel = pur ? 1 : pdr ? 0 : 0;
        }
      }
    }

    if (logicLevel === 1) {
      effectiveData |= bitMask;
    }

    const active =
      pin === 0 || pin === 4
        ? logicLevel === 0 && den && !isOutput && clockEnabled
        : logicLevel === 1 && isOutput && den && !afsel && clockEnabled;

    return {
      pin,
      name,
      peripheral,
      direction: isOutput ? 'OUTPUT' : 'INPUT',
      digitalEnabled: den,
      alternateFunction: afsel,
      pullUp: pur,
      pullDown: pdr,
      locked,
      logicLevel,
      active,
    };
  });

  const red = pins[1].active;
  const blue = pins[2].active;
  const green = pins[3].active;
  const { colorName, hexColor } = getLedColor(red, blue, green);

  return {
    clockEnabled,
    pf0Unlocked,
    pf0Committed,
    fault: clockEnabled
      ? null
      : 'Port F clock disabled (SYSCTL_RCGCGPIO_R bit 5 = 0). Peripheral is unpowered/inaccessible.',
    pins,
    leds: { red, blue, green, colorName, hexColor },
    effectiveData,
  };
}
