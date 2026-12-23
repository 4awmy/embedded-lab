import React from 'react';

interface RegisterViewerProps {
  name: string;
  address?: string;
  value: number;
  bits?: 8 | 16 | 32;
  onToggleBit?: (bit: number) => void;
  bitLabels?: Record<number, string>;
  highlightMask?: number;
}

export const RegisterViewer: React.FC<RegisterViewerProps> = ({
  name,
  address,
  value,
  bits = 8,
  onToggleBit,
  bitLabels = {},
  highlightMask = 0,
}) => {
  const unsigned = value >>> 0;
  const hexWidth = bits / 4;
  const hexStr = '0x' + unsigned.toString(16).toUpperCase().padStart(hexWidth, '0');
  const bitIndices = Array.from({ length: bits }, (_, i) => bits - 1 - i);

  return (
    <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-[var(--text-primary)]">{name}</span>
          {address && (
            <span className="font-mono text-[11px] text-[var(--text-muted)]">@ {address}</span>
          )}
        </div>
        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
          <span className="text-[var(--accent-cyan)] font-semibold">{hexStr}</span>
          <span className="text-[var(--text-muted)]">dec {unsigned}</span>
        </div>
      </div>

      <div
        className={`grid gap-1 ${
          bits === 32 ? 'grid-cols-8 sm:grid-cols-16' : bits === 16 ? 'grid-cols-8' : 'grid-cols-8'
        }`}
      >
        {bitIndices.map((bit) => {
          const isSet = ((unsigned >>> bit) & 1) === 1;
          const isHighlighted = ((highlightMask >>> bit) & 1) === 1;
          const label = bitLabels[bit];
          return (
            <button
              key={bit}
              type="button"
              disabled={!onToggleBit}
              onClick={() => onToggleBit?.(bit)}
              className={`flex flex-col items-center justify-center rounded border px-1 py-1.5 font-mono transition ${
                onToggleBit ? 'cursor-pointer hover:border-[var(--accent-cyan)]' : 'cursor-default'
              } ${
                isSet
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
              } ${isHighlighted ? 'ring-2 ring-[var(--accent-cyan)]' : ''}`}
              title={label ? `Bit ${bit}: ${label}` : `Bit ${bit}`}
            >
              <span className="text-[10px] opacity-70">{bit}</span>
              <span className="text-xs font-bold">{isSet ? '1' : '0'}</span>
              {label && (
                <span className="text-[9px] truncate max-w-full text-[var(--accent-cyan)]">
                  {label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
