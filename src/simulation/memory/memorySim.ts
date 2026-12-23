import { formatBytesIEC, toHex } from '../core/types';

export interface AddressSpaceResult {
  addressBits: number;
  wordSizeBytes: number;
  locations: number;
  totalBytes: number;
  formattedSize: string;
  maxAddress: number;
  maxAddressHex: string;
}

/**
 * Calculate addressable memory locations (2^n) and total capacity in bytes.
 */
export function calculateAddressSpace(
  addressBits: number,
  wordSizeBytes: number = 1,
): AddressSpaceResult {
  const bits = Math.max(0, Math.min(52, Math.floor(addressBits)));
  const wordSize = Math.max(1, Math.floor(wordSizeBytes));
  const locations = 2 ** bits;
  const totalBytes = locations * wordSize;
  const maxAddress = locations - 1;
  const hexWidth = Math.max(2, Math.ceil(bits / 4));

  return {
    addressBits: bits,
    wordSizeBytes: wordSize,
    locations,
    totalBytes,
    formattedSize: formatBytesIEC(totalBytes),
    maxAddress,
    maxAddressHex: `0x${maxAddress.toString(16).toUpperCase().padStart(hexWidth, '0')}`,
  };
}

export interface MemoryRegionInfo {
  id: 'code' | 'sram' | 'peripherals' | 'external_ram' | 'external_device' | 'ppb';
  name: string;
  start: number;
  end: number;
  startHex: string;
  endHex: string;
  description: string;
  addressHex: string;
  offsetInRegion: number;
}

const CORTEX_M4_REGIONS: Array<Omit<MemoryRegionInfo, 'addressHex' | 'offsetInRegion'>> = [
  {
    id: 'code',
    name: 'Code / Flash',
    start: 0x00000000,
    end: 0x1fffffff,
    startHex: '0x00000000',
    endHex: '0x1FFFFFFF',
    description: 'On-chip Flash program memory, vector table, and boot ROM.',
  },
  {
    id: 'sram',
    name: 'SRAM',
    start: 0x20000000,
    end: 0x3fffffff,
    startHex: '0x20000000',
    endHex: '0x3FFFFFFF',
    description: 'Internal SRAM for stack, heap, global/static variables, and SRAM bit-band.',
  },
  {
    id: 'peripherals',
    name: 'Peripherals',
    start: 0x40000000,
    end: 0x5fffffff,
    startHex: '0x40000000',
    endHex: '0x5FFFFFFF',
    description: 'Memory-mapped on-chip peripherals (GPIO, UART, SPI, I2C, ADC, Timers, SysCtl).',
  },
  {
    id: 'external_ram',
    name: 'External RAM',
    start: 0x60000000,
    end: 0x9fffffff,
    startHex: '0x60000000',
    endHex: '0x9FFFFFFF',
    description: 'External memory controller RAM space.',
  },
  {
    id: 'external_device',
    name: 'External Device',
    start: 0xa0000000,
    end: 0xdfffffff,
    startHex: '0xA0000000',
    endHex: '0xDFFFFFFF',
    description: 'External memory-mapped device space.',
  },
  {
    id: 'ppb',
    name: 'Private Peripheral Bus (PPB)',
    start: 0xe0000000,
    end: 0xffffffff,
    startHex: '0xE0000000',
    endHex: '0xFFFFFFFF',
    description: 'ARM Cortex-M4 core peripherals: NVIC, SysTick, SCB, MPU, FPU, and debug.',
  },
];

/**
 * Look up the ARM Cortex-M4 architectural memory region for a 32-bit address.
 */
export function lookupMemoryRegion(address: number): MemoryRegionInfo {
  const addr = address >>> 0;
  const region =
    CORTEX_M4_REGIONS.find((r) => addr >= r.start && addr <= r.end) ?? CORTEX_M4_REGIONS[0];
  return {
    ...region,
    addressHex: toHex(addr, 8),
    offsetInRegion: (addr - region.start) >>> 0,
  };
}

export type GpioPortLetter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type GpioBusType = 'APB' | 'AHB';

export const TM4C_GPIO_BASE_ADDRESSES: Record<GpioBusType, Record<GpioPortLetter, number>> = {
  APB: {
    A: 0x40004000,
    B: 0x40005000,
    C: 0x40006000,
    D: 0x40007000,
    E: 0x40024000,
    F: 0x40025000,
  },
  AHB: {
    A: 0x40058000,
    B: 0x40059000,
    C: 0x4005a000,
    D: 0x4005b000,
    E: 0x4005c000,
    F: 0x4005d000,
  },
};

export const TM4C_GPIO_REGISTER_OFFSETS: Record<string, number> = {
  GPIODATA: 0x000,
  GPIODATA_ALL: 0x3fc,
  GPIODIR: 0x400,
  GPIOIS: 0x404,
  GPIOIBE: 0x408,
  GPIOIEV: 0x40c,
  GPIOIM: 0x410,
  GPIORIS: 0x414,
  GPIOMIS: 0x418,
  GPIOICR: 0x41c,
  GPIOAFSEL: 0x420,
  GPIODR2R: 0x500,
  GPIODR4R: 0x504,
  GPIODR8R: 0x508,
  GPIOODR: 0x50c,
  GPIOPUR: 0x510,
  GPIOPDR: 0x514,
  GPIODEN: 0x51c,
  GPIOLOCK: 0x520,
  GPIOCR: 0x524,
  GPIOAMSEL: 0x528,
  GPIOPCTL: 0x52c,
};

export interface GpioAddressResult {
  port: GpioPortLetter;
  bus: GpioBusType;
  registerName: string;
  baseAddress: number;
  baseHex: string;
  offset: number;
  offsetHex: string;
  address: number;
  addressHex: string;
  cMacro: string;
}

/**
 * Calculate the verified TM4C123GH6PM memory-mapped GPIO register address.
 */
export function calculateGpioAddress(
  port: GpioPortLetter,
  bus: GpioBusType,
  registerName: string,
): GpioAddressResult {
  const regKey = registerName.toUpperCase();
  const baseAddress = TM4C_GPIO_BASE_ADDRESSES[bus][port];
  const offset = TM4C_GPIO_REGISTER_OFFSETS[regKey];
  if (offset === undefined) {
    throw new Error(`Unknown TM4C123 GPIO register: ${registerName}`);
  }
  const address = (baseAddress + offset) >>> 0;
  const macroSuffix = regKey.replace(/^GPIO/, '');
  const cMacro = `GPIO_PORT${port}${bus === 'AHB' ? '_AHB' : ''}_${macroSuffix}_R`;

  return {
    port,
    bus,
    registerName: regKey,
    baseAddress,
    baseHex: toHex(baseAddress, 8),
    offset,
    offsetHex: toHex(offset, 3),
    address,
    addressHex: toHex(address, 8),
    cMacro,
  };
}

export type RegisterBitOp = 'set' | 'clear' | 'toggle' | 'mask' | 'shl' | 'shr' | 'read';

export interface RegisterManipResult {
  previousValue: number;
  nextValue: number;
  previousHex: string;
  nextHex: string;
  op: RegisterBitOp;
  operand: number;
  changedBits: number;
  cExpression: string;
}

/**
 * Perform a 32-bit unsigned register bitwise manipulation and generate the exact C expression.
 */
export function manipulateRegister(
  current: number,
  op: RegisterBitOp,
  operand: number,
  regName: string = 'REG',
): RegisterManipResult {
  const prev = current >>> 0;
  const oper = operand >>> 0;
  const operHex = toHex(oper, oper <= 0xff ? 2 : 8);

  let next = prev;
  let cExpression = '';

  switch (op) {
    case 'set':
      next = (prev | oper) >>> 0;
      cExpression = `${regName} |= ${operHex};`;
      break;
    case 'clear':
      next = (prev & ~oper) >>> 0;
      cExpression = `${regName} &= ~${operHex};`;
      break;
    case 'toggle':
      next = (prev ^ oper) >>> 0;
      cExpression = `${regName} ^= ${operHex};`;
      break;
    case 'mask':
      next = (prev & oper) >>> 0;
      cExpression = `${regName} &= ${operHex};`;
      break;
    case 'shl': {
      const shift = oper & 31;
      next = (prev << shift) >>> 0;
      cExpression = `${regName} <<= ${shift};`;
      break;
    }
    case 'shr': {
      const shift = oper & 31;
      next = prev >>> shift;
      cExpression = `${regName} >>= ${shift};`;
      break;
    }
    case 'read':
      next = (prev & oper) >>> 0;
      cExpression = `uint32_t val = (${regName} & ${operHex});`;
      break;
  }

  return {
    previousValue: prev,
    nextValue: next,
    previousHex: toHex(prev, 8),
    nextHex: toHex(next, 8),
    op,
    operand: oper,
    changedBits: (prev ^ next) >>> 0,
    cExpression,
  };
}
