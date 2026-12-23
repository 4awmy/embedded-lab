export type Bit = 0 | 1;

/**
 * Format an unsigned 32-bit integer as a hexadecimal string.
 */
export function toHex(value: number, padDigits: number = 8, prefix: boolean = true): string {
  const unsigned = value >>> 0;
  const hex = unsigned.toString(16).toUpperCase().padStart(padDigits, '0');
  return prefix ? `0x${hex}` : hex;
}

/**
 * Format an unsigned integer as a binary string with optional bit grouping.
 */
export function toBin(value: number, bits: number = 8, groupSize: number = 0): string {
  const unsigned = value >>> 0;
  const mask = bits >= 32 ? 0xffffffff : (1 << bits) - 1;
  const masked = (unsigned & mask) >>> 0;
  const raw = masked.toString(2).padStart(bits, '0');
  if (groupSize <= 0) {
    return raw;
  }
  const groups: string[] = [];
  for (let i = 0; i < raw.length; i += groupSize) {
    groups.push(raw.slice(i, i + groupSize));
  }
  return groups.join('_');
}

/**
 * Clamp a numeric value to the inclusive range [min, max].
 */
export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Deterministic 32-bit PRNG (Mulberry32) returning floats in [0, 1).
 */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Format a byte count into binary IEC units (B, KiB, MiB, GiB, TiB).
 */
export function formatBytesIEC(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];
  let val = bytes;
  let idx = 0;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  const formatted = Number.isInteger(val) ? val.toString() : val.toFixed(2).replace(/\.?0+$/, '');
  return `${formatted} ${units[idx]}`;
}
