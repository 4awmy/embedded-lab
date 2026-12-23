import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Gauge,
  Radio,
  ShieldCheck,
  Sliders,
  Zap,
} from 'lucide-react';
import { SimPanel, PlaybackControls } from '../../../components/simulation/SimPanel';

interface Lecture01LabsProps {
  onlyLab?: string;
}

/* ============================================================================
 * LAB 1.1: Embedded System Architecture Dataflow
 * ========================================================================== */

interface ArchitecturePreset {
  id: 'thermostat' | 'lighting' | 'fluid' | 'obstacle';
  name: string;
  sensorName: string;
  unit: string;
  min: number;
  max: number;
  defaultVal: number;
  threshold: number;
  triggerWhen: 'below' | 'above';
  actuatorName: string;
  activeAction: string;
  idleAction: string;
  ruleText: string;
}

const ARCH_PRESETS: ArchitecturePreset[] = [
  {
    id: 'thermostat',
    name: 'Thermostat',
    sensorName: 'NTC Thermistor',
    unit: '°C',
    min: 10,
    max: 40,
    defaultVal: 19,
    threshold: 22,
    triggerWhen: 'below',
    actuatorName: 'Heater Relay',
    activeAction: 'HEATER ON',
    idleAction: 'HEATER OFF',
    ruleText: 'if (temp < 22 °C) enable_heater()',
  },
  {
    id: 'lighting',
    name: 'Automatic Lighting',
    sensorName: 'LDR Photocell',
    unit: 'lx',
    min: 0,
    max: 1000,
    defaultVal: 180,
    threshold: 300,
    triggerWhen: 'below',
    actuatorName: 'LED Streetlight Driver',
    activeAction: 'LAMPS ON',
    idleAction: 'LAMPS OFF',
    ruleText: 'if (lux < 300 lx) turn_on_lights()',
  },
  {
    id: 'fluid',
    name: 'Fluid Control',
    sensorName: 'Ultrasonic Level Sensor',
    unit: '%',
    min: 0,
    max: 100,
    defaultVal: 82,
    threshold: 75,
    triggerWhen: 'above',
    actuatorName: 'Solenoid Drain Valve',
    activeAction: 'VALVE OPEN',
    idleAction: 'VALVE CLOSED',
    ruleText: 'if (level > 75%) open_drain_valve()',
  },
  {
    id: 'obstacle',
    name: 'Obstacle Detection',
    sensorName: 'IR / Sonar Ranger',
    unit: 'cm',
    min: 5,
    max: 200,
    defaultVal: 28,
    threshold: 45,
    triggerWhen: 'below',
    actuatorName: 'Brake & Warning Buzzer',
    activeAction: 'BRAKE + ALERT',
    idleAction: 'CRUISE CLEAR',
    ruleText: 'if (dist < 45 cm) engage_brake()',
  },
];

const DATAFLOW_STAGES = [
  { key: 'sensor', label: 'Sensor', short: 'Physical → Analog' },
  { key: 'adc', label: 'ADC', short: '10-bit Quantize' },
  { key: 'cpu', label: 'CPU', short: 'Read & Scale' },
  { key: 'firmware', label: 'Firmware Decision', short: 'Threshold Logic' },
  { key: 'actuator', label: 'Actuator', short: 'Physical Action' },
] as const;

const Lab11Dataflow: React.FC = () => {
  const [presetId, setPresetId] = useState<ArchitecturePreset['id']>('thermostat');
  const preset = ARCH_PRESETS.find((p) => p.id === presetId) ?? ARCH_PRESETS[0];
  const [inputVal, setInputVal] = useState<number>(preset.defaultVal);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setActiveStage((s) => (s + 1) % DATAFLOW_STAGES.length);
    }, 900);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const selectPreset = (next: ArchitecturePreset) => {
    setPresetId(next.id);
    setInputVal(next.defaultVal);
    setActiveStage(0);
  };

  const normalized = (inputVal - preset.min) / (preset.max - preset.min);
  const analogVoltage = +(normalized * 5).toFixed(2);
  const adcCounts = Math.round(normalized * 1023);
  const adcHex = `0x${adcCounts.toString(16).toUpperCase().padStart(3, '0')}`;
  const isTriggered =
    preset.triggerWhen === 'below'
      ? inputVal < preset.threshold
      : inputVal > preset.threshold;

  const stageValues = [
    `${inputVal} ${preset.unit} → ${analogVoltage.toFixed(2)} V`,
    `${adcCounts} (${adcHex})`,
    `val = ${inputVal} ${preset.unit}`,
    isTriggered ? 'TRUE (Trigger)' : 'FALSE (Nominal)',
    isTriggered ? preset.activeAction : preset.idleAction,
  ];

  const handleReset = () => {
    setPresetId('thermostat');
    setInputVal(ARCH_PRESETS[0].defaultVal);
    setActiveStage(0);
    setIsPlaying(true);
  };

  return (
    <SimPanel
      id="lab-1-1"
      title="Lab 1.1 — Embedded System Architecture Dataflow"
      subtitle="Trace a physical measurement from Sensor through ADC, CPU, Firmware Decision, and Actuator."
      badge="Interactive Dataflow"
      onReset={handleReset}
      footer={
        <span>
          Active firmware rule: <code className="text-[var(--accent-cyan)]">{preset.ruleText}</code>
        </span>
      }
    >
      {/* Preset selector */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mr-1">
          Preset:
        </span>
        {ARCH_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPreset(p)}
            className={`px-3 py-1.5 text-xs font-medium rounded border transition cursor-pointer ${
              p.id === presetId
                ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Input slider & playback */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              {preset.sensorName} Input
            </span>
            <span className="font-mono font-bold text-[var(--accent-cyan)] tabular-nums">
              {inputVal} {preset.unit} (Threshold: {preset.threshold} {preset.unit})
            </span>
          </div>
          <input
            type="range"
            min={preset.min}
            max={preset.max}
            value={inputVal}
            onChange={(e) => setInputVal(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono text-[var(--text-muted)] mt-1">
            <span>
              {preset.min} {preset.unit}
            </span>
            <span>
              {preset.max} {preset.unit}
            </span>
          </div>
        </div>
        <div className="flex items-center md:justify-end">
          <PlaybackControls
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onStepForward={() => {
              setIsPlaying(false);
              setActiveStage((s) => (s + 1) % DATAFLOW_STAGES.length);
            }}
            onReset={() => {
              setActiveStage(0);
              setInputVal(preset.defaultVal);
            }}
            stepLabel={`Stage ${activeStage + 1}/5`}
          />
        </div>
      </div>

      {/* SVG Dataflow Diagram */}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
        <svg viewBox="0 0 880 180" className="w-full min-w-[660px] h-auto" role="img" aria-label="Embedded system architecture dataflow">
          <defs>
            <marker id="arrow-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-cyan)" />
            </marker>
            <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" />
            </marker>
          </defs>

          {DATAFLOW_STAGES.map((stage, idx) => {
            const x = 16 + idx * 172;
            const y = 26;
            const w = 148;
            const h = 112;
            const isActive = idx === activeStage;
            const isActuator = idx === 4;
            const strokeColor = isActive
              ? 'var(--accent-cyan)'
              : isActuator && isTriggered
                ? 'var(--accent-amber)'
                : 'var(--border-strong)';

            return (
              <g
                key={stage.key}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStage(idx);
                }}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx={10}
                  fill={isActive ? 'var(--accent-cyan-soft)' : 'var(--bg-surface)'}
                  stroke={strokeColor}
                  strokeWidth={isActive ? 2.5 : 1.5}
                />
                <text
                  x={x + w / 2}
                  y={y + 24}
                  textAnchor="middle"
                  fill={isActive ? 'var(--accent-cyan)' : 'var(--text-primary)'}
                  fontSize={12.5}
                  fontWeight={700}
                >
                  {stage.label}
                </text>
                <text
                  x={x + w / 2}
                  y={y + 42}
                  textAnchor="middle"
                  fill="var(--text-muted)"
                  fontSize={10.5}
                >
                  {stage.short}
                </text>
                <rect
                  x={x + 8}
                  y={y + 56}
                  width={w - 16}
                  height={42}
                  rx={6}
                  fill="var(--bg-elevated)"
                  stroke="var(--border-subtle)"
                />
                <text
                  x={x + w / 2}
                  y={y + 81}
                  textAnchor="middle"
                  fill={
                    isActuator
                      ? isTriggered
                        ? 'var(--accent-amber)'
                        : 'var(--accent-green)'
                      : 'var(--text-primary)'
                  }
                  fontSize={10.5}
                  fontFamily="monospace"
                  fontWeight={600}
                >
                  {stageValues[idx]}
                </text>

                {idx < DATAFLOW_STAGES.length - 1 && (
                  <line
                    x1={x + w + 2}
                    y1={y + h / 2}
                    x2={x + 170}
                    y2={y + h / 2}
                    stroke={idx === activeStage ? 'var(--accent-cyan)' : 'var(--border-strong)'}
                    strokeWidth={idx === activeStage ? 2.5 : 1.5}
                    markerEnd={idx === activeStage ? 'url(#arrow-cyan)' : 'url(#arrow-muted)'}
                  />
                )}
              </g>
            );
          })}

          <text x={440} y={164} textAnchor="middle" fill="var(--text-muted)" fontSize={11}>
            Click any block to inspect its stage, or adjust the sensor input slider above to see firmware decisions update in real time.
          </text>
        </svg>
      </div>
    </SimPanel>
  );
};

/* ============================================================================
 * LAB 1.2: Automotive Embedded System Explorer (BMW 850i Cutaway)
 * ========================================================================== */

interface AutomotiveNode {
  id: 'engine' | 'abs' | 'asct' | 'dashboard' | 'canbus';
  name: string;
  shortName: string;
  criticality: string;
  responsibilities: string[];
  bmwNotes: string;
  sensorsActuators: string;
}

const AUTO_NODES: AutomotiveNode[] = [
  {
    id: 'engine',
    name: 'Engine Control ECU (DME)',
    shortName: 'Engine ECU',
    criticality: 'Hard Real-Time (ms / crank-angle)',
    responsibilities: [
      'Computes fuel injection pulse width and ignition timing for each cylinder.',
      'Monitors crankshaft position, airflow, throttle angle, and exhaust O₂.',
      'Accepts torque-reduction requests from ASC+T during wheel slip.',
    ],
    bmwNotes:
      'In the BMW 850i (V12), dual Motronic ECUs coordinate with ASC+T and the automatic transmission over the CAN bus to smoothly cut engine torque without abrupt mechanical shock.',
    sensorsActuators: 'Crank/Cam sensors, MAF, O₂ → Fuel injectors, ignition coils, electronic throttle (EML).',
  },
  {
    id: 'abs',
    name: 'Anti-lock Braking System (ABS)',
    shortName: 'ABS',
    criticality: 'Safety-Critical Hard Real-Time',
    responsibilities: [
      'Samples all four wheel-speed sensors continuously to detect impending wheel lockup.',
      'Modulates hydraulic brake pressure rapidly to preserve steering control.',
      'Broadcasts wheel-speed telemetry onto the inter-ECU bus for stability systems.',
    ],
    bmwNotes:
      'On the BMW 850i, sharing ABS wheel-speed data over the CAN bus eliminated duplicate sensors and dedicated point-to-point harnesses for traction and speed-sensitive systems.',
    sensorsActuators: '4× inductive wheel-speed sensors → Hydraulic modulator solenoids & return pump.',
  },
  {
    id: 'asct',
    name: 'ASC+T (Stability & Traction Control)',
    shortName: 'ASC+T',
    criticality: 'Safety-Critical Real-Time',
    responsibilities: [
      'Compares driven vs. non-driven wheel speeds to detect acceleration slip.',
      'Requests throttle reduction / ignition retard from the Engine Control ECU.',
      'Applies selective rear braking (+T) when one driven wheel loses traction.',
    ],
    bmwNotes:
      'The BMW 850i showcased closed-loop inter-ECU coordination: ASC+T reads wheel speeds from ABS and commands Engine ECU torque intervention over CAN within milliseconds.',
    sensorsActuators: 'ABS wheel speeds, steering/throttle data → Engine ECU CAN requests & rear brake valves.',
  },
  {
    id: 'dashboard',
    name: 'Dashboard / Instrument Cluster',
    shortName: 'Dashboard',
    criticality: 'Soft Real-Time (Human-Perceptible)',
    responsibilities: [
      'Displays vehicle speed, RPM, coolant temperature, and warning indicators.',
      'Logs diagnostic fault alerts (ABS, ASC+T, Check Engine) from other ECUs.',
      'Presents trip computer metrics without loading powertrain control loops.',
    ],
    bmwNotes:
      'By receiving multiplexed messages from the CAN/inter-ECU network, the BMW 850i cluster replaced dozens of individual analog wires running through the firewall.',
    sensorsActuators: 'Bus telemetry messages → Stepper gauges, LCD check-control display, warning LEDs.',
  },
  {
    id: 'canbus',
    name: 'CAN / Inter-ECU Serial Bus',
    shortName: 'CAN Bus',
    criticality: 'Deterministic Shared Communication',
    responsibilities: [
      'Connects Engine ECU, ABS, ASC+T, Transmission, and Dashboard over a twisted pair.',
      'Uses priority-based non-destructive arbitration so safety messages win bus access.',
      'Dramatically reduces copper wiring weight, connector count, and fault points.',
    ],
    bmwNotes:
      'The 1989–1991 BMW 850i (E31) is a classic milestone in automotive embedded networking, demonstrating how replacing point-to-point harnesses with CAN cut wiring complexity while enabling coordinated multi-ECU features.',
    sensorsActuators: 'Differential twisted pair (CAN_H / CAN_L) with 120 Ω termination resistors.',
  },
];

const Lab12Automotive: React.FC = () => {
  const [selectedId, setSelectedId] = useState<AutomotiveNode['id']>('canbus');
  const selected = AUTO_NODES.find((n) => n.id === selectedId) ?? AUTO_NODES[0];

  const isSelected = (id: AutomotiveNode['id']) => selectedId === id;

  return (
    <SimPanel
      id="lab-1-2"
      title="Lab 1.2 — Automotive Embedded System Explorer"
      subtitle="Click any subsystem or the CAN bus in the vehicle cutaway to inspect responsibilities and BMW 850i inter-ECU coordination."
      badge="BMW 850i Case Study"
      onReset={() => setSelectedId('canbus')}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive SVG Vehicle Cutaway */}
        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
          <svg
            viewBox="0 0 600 300"
            className="w-full min-w-[440px] h-auto"
            role="img"
            aria-label="Interactive automotive embedded system cutaway"
          >
            {/* Vehicle chassis top-down outline */}
            <path
              d="M 85 55 C 120 32, 460 32, 515 55 C 555 72, 565 110, 565 150 C 565 190, 555 228, 515 245 C 460 268, 120 268, 85 245 C 50 225, 42 190, 42 150 C 42 110, 50 75, 85 55 Z"
              fill="var(--bg-surface)"
              stroke="var(--border-strong)"
              strokeWidth={2.5}
            />
            {/* Windshield & rear glass */}
            <path
              d="M 245 72 L 295 82 L 295 218 L 245 228 Z"
              fill="var(--bg-elevated)"
              stroke="var(--border-subtle)"
              strokeWidth={1.5}
            />
            <path
              d="M 415 80 L 455 72 L 455 228 L 415 220 Z"
              fill="var(--bg-elevated)"
              stroke="var(--border-subtle)"
              strokeWidth={1.5}
            />

            {/* Four wheels */}
            {[
              { x: 112, y: 26 },
              { x: 112, y: 254 },
              { x: 435, y: 26 },
              { x: 435, y: 254 },
            ].map((w, i) => (
              <rect
                key={i}
                x={w.x}
                y={w.y}
                width={62}
                height={20}
                rx={6}
                fill={isSelected('abs') ? 'var(--accent-cyan-soft)' : 'var(--bg-elevated)'}
                stroke={isSelected('abs') ? 'var(--accent-cyan)' : 'var(--border-strong)'}
                strokeWidth={2}
              />
            ))}

            {/* CAN / Inter-ECU Bus Backbone */}
            <g
              onClick={() => setSelectedId('canbus')}
              className="cursor-pointer"
              role="button"
              aria-label="Select CAN Bus"
            >
              <line
                x1={165}
                y1={150}
                x2={450}
                y2={150}
                stroke={isSelected('canbus') ? 'var(--accent-cyan)' : 'var(--accent-amber)'}
                strokeWidth={isSelected('canbus') ? 6 : 4}
                strokeDasharray="10 5"
              />
              {/* Branch drops */}
              <line x1={210} y1={150} x2={210} y2={98} stroke="var(--accent-amber)" strokeWidth={2} />
              <line x1={315} y1={150} x2={315} y2={106} stroke="var(--accent-amber)" strokeWidth={2} />
              <line x1={385} y1={150} x2={385} y2={198} stroke="var(--accent-amber)" strokeWidth={2} />
              <rect
                x={245}
                y={136}
                width={126}
                height={26}
                rx={13}
                fill={isSelected('canbus') ? 'var(--accent-cyan)' : 'var(--bg-surface)'}
                stroke={isSelected('canbus') ? 'var(--accent-cyan)' : 'var(--accent-amber)'}
                strokeWidth={2}
              />
              <text
                x={308}
                y={153}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={700}
                fill={isSelected('canbus') ? '#04121f' : 'var(--text-primary)'}
              >
                CAN / Inter-ECU Bus
              </text>
            </g>

            {/* Engine Control ECU */}
            <g onClick={() => setSelectedId('engine')} className="cursor-pointer">
              <rect
                x={76}
                y={114}
                width={94}
                height={72}
                rx={8}
                fill={isSelected('engine') ? 'var(--accent-cyan-soft)' : 'var(--bg-elevated)'}
                stroke={isSelected('engine') ? 'var(--accent-cyan)' : 'var(--border-strong)'}
                strokeWidth={isSelected('engine') ? 2.5 : 1.5}
              />
              <text x={123} y={146} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
                Engine ECU
              </text>
              <text x={123} y={163} textAnchor="middle" fontSize={9.5} fill="var(--text-muted)">
                DME / V12
              </text>
            </g>

            {/* ABS */}
            <g onClick={() => setSelectedId('abs')} className="cursor-pointer">
              <rect
                x={172}
                y={62}
                width={76}
                height={38}
                rx={8}
                fill={isSelected('abs') ? 'var(--accent-cyan-soft)' : 'var(--bg-elevated)'}
                stroke={isSelected('abs') ? 'var(--accent-cyan)' : 'var(--border-strong)'}
                strokeWidth={isSelected('abs') ? 2.5 : 1.5}
              />
              <text x={210} y={85} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
                ABS
              </text>
            </g>

            {/* Dashboard */}
            <g onClick={() => setSelectedId('dashboard')} className="cursor-pointer">
              <rect
                x={268}
                y={64}
                width={96}
                height={42}
                rx={8}
                fill={isSelected('dashboard') ? 'var(--accent-cyan-soft)' : 'var(--bg-elevated)'}
                stroke={isSelected('dashboard') ? 'var(--accent-cyan)' : 'var(--border-strong)'}
                strokeWidth={isSelected('dashboard') ? 2.5 : 1.5}
              />
              <text x={316} y={89} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
                Dashboard
              </text>
            </g>

            {/* ASC+T */}
            <g onClick={() => setSelectedId('asct')} className="cursor-pointer">
              <rect
                x={334}
                y={196}
                width={104}
                height={44}
                rx={8}
                fill={isSelected('asct') ? 'var(--accent-cyan-soft)' : 'var(--bg-elevated)'}
                stroke={isSelected('asct') ? 'var(--accent-cyan)' : 'var(--border-strong)'}
                strokeWidth={isSelected('asct') ? 2.5 : 1.5}
              />
              <text x={386} y={222} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--text-primary)">
                ASC+T
              </text>
            </g>

            <text x={72} y={288} fontSize={10} fill="var(--text-muted)">
              FRONT (Engine Bay)
            </text>
            <text x={468} y={288} fontSize={10} fill="var(--text-muted)">
              REAR AXLE
            </text>
          </svg>

          {/* Quick selector pills */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {AUTO_NODES.map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedId(node.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded border transition cursor-pointer ${
                  isSelected(node.id)
                    ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {node.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Details panel */}
        <div className="lg:col-span-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-[var(--accent-cyan)]" />
                {selected.name}
              </h4>
              <span className="inline-block mt-1 px-2 py-0.5 text-[11px] font-mono rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-amber)]">
                {selected.criticality}
              </span>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1">
              Key Responsibilities
            </div>
            <ul className="space-y-1 text-xs text-[var(--text-secondary)] list-disc pl-4">
              {selected.responsibilities.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-cyan)] mb-1 flex items-center gap-1">
              <Radio className="w-3.5 h-3.5" />
              BMW 850i Inter-ECU Coordination
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {selected.bmwNotes}
            </p>
          </div>

          <div className="text-xs text-[var(--text-muted)]">
            <strong className="text-[var(--text-primary)]">I/O Interface:</strong>{' '}
            {selected.sensorsActuators}
          </div>
        </div>
      </div>
    </SimPanel>
  );
};

/* ============================================================================
 * LAB 1.3: Closed-Loop Feedback Control
 * ========================================================================== */

interface ControlPoint {
  t: number;
  measured: number;
  setpoint: number;
}

const Lab13Feedback: React.FC = () => {
  const [setpoint, setSetpoint] = useState<number>(65);
  const [disturbance, setDisturbance] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [measured, setMeasured] = useState<number>(25);
  const [history, setHistory] = useState<ControlPoint[]>([
    { t: 0, measured: 25, setpoint: 65 },
  ]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setMeasured((prev) => {
        const error = setpoint - prev;
        const controlEffort = error * 0.24;
        const envPull = disturbance * 0.08;
        const next = Math.max(0, Math.min(100, prev + controlEffort + envPull));
        setHistory((h) => {
          const nextT = h.length > 0 ? h[h.length - 1].t + 1 : 0;
          return [...h.slice(-59), { t: nextT, measured: next, setpoint }];
        });
        return next;
      });
    }, 220);
    return () => window.clearInterval(id);
  }, [isPlaying, setpoint, disturbance]);

  const error = setpoint - measured;
  const actuatorDrive = Math.max(-100, Math.min(100, error * 2.5));
  const actuatorState =
    Math.abs(error) < 1.2
      ? 'HOLDING (Near Setpoint)'
      : error > 0
        ? 'DRIVING UP (Positive Effort)'
        : 'REDUCING (Negative Effort)';

  const handleReset = () => {
    setSetpoint(65);
    setDisturbance(0);
    setMeasured(25);
    setHistory([{ t: 0, measured: 25, setpoint: 65 }]);
    setIsPlaying(true);
  };

  // Build SVG polylines
  const chartW = 580;
  const chartH = 190;
  const padL = 38;
  const padR = 14;
  const padT = 14;
  const padB = 24;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const toX = (idx: number) =>
    padL + (history.length <= 1 ? 0 : (idx / (history.length - 1)) * plotW);
  const toY = (val: number) => padT + ((100 - val) / 100) * plotH;

  const measuredPath = history
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.measured).toFixed(1)}`)
    .join(' ');
  const setpointPath = history
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(pt.setpoint).toFixed(1)}`)
    .join(' ');

  return (
    <SimPanel
      id="lab-1-3"
      title="Lab 1.3 — Closed-Loop Feedback Control"
      subtitle="Observe how a controller continuously measures error and drives an actuator to track a setpoint despite environmental disturbances."
      badge="Simplified Educational Model"
      onReset={handleReset}
      footer={
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-cyan)] shrink-0" />
          Simplified first-order educational feedback model (proportional control + additive disturbance; not calibrated to a specific physical plant).
        </span>
      }
    >
      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Setpoint (Target)</span>
            <span className="font-mono text-[var(--accent-cyan)] font-bold tabular-nums">
              {setpoint.toFixed(0)}
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            value={setpoint}
            onChange={(e) => setSetpoint(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-[var(--text-primary)]">Disturbance / Environment</span>
            <span className="font-mono text-[var(--accent-amber)] font-bold tabular-nums">
              {disturbance > 0 ? `+${disturbance}` : disturbance}
            </span>
          </div>
          <input
            type="range"
            min={-30}
            max={30}
            value={disturbance}
            onChange={(e) => setDisturbance(Number(e.target.value))}
            className="w-full cursor-pointer"
          />
        </div>
        <div className="flex items-center md:justify-end">
          <PlaybackControls
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onReset={handleReset}
          />
        </div>
      </div>

      {/* Live metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)]">Measured Value</div>
          <div className="text-lg font-mono font-bold text-[var(--accent-cyan)] tabular-nums">
            {measured.toFixed(1)}
          </div>
        </div>
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)]">Error (r − y)</div>
          <div
            className="text-lg font-mono font-bold tabular-nums"
            style={{
              color: Math.abs(error) < 1.5 ? 'var(--accent-green)' : 'var(--accent-amber)',
            }}
          >
            {error >= 0 ? `+${error.toFixed(1)}` : error.toFixed(1)}
          </div>
        </div>
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
            <Gauge className="w-3 h-3" /> Controller Effort
          </div>
          <div className="text-lg font-mono font-bold text-[var(--text-primary)] tabular-nums">
            {actuatorDrive >= 0 ? `+${actuatorDrive.toFixed(0)}%` : `${actuatorDrive.toFixed(0)}%`}
          </div>
        </div>
        <div className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
            <Zap className="w-3 h-3" /> Actuator State
          </div>
          <div className="text-xs font-mono font-semibold text-[var(--text-primary)] mt-1">
            {actuatorState}
          </div>
        </div>
      </div>

      {/* SVG Live Chart */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 overflow-x-auto">
        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full min-w-[460px] h-auto" role="img" aria-label="Closed-loop response chart">
          {[0, 25, 50, 75, 100].map((tick) => {
            const y = toY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padL}
                  y1={y}
                  x2={chartW - padR}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray="3 3"
                />
                <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize={10} fill="var(--text-muted)" fontFamily="monospace">
                  {tick}
                </text>
              </g>
            );
          })}

          {setpointPath && (
            <path
              d={setpointPath}
              fill="none"
              stroke="var(--accent-amber)"
              strokeWidth={1.75}
              strokeDasharray="6 4"
            />
          )}
          {measuredPath && (
            <path
              d={measuredPath}
              fill="none"
              stroke="var(--accent-cyan)"
              strokeWidth={2.5}
            />
          )}

          {/* Legend */}
          <g transform={`translate(${padL + 10}, ${padT + 8})`}>
            <line x1={0} y1={0} x2={18} y2={0} stroke="var(--accent-cyan)" strokeWidth={2.5} />
            <text x={24} y={4} fontSize={10.5} fill="var(--text-primary)">
              Measured Output
            </text>
            <line x1={130} y1={0} x2={148} y2={0} stroke="var(--accent-amber)" strokeWidth={2} strokeDasharray="5 3" />
            <text x={154} y={4} fontSize={10.5} fill="var(--text-secondary)">
              Setpoint
            </text>
          </g>
        </svg>
        {disturbance !== 0 && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-[var(--accent-amber)]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>
              Notice steady-state offset under constant disturbance ({disturbance > 0 ? `+${disturbance}` : disturbance}): pure proportional control leaves a small residual error unless integral action is added.
            </span>
          </div>
        )}
      </div>
    </SimPanel>
  );
};

export const Lecture01Labs: React.FC<Lecture01LabsProps> = ({ onlyLab }) => {
  const show = (id: string) => !onlyLab || onlyLab === id;

  return (
    <div className="space-y-2">
      {show('lab-1-1') && <Lab11Dataflow />}
      {show('lab-1-2') && <Lab12Automotive />}
      {show('lab-1-3') && <Lab13Feedback />}
    </div>
  );
};
