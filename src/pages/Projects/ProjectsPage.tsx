import React, { useState, useEffect } from 'react';
import { Thermometer, Gauge, Bot, Binary, Cpu, Play, Pause, RotateCcw } from 'lucide-react';
import { SimPanel } from '../../components/simulation/SimPanel';

const SEVEN_SEG_MAP: Record<number, number[]> = {
  0: [1, 1, 1, 1, 1, 1, 0],
  1: [0, 1, 1, 0, 0, 0, 0],
  2: [1, 1, 0, 1, 1, 0, 1],
  3: [1, 1, 1, 1, 0, 0, 1],
  4: [0, 1, 1, 0, 0, 1, 1],
  5: [1, 0, 1, 1, 0, 1, 1],
  6: [1, 0, 1, 1, 1, 1, 1],
  7: [1, 1, 1, 0, 0, 0, 0],
  8: [1, 1, 1, 1, 1, 1, 1],
  9: [1, 1, 1, 1, 0, 1, 1],
};

export const ProjectsPage: React.FC = () => {
  // Project A: Smart Thermostat
  const [setpoint, setSetpoint] = useState(23);
  const [ambient, setAmbient] = useState(27);
  const [roomTemp, setRoomTemp] = useState(26);
  const [thermoRunning, setThermoRunning] = useState(false);

  // Project B: Digital Voltmeter (ADC -> UART -> PC)
  const [potVolts, setPotVolts] = useState(1.65);
  const [terminalLog, setTerminalLog] = useState<string[]>([
    'UART5 @ 9600 8N1 connected (PE4/PE5)',
    'Voltage = 1.650 Volts (ADC=2048)',
  ]);

  // Project C: TRAX Virtual Robot
  const [obstacleCm, setObstacleCm] = useState(45);
  const [targetSpeed, setTargetSpeed] = useState(70);
  const [robotPos, setRobotPos] = useState(15);
  const [robotRunning, setRobotRunning] = useState(false);

  // Project D: FPGA Digital Counter
  const [fpgaCount, setFpgaCount] = useState(0);
  const [fpgaClockOn, setFpgaClockOn] = useState(false);

  // Flagship Virtual Embedded System Workbench (shared state)
  const [wbClockEn, setWbClockEn] = useState(true);
  const [wbIrqEn, setWbIrqEn] = useState(true);
  const [wbLedGreen, setWbLedGreen] = useState(false);
  const [wbPot, setWbPot] = useState(2.1);
  const [wbLogs, setWbLogs] = useState<string[]>([
    '[SYS] EK-TM4C123GXL initialized · 16 MHz SysClk',
    '[UART5] TX: "AIN0=2606 (2.100 V)"',
  ]);

  // Smart Thermostat loop
  useEffect(() => {
    if (!thermoRunning) return;
    const id = window.setInterval(() => {
      setRoomTemp((prev) => {
        const diff = prev - setpoint;
        let delta = (ambient - prev) * 0.08;
        if (diff > 0.5) delta -= 0.6; // AC cooling
        else if (diff < -0.5) delta += 0.6; // Heater
        return Number((prev + delta).toFixed(1));
      });
    }, 600);
    return () => window.clearInterval(id);
  }, [thermoRunning, setpoint, ambient]);

  // TRAX Robot loop
  useEffect(() => {
    if (!robotRunning) return;
    const id = window.setInterval(() => {
      setRobotPos((p) => {
        if (obstacleCm < 20) return p; // emergency stop
        const step = obstacleCm < 40 ? targetSpeed * 0.04 : targetSpeed * 0.1;
        return p >= 85 ? 10 : Number((p + step).toFixed(1));
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [robotRunning, obstacleCm, targetSpeed]);

  // FPGA Counter loop
  useEffect(() => {
    if (!fpgaClockOn) return;
    const id = window.setInterval(() => setFpgaCount((c) => (c + 1) % 10), 700);
    return () => window.clearInterval(id);
  }, [fpgaClockOn]);

  const adcCode = Math.min(4095, Math.max(0, Math.round((potVolts / 3.3) * 4095)));
  const adcBin = adcCode.toString(2).padStart(12, '0');

  const sendVoltmeterPacket = (v: number) => {
    const code = Math.min(4095, Math.max(0, Math.round((v / 3.3) * 4095)));
    setTerminalLog((prev) => [
      ...prev.slice(-5),
      `Voltage = ${v.toFixed(3)} Volts (ADC=${code}, 0x${code.toString(16).toUpperCase().padStart(3, '0')})`,
    ]);
  };

  const triggerWorkbenchButton = () => {
    if (!wbClockEn) {
      setWbLogs((prev) => [...prev.slice(-5), '[FAULT] Port F clock disabled (RCGCGPIO bit 5 = 0)!']);
      return;
    }
    if (!wbIrqEn) {
      setWbLogs((prev) => [...prev.slice(-5), '[WARN] SW1 falling edge ignored (GPIOIM / NVIC disabled)']);
      return;
    }
    setWbLedGreen((prev) => {
      const next = !prev;
      setWbLogs((logs) => [
        ...logs.slice(-5),
        `[IRQ30] SW1 (PF4) -> GPIOF_Handler() -> PF3 Green LED ${next ? 'ON' : 'OFF'} -> ICR cleared`,
      ]);
      return next;
    });
  };

  const thermoState =
    roomTemp > setpoint + 0.5 ? 'COOLING (AC ON)' : roomTemp < setpoint - 0.5 ? 'HEATING (ON)' : 'IDLE (IN BAND)';

  const robotState =
    obstacleCm < 20 ? 'EMERGENCY STOP' : obstacleCm < 40 ? 'SLOW AVOIDANCE' : 'CRUISING';

  const segs = SEVEN_SEG_MAP[fpgaCount] ?? SEVEN_SEG_MAP[0];
  const wbAdc = Math.round((wbPot / 3.3) * 4095);

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Integrated Engineering Projects &amp; Virtual Workbench
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          End-to-end systems uniting Sensors, ADC, GPIO, Interrupts, UART, RTOS Scheduling, and FPGA Logic.
        </p>
      </div>

      {/* Flagship Unified Workbench (Section 22) */}
      <SimPanel
        id="project-workbench"
        title="Flagship Virtual Embedded System Workbench (EK-TM4C123GXL)"
        subtitle="Shared hardware/firmware state: Potentiometer -> ADC0 -> UART5 Terminal AND SW1 (PF4) -> NVIC IRQ 30 -> ISR -> PF3 Green LED"
        badge="Lectures 5–9 Unified"
        onReset={() => {
          setWbClockEn(true);
          setWbIrqEn(true);
          setWbLedGreen(false);
          setWbPot(2.1);
          setWbLogs(['[SYS] Workbench reset · 16 MHz SysClk']);
        }}
      >
        <div className="grid lg:grid-cols-3 gap-4">
          {/* Controls & Virtual Peripherals */}
          <div className="space-y-3 p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-cyan)]">
              <Cpu className="w-4 h-4" />
              <span>Virtual LaunchPad Controls</span>
            </div>
            <label className="flex items-center justify-between text-xs">
              <span>SYSCTL_RCGCGPIO_R (Port F)</span>
              <input
                type="checkbox"
                checked={wbClockEn}
                onChange={(e) => setWbClockEn(e.target.checked)}
              />
            </label>
            <label className="flex items-center justify-between text-xs">
              <span>NVIC IRQ30 + GPIOIM (PF4)</span>
              <input
                type="checkbox"
                checked={wbIrqEn}
                onChange={(e) => setWbIrqEn(e.target.checked)}
              />
            </label>
            <button
              type="button"
              onClick={triggerWorkbenchButton}
              className="w-full py-2 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 hover:opacity-90 cursor-pointer"
            >
              Press SW1 (PF4 Falling Edge)
            </button>
            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex justify-between text-xs mb-1">
                <span>Potentiometer (PE3 / AIN0)</span>
                <span className="font-mono text-[var(--accent-cyan)]">{wbPot.toFixed(2)} V</span>
              </div>
              <input
                type="range"
                min={0}
                max={3.3}
                step={0.05}
                value={wbPot}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setWbPot(v);
                  const c = Math.round((v / 3.3) * 4095);
                  setWbLogs((prev) => [
                    ...prev.slice(-5),
                    `[UART5] TX: "AIN0=${c} (${v.toFixed(3)} V)"`,
                  ]);
                }}
                className="w-full"
              />
            </div>
          </div>

          {/* Live Register & Pin State */}
          <div className="space-y-2.5 p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs">
            <div className="font-sans font-bold text-[var(--accent-cyan)]">Live MCU &amp; LED State</div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">RCGCGPIO[5]</span>
              <span className={wbClockEn ? 'text-emerald-400' : 'text-red-400'}>
                {wbClockEn ? '1 (ON)' : '0 (GATED)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">GPIO_PORTF_DATA_R</span>
              <span>0x{wbLedGreen ? '08' : '00'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">ADC0_SSFIFO3_R</span>
              <span className="text-[var(--accent-cyan)]">
                {wbAdc} (0x{wbAdc.toString(16).toUpperCase().padStart(3, '0')})
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
              <span className="font-sans text-[var(--text-secondary)]">Onboard PF3 LED</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded font-sans font-semibold ${
                  wbLedGreen
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                    : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    wbLedGreen ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
                {wbLedGreen ? 'GREEN ON' : 'OFF'}
              </span>
            </div>
          </div>

          {/* Serial Terminal & Execution Log */}
          <div className="p-3.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-code)] font-mono text-xs text-emerald-300 space-y-1">
            <div className="text-slate-400 text-[11px] pb-1 border-b border-slate-800">
              UART5 Serial Terminal &amp; Event Trace
            </div>
            {wbLogs.map((l, i) => (
              <div key={i} className="leading-5 break-words">
                {l}
              </div>
            ))}
          </div>
        </div>
      </SimPanel>

      {/* Project A: Smart Thermostat */}
      <SimPanel
        id="project-thermostat"
        title="Project A — Smart Thermostat (Closed-Loop Feedback)"
        subtitle="Integrates Temperature Sensor -> ADC -> Hysteresis Control Logic -> HVAC Actuator"
        badge="Lectures 1, 2, 7, 9"
        onReset={() => {
          setSetpoint(23);
          setAmbient(27);
          setRoomTemp(26);
          setThermoRunning(false);
        }}
      >
        <div className="grid md:grid-cols-3 gap-4 items-center">
          <div className="space-y-3">
            <label className="block text-xs">
              <div className="flex justify-between mb-1">
                <span>Target Setpoint</span>
                <span className="font-mono text-[var(--accent-cyan)]">{setpoint} °C</span>
              </div>
              <input
                type="range"
                min={16}
                max={30}
                value={setpoint}
                onChange={(e) => setSetpoint(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="block text-xs">
              <div className="flex justify-between mb-1">
                <span>Ambient Environment</span>
                <span className="font-mono text-amber-400">{ambient} °C</span>
              </div>
              <input
                type="range"
                min={10}
                max={40}
                value={ambient}
                onChange={(e) => setAmbient(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <button
              type="button"
              onClick={() => setThermoRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 cursor-pointer"
            >
              {thermoRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {thermoRunning ? 'Pause Loop' : 'Run Feedback Loop'}
            </button>
          </div>
          <div className="md:col-span-2 grid sm:grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <Thermometer className="w-5 h-5 mx-auto text-[var(--accent-cyan)] mb-1" />
              <div className="text-xs text-[var(--text-muted)]">Measured Room</div>
              <div className="text-xl font-bold font-mono">{roomTemp.toFixed(1)} °C</div>
            </div>
            <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <div className="text-xs text-[var(--text-muted)] mt-1">12-bit ADC (0–40 °C)</div>
              <div className="text-xl font-bold font-mono text-[var(--accent-cyan)] mt-1">
                {Math.round((roomTemp / 40) * 4095)}
              </div>
            </div>
            <div className="p-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-col justify-center">
              <div className="text-xs text-[var(--text-muted)]">Actuator Decision</div>
              <div className="text-sm font-bold text-emerald-400 mt-1">{thermoState}</div>
            </div>
          </div>
        </div>
      </SimPanel>

      {/* Project B: Digital Voltmeter */}
      <SimPanel
        id="project-voltmeter"
        title="Project B — Digital Voltmeter (Potentiometer -> ADC0 -> UART5 -> PC)"
        subtitle="Directly mirrors Dr. Ehab Elsehely's Lecture 8 ADC0 SS3 to UART5 lab project"
        badge="Lectures 7 & 8"
      >
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold">
                <Gauge className="w-4 h-4 text-[var(--accent-cyan)]" />
                Potentiometer Wiper Voltage (PE3 / AIN0)
              </span>
              <span className="font-mono text-sm font-bold text-[var(--accent-cyan)]">
                {potVolts.toFixed(2)} V
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={3.3}
              step={0.05}
              value={potVolts}
              onChange={(e) => {
                const v = Number(e.target.value);
                setPotVolts(v);
                sendVoltmeterPacket(v);
              }}
              className="w-full"
            />
            <div className="grid grid-cols-3 gap-2 font-mono text-xs">
              <div className="p-2 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="text-[10px] text-[var(--text-muted)]">12-bit Code</div>
                <div className="font-bold">{adcCode}</div>
              </div>
              <div className="p-2 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="text-[10px] text-[var(--text-muted)]">Hex</div>
                <div className="font-bold text-[var(--accent-cyan)]">
                  0x{adcCode.toString(16).toUpperCase().padStart(3, '0')}
                </div>
              </div>
              <div className="p-2 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="text-[10px] text-[var(--text-muted)]">Binary</div>
                <div className="font-bold text-[10px]">{adcBin}</div>
              </div>
            </div>
          </div>
          <div className="p-3 rounded bg-[var(--bg-code)] border border-[var(--border-subtle)] font-mono text-xs text-emerald-300 space-y-1">
            <div className="text-slate-400 text-[11px]">PC Serial Terminal (PuTTY / 9600 8N1)</div>
            {terminalLog.map((line, i) => (
              <div key={i}>&gt; {line}</div>
            ))}
          </div>
        </div>
      </SimPanel>

      {/* Project C: TRAX Virtual Robot */}
      <SimPanel
        id="project-trax"
        title="Project C — TRAX Virtual Robot (Conceptual Educational Simulation)"
        subtitle="Ultrasonic Distance Sensor -> Real-Time Task Scheduler -> Motor PWM Commands -> Telemetry Dashboard"
        badge="Lectures 1, 2, 8, 9, 10"
        footer="Educational model inspired by the TRAX embedded project — simplified for conceptual study, not a validated automotive safety controller."
        onReset={() => {
          setObstacleCm(45);
          setTargetSpeed(70);
          setRobotPos(15);
          setRobotRunning(false);
        }}
      >
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="space-y-3">
            <label className="block text-xs">
              <div className="flex justify-between mb-1">
                <span>Obstacle Distance (Ultrasonic)</span>
                <span className="font-mono text-[var(--accent-cyan)]">{obstacleCm} cm</span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                value={obstacleCm}
                onChange={(e) => setObstacleCm(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="block text-xs">
              <div className="flex justify-between mb-1">
                <span>Target Motor Speed (PWM)</span>
                <span className="font-mono">{targetSpeed}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={targetSpeed}
                onChange={(e) => setTargetSpeed(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <button
              type="button"
              onClick={() => setRobotRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 cursor-pointer"
            >
              {robotRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {robotRunning ? 'Pause TRAX' : 'Run TRAX'}
            </button>
          </div>
          <div className="lg:col-span-2 space-y-3">
            <div className="relative h-24 rounded border border-[var(--border-subtle)] bg-[var(--bg-code)] overflow-hidden flex items-center px-4">
              <div
                className="transition-all duration-200 flex items-center gap-2 px-3 py-2 rounded bg-cyan-500/20 border border-cyan-400 text-cyan-200 text-xs font-mono"
                style={{ marginLeft: `${Math.min(72, robotPos)}%` }}
              >
                <Bot className="w-4 h-4" />
                <span>TRAX</span>
              </div>
              <div className="ml-auto px-2 py-6 rounded bg-red-500/20 border border-red-500/60 text-red-300 text-[10px] font-mono">
                OBSTACLE
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="text-[10px] text-[var(--text-muted)]">Control State</div>
                <div
                  className={`font-bold ${
                    obstacleCm < 20 ? 'text-red-400' : obstacleCm < 40 ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {robotState}
                </div>
              </div>
              <div className="p-2 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="text-[10px] text-[var(--text-muted)]">Motor PWM Out</div>
                <div className="font-bold">
                  {obstacleCm < 20 ? '0%' : obstacleCm < 40 ? `${Math.round(targetSpeed * 0.4)}%` : `${targetSpeed}%`}
                </div>
              </div>
              <div className="p-2 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <div className="text-[10px] text-[var(--text-muted)]">Active RTOS Task</div>
                <div className="font-bold text-[var(--accent-cyan)]">
                  {obstacleCm < 20 ? 'SafetyBrake (P20)' : 'NavControl (P10)'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </SimPanel>

      {/* Project D: FPGA Digital Counter */}
      <SimPanel
        id="project-fpga-counter"
        title="Project D — FPGA Digital Counter (Clock -> Flip-Flops -> LUT Decoder -> 7-Segment)"
        subtitle="Demonstrates true hardware concurrency: synchronous 4-bit counter feeding combinational 7-segment LUTs"
        badge="Lectures 3, 4, 11"
      >
        <div className="grid md:grid-cols-3 gap-4 items-center">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFpgaCount((c) => (c + 1) % 10)}
                className="px-3 py-1.5 rounded text-xs font-semibold bg-[var(--accent-cyan)] text-slate-950 cursor-pointer"
              >
                Pulse Clock Edge
              </button>
              <button
                type="button"
                onClick={() => setFpgaClockOn((c) => !c)}
                className="px-3 py-1.5 rounded text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] cursor-pointer"
              >
                {fpgaClockOn ? 'Stop Auto-Clk' : 'Auto Clock'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFpgaClockOn(false);
                  setFpgaCount(0);
                }}
                className="p-1.5 rounded border border-[var(--border-subtle)] cursor-pointer"
                aria-label="Reset counter"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-3 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-mono text-xs space-y-1">
              <div className="flex items-center gap-1.5 text-[var(--accent-cyan)] font-sans font-semibold">
                <Binary className="w-3.5 h-3.5" />
                <span>4-Bit D-FF Register State</span>
              </div>
              <div>Q[3:0] = {fpgaCount.toString(2).padStart(4, '0')} (dec {fpgaCount})</div>
              <div>LUT[a..g] = {segs.join('')}</div>
            </div>
          </div>

          <div className="md:col-span-2 flex items-center justify-center p-4 rounded bg-[var(--bg-code)] border border-[var(--border-subtle)]">
            <svg viewBox="0 0 100 150" className="w-24 h-36">
              {/* a */}
              <rect x="20" y="10" width="60" height="12" rx="4" fill={segs[0] ? '#22d3ee' : '#1e293b'} />
              {/* b */}
              <rect x="80" y="22" width="12" height="50" rx="4" fill={segs[1] ? '#22d3ee' : '#1e293b'} />
              {/* c */}
              <rect x="80" y="82" width="12" height="50" rx="4" fill={segs[2] ? '#22d3ee' : '#1e293b'} />
              {/* d */}
              <rect x="20" y="132" width="60" height="12" rx="4" fill={segs[3] ? '#22d3ee' : '#1e293b'} />
              {/* e */}
              <rect x="8" y="82" width="12" height="50" rx="4" fill={segs[4] ? '#22d3ee' : '#1e293b'} />
              {/* f */}
              <rect x="8" y="22" width="12" height="50" rx="4" fill={segs[5] ? '#22d3ee' : '#1e293b'} />
              {/* g */}
              <rect x="20" y="71" width="60" height="12" rx="4" fill={segs[6] ? '#22d3ee' : '#1e293b'} />
            </svg>
          </div>
        </div>
      </SimPanel>
    </div>
  );
};
