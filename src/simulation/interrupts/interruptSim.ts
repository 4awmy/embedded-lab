export interface InterruptPipelineConfig {
  eventOccurred: boolean;
  clockEnabled: boolean;
  pinConfigured: boolean;
  edgeMatch: boolean;
  maskedInPeripheral: boolean;
  nvicEnabled: boolean;
  icrCleared: boolean;
}

export type InterruptStageId =
  | 'event'
  | 'clock'
  | 'pin_config'
  | 'edge_detect'
  | 'peripheral_mask'
  | 'nvic'
  | 'isr'
  | 'icr_clear';

export interface InterruptStageStatus {
  stage: InterruptStageId;
  label: string;
  passed: boolean;
  note: string;
}

export interface InterruptPipelineResult {
  status: 'blocked' | 'serviced' | 'infinite_refire';
  blockedAt: InterruptStageId | null;
  risPending: boolean;
  misAsserted: boolean;
  isrExecuted: boolean;
  infiniteRefire: boolean;
  summary: string;
  stages: InterruptStageStatus[];
}

/**
 * Evaluate the hardware interrupt pipeline from external event to ISR & ICR flag clear.
 */
export function evaluateInterruptPipeline(config: InterruptPipelineConfig): InterruptPipelineResult {
  const stages: InterruptStageStatus[] = [];

  const addStage = (stage: InterruptStageId, label: string, passed: boolean, note: string) => {
    stages.push({ stage, label, passed, note });
  };

  if (!config.eventOccurred) {
    addStage('event', 'External Event', false, 'No external hardware event occurred.');
    return {
      status: 'blocked',
      blockedAt: 'event',
      risPending: false,
      misAsserted: false,
      isrExecuted: false,
      infiniteRefire: false,
      summary: 'Idle: No external event occurred.',
      stages,
    };
  }
  addStage('event', 'External Event', true, 'External signal transition occurred.');

  if (!config.clockEnabled) {
    addStage('clock', 'Peripheral Clock', false, 'Peripheral clock is disabled in RCGCGPIO.');
    return {
      status: 'blocked',
      blockedAt: 'clock',
      risPending: false,
      misAsserted: false,
      isrExecuted: false,
      infiniteRefire: false,
      summary: 'Blocked at Clock Gate: Peripheral clock is disabled.',
      stages,
    };
  }
  addStage('clock', 'Peripheral Clock', true, 'Peripheral clock enabled.');

  if (!config.pinConfigured) {
    addStage('pin_config', 'Pin Configuration', false, 'Pin not configured as digital input.');
    return {
      status: 'blocked',
      blockedAt: 'pin_config',
      risPending: false,
      misAsserted: false,
      isrExecuted: false,
      infiniteRefire: false,
      summary: 'Blocked at Pin Config: Pin DEN/DIR not configured for input sensing.',
      stages,
    };
  }
  addStage('pin_config', 'Pin Configuration', true, 'Pin configured for digital input.');

  if (!config.edgeMatch) {
    addStage('edge_detect', 'Edge/Level Detect', false, 'Transition does not match IS/IBE/IEV.');
    return {
      status: 'blocked',
      blockedAt: 'edge_detect',
      risPending: false,
      misAsserted: false,
      isrExecuted: false,
      infiniteRefire: false,
      summary: 'Blocked at Edge Detector: Signal did not match configured trigger edge/level.',
      stages,
    };
  }
  addStage('edge_detect', 'Edge/Level Detect', true, 'Trigger condition matched; RIS flag latched.');

  if (config.maskedInPeripheral) {
    addStage(
      'peripheral_mask',
      'Peripheral IM Mask',
      false,
      'Masked in GPIOIM (RIS=1, MIS=0 — not forwarded to NVIC).',
    );
    return {
      status: 'blocked',
      blockedAt: 'peripheral_mask',
      risPending: true,
      misAsserted: false,
      isrExecuted: false,
      infiniteRefire: false,
      summary: 'Blocked at Peripheral Mask: RIS is pending, but GPIOIM masks it from NVIC.',
      stages,
    };
  }
  addStage('peripheral_mask', 'Peripheral IM Mask', true, 'Unmasked in GPIOIM; MIS asserted.');

  if (!config.nvicEnabled) {
    addStage(
      'nvic',
      'Cortex-M NVIC Enable',
      false,
      'IRQ disabled in NVIC ISER; interrupt remains pending.',
    );
    return {
      status: 'blocked',
      blockedAt: 'nvic',
      risPending: true,
      misAsserted: true,
      isrExecuted: false,
      infiniteRefire: false,
      summary: 'Blocked at NVIC: Interrupt is pending but disabled in NVIC ISER.',
      stages,
    };
  }
  addStage('nvic', 'Cortex-M NVIC Enable', true, 'NVIC accepts IRQ and vectors to ISR.');
  addStage('isr', 'ISR Execution', true, 'CPU stacks context and executes ISR.');

  if (!config.icrCleared) {
    addStage(
      'icr_clear',
      'Clear Flag (GPIOICR)',
      false,
      'ISR did not write 1 to GPIOICR — interrupt stays asserted and re-fires infinitely!',
    );
    return {
      status: 'infinite_refire',
      blockedAt: 'icr_clear',
      risPending: true,
      misAsserted: true,
      isrExecuted: true,
      infiniteRefire: true,
      summary: 'Fault: ISR executed without clearing ICR flag — infinite re-firing loop!',
      stages,
    };
  }

  addStage('icr_clear', 'Clear Flag (GPIOICR)', true, 'Flag cleared in GPIOICR; returns cleanly.');
  return {
    status: 'serviced',
    blockedAt: null,
    risPending: false,
    misAsserted: false,
    isrExecuted: true,
    infiniteRefire: false,
    summary: 'Serviced cleanly: ISR ran and cleared the pending flag.',
    stages,
  };
}

// --- Cortex-M NVIC Priority & Nesting Simulator ---

export interface NvicRequest {
  id: string;
  name: string;
  arrival: number;
  duration: number;
  priority: number; // Cortex-M convention: LOWER number = HIGHER priority (0 is highest)
}

export interface NvicTimelineTick {
  time: number;
  activeIrqId: string | null;
  activeIrqName: string;
  nestingDepth: number;
  stack: string[];
  preemptedId: string | null;
}

export interface NvicIrqMetrics {
  id: string;
  name: string;
  priority: number;
  arrival: number;
  duration: number;
  startTime: number;
  completionTime: number;
  latency: number;
  responseTime: number;
}

export interface NvicScheduleResult {
  timeline: NvicTimelineTick[];
  metrics: NvicIrqMetrics[];
  maxNestingDepth: number;
  preemptions: number;
  totalTime: number;
}

/**
 * Simulate ARM Cortex-M NVIC preemptive interrupt nesting where a LOWER numeric priority
 * preempts a HIGHER numeric priority (0 = highest urgency).
 */
export function simulateNvicSchedule(requests: NvicRequest[]): NvicScheduleResult {
  if (requests.length === 0) {
    return { timeline: [], metrics: [], maxNestingDepth: 0, preemptions: 0, totalTime: 0 };
  }

  interface LiveIrq extends NvicRequest {
    remaining: number;
    startTime: number | null;
    completionTime: number;
  }

  const irqs: LiveIrq[] = requests.map((r) => ({
    ...r,
    remaining: Math.max(1, Math.floor(r.duration)),
    startTime: null,
    completionTime: 0,
  }));

  const timeline: NvicTimelineTick[] = [];
  const stack: LiveIrq[] = [];
  let maxNestingDepth = 0;
  let preemptions = 0;
  let completed = 0;
  let t = 0;
  const maxPossibleTime =
    Math.max(...irqs.map((r) => r.arrival)) + irqs.reduce((s, r) => s + r.remaining, 0) + 1;

  while (completed < irqs.length && t < maxPossibleTime) {
    // Find highest-priority (lowest priority number) pending IRQ not currently on stack
    const pending = irqs
      .filter((r) => r.arrival <= t && r.remaining > 0 && !stack.includes(r))
      .sort((a, b) => a.priority - b.priority || a.arrival - b.arrival || a.id.localeCompare(b.id));

    let preemptedId: string | null = null;
    if (pending.length > 0) {
      const candidate = pending[0];
      const current = stack.length > 0 ? stack[stack.length - 1] : null;
      if (!current) {
        stack.push(candidate);
      } else if (candidate.priority < current.priority) {
        // Strictly higher priority (lower number) preempts current ISR
        preemptedId = current.id;
        preemptions++;
        stack.push(candidate);
      }
    }

    const active = stack.length > 0 ? stack[stack.length - 1] : null;
    if (stack.length > maxNestingDepth) {
      maxNestingDepth = stack.length;
    }

    if (active) {
      if (active.startTime === null) {
        active.startTime = t;
      }
      timeline.push({
        time: t,
        activeIrqId: active.id,
        activeIrqName: active.name,
        nestingDepth: stack.length,
        stack: stack.map((s) => s.id),
        preemptedId,
      });

      active.remaining--;
      if (active.remaining === 0) {
        active.completionTime = t + 1;
        stack.pop();
        completed++;
      }
    } else {
      timeline.push({
        time: t,
        activeIrqId: null,
        activeIrqName: 'Main Thread',
        nestingDepth: 0,
        stack: [],
        preemptedId: null,
      });
    }

    t++;
  }

  const metrics: NvicIrqMetrics[] = irqs.map((r) => ({
    id: r.id,
    name: r.name,
    priority: r.priority,
    arrival: r.arrival,
    duration: r.duration,
    startTime: r.startTime ?? r.arrival,
    completionTime: r.completionTime,
    latency: (r.startTime ?? r.arrival) - r.arrival,
    responseTime: r.completionTime - r.arrival,
  }));

  return {
    timeline,
    metrics,
    maxNestingDepth,
    preemptions,
    totalTime: timeline.length,
  };
}

// --- Polling vs Interrupt Comparator ---

export interface PollingVsInterruptResult {
  eventTime: number;
  pollingPeriod: number;
  isrLatency: number;
  workDuration: number;
  pollingDetectedAt: number;
  pollingDetectionLatency: number;
  pollingCompletionTime: number;
  interruptDetectedAt: number;
  interruptDetectionLatency: number;
  interruptCompletionTime: number;
  latencySaved: number;
  winner: 'interrupt' | 'polling' | 'tie';
}

/**
 * Compare worst/actual response latency of periodic polling vs hardware interrupt servicing.
 */
export function comparePollingVsInterrupt(
  eventTime: number,
  pollingPeriod: number,
  isrLatency: number,
  workDuration: number,
): PollingVsInterruptResult {
  const period = Math.max(1e-9, pollingPeriod);
  const pollingDetectedAt = Math.ceil(eventTime / period) * period;
  const pollingDetectionLatency = pollingDetectedAt - eventTime;
  const pollingCompletionTime = pollingDetectedAt + workDuration;

  const interruptDetectedAt = eventTime + isrLatency;
  const interruptDetectionLatency = isrLatency;
  const interruptCompletionTime = interruptDetectedAt + workDuration;

  const latencySaved = pollingDetectionLatency - interruptDetectionLatency;
  const winner: 'interrupt' | 'polling' | 'tie' =
    latencySaved > 1e-9 ? 'interrupt' : latencySaved < -1e-9 ? 'polling' : 'tie';

  return {
    eventTime,
    pollingPeriod: period,
    isrLatency,
    workDuration,
    pollingDetectedAt,
    pollingDetectionLatency,
    pollingCompletionTime,
    interruptDetectedAt,
    interruptDetectionLatency,
    interruptCompletionTime,
    latencySaved,
    winner,
  };
}
