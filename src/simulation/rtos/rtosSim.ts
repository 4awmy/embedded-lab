export type RtosThreadKind = 'Hwi' | 'Swi' | 'Task' | 'Idle';

export interface RtosTaskInput {
  id: string;
  name: string;
  priority: number; // TI-RTOS / SYS/BIOS convention: LARGER number = HIGHER priority (0..31)
  arrival: number;
  execution: number;
  deadline?: number;
  kind?: 'Hwi' | 'Swi' | 'Task';
  /** Optional: task blocks after executing this many ticks of its own work */
  blockAtExecTick?: number;
  /** Optional: absolute simulation time when a blocked task becomes ready again */
  unblockAtTime?: number;
}

export interface RtosTimelineTick {
  time: number;
  activeTaskId: string;
  activeTaskName: string;
  activeKind: RtosThreadKind;
  readyIds: string[];
  blockedIds: string[];
}

export interface RtosGanttBlock {
  taskId: string;
  taskName: string;
  kind: RtosThreadKind;
  start: number;
  end: number;
  duration: number;
}

export interface RtosTaskMetrics {
  id: string;
  name: string;
  kind: 'Hwi' | 'Swi' | 'Task';
  priority: number;
  arrival: number;
  execution: number;
  deadline: number | null;
  startTime: number | null;
  completionTime: number | null;
  waitingTime: number;
  responseTime: number | null;
  completed: boolean;
  deadlineMissed: boolean;
}

export interface RtosScheduleResult {
  timeline: RtosTimelineTick[];
  ganttBlocks: RtosGanttBlock[];
  metrics: RtosTaskMetrics[];
  idleTicks: number;
  preemptions: number;
  utilizationPct: number;
}

const KIND_RANK: Record<RtosThreadKind, number> = {
  Hwi: 3,
  Swi: 2,
  Task: 1,
  Idle: 0,
};

/**
 * Simulate TI-RTOS / SYS/BIOS fixed-priority preemptive scheduling:
 * - Thread hierarchy: Hwi > Swi > Task > Idle
 * - Within the same level, LARGER numeric priority = HIGHER priority (0..31)
 * - Deterministic tie-breaking by task ID (lexicographical)
 */
export function simulateRtosSchedule(
  tasks: RtosTaskInput[],
  maxTime: number,
): RtosScheduleResult {
  const horizon = Math.max(0, Math.floor(maxTime));

  interface LiveTask {
    id: string;
    name: string;
    kind: 'Hwi' | 'Swi' | 'Task';
    priority: number;
    arrival: number;
    execution: number;
    deadline: number | null;
    blockAtExecTick: number | null;
    unblockAtTime: number | null;
    executed: number;
    remaining: number;
    startTime: number | null;
    completionTime: number | null;
    waitingTicks: number;
    blocked: boolean;
    hasBlockedOnce: boolean;
  }

  const liveTasks: LiveTask[] = tasks.map((t) => ({
    id: t.id,
    name: t.name,
    kind: t.kind ?? 'Task',
    priority: t.priority,
    arrival: t.arrival,
    execution: Math.max(1, Math.floor(t.execution)),
    deadline: t.deadline ?? null,
    blockAtExecTick: t.blockAtExecTick ?? null,
    unblockAtTime: t.unblockAtTime ?? null,
    executed: 0,
    remaining: Math.max(1, Math.floor(t.execution)),
    startTime: null,
    completionTime: null,
    waitingTicks: 0,
    blocked: false,
    hasBlockedOnce: false,
  }));

  const timeline: RtosTimelineTick[] = [];
  let idleTicks = 0;
  let preemptions = 0;
  let prevActiveId: string | null = null;

  for (let t = 0; t < horizon; t++) {
    // Check unblocking events at time t
    for (const task of liveTasks) {
      if (task.blocked && task.unblockAtTime !== null && t >= task.unblockAtTime) {
        task.blocked = false;
      }
    }

    const ready = liveTasks
      .filter((task) => task.arrival <= t && task.remaining > 0 && !task.blocked)
      .sort(
        (a, b) =>
          KIND_RANK[b.kind] - KIND_RANK[a.kind] ||
          b.priority - a.priority ||
          a.id.localeCompare(b.id),
      );

    const blockedIds = liveTasks
      .filter((task) => task.arrival <= t && task.remaining > 0 && task.blocked)
      .map((task) => task.id);

    const active = ready.length > 0 ? ready[0] : null;

    if (active) {
      if (prevActiveId !== null && prevActiveId !== 'IDLE' && prevActiveId !== active.id) {
        const prevTask = liveTasks.find((x) => x.id === prevActiveId);
        if (prevTask && prevTask.remaining > 0 && !prevTask.blocked) {
          preemptions++;
        }
      }

      if (active.startTime === null) {
        active.startTime = t;
      }

      // Increment waiting time for ready-but-not-running tasks
      for (let i = 1; i < ready.length; i++) {
        ready[i].waitingTicks++;
      }

      timeline.push({
        time: t,
        activeTaskId: active.id,
        activeTaskName: active.name,
        activeKind: active.kind,
        readyIds: ready.map((r) => r.id),
        blockedIds,
      });

      active.executed++;
      active.remaining--;
      prevActiveId = active.id;

      if (active.remaining === 0) {
        active.completionTime = t + 1;
      } else if (
        !active.hasBlockedOnce &&
        active.blockAtExecTick !== null &&
        active.executed === active.blockAtExecTick
      ) {
        active.blocked = true;
        active.hasBlockedOnce = true;
      }
    } else {
      idleTicks++;
      timeline.push({
        time: t,
        activeTaskId: 'IDLE',
        activeTaskName: 'Idle',
        activeKind: 'Idle',
        readyIds: [],
        blockedIds,
      });
      prevActiveId = 'IDLE';
    }
  }

  // Merge contiguous timeline ticks into Gantt blocks
  const ganttBlocks: RtosGanttBlock[] = [];
  for (const tick of timeline) {
    const last = ganttBlocks[ganttBlocks.length - 1];
    if (last && last.taskId === tick.activeTaskId && last.end === tick.time) {
      last.end = tick.time + 1;
      last.duration = last.end - last.start;
    } else {
      ganttBlocks.push({
        taskId: tick.activeTaskId,
        taskName: tick.activeTaskName,
        kind: tick.activeKind,
        start: tick.time,
        end: tick.time + 1,
        duration: 1,
      });
    }
  }

  const metrics: RtosTaskMetrics[] = liveTasks.map((task) => {
    const completed = task.completionTime !== null;
    const responseTime = completed ? task.completionTime! - task.arrival : null;
    const deadlineMissed =
      task.deadline !== null
        ? completed
          ? task.completionTime! > task.deadline
          : horizon >= task.deadline
        : false;

    return {
      id: task.id,
      name: task.name,
      kind: task.kind,
      priority: task.priority,
      arrival: task.arrival,
      execution: task.execution,
      deadline: task.deadline,
      startTime: task.startTime,
      completionTime: task.completionTime,
      waitingTime: task.waitingTicks,
      responseTime,
      completed,
      deadlineMissed,
    };
  });

  const utilizationPct = horizon > 0 ? ((horizon - idleTicks) / horizon) * 100 : 0;

  return {
    timeline,
    ganttBlocks,
    metrics,
    idleTicks,
    preemptions,
    utilizationPct,
  };
}

// --- Binary & Counting Semaphore Simulator ---

export type SemaphoreMode = 'binary' | 'counting';

export interface SemaphoreState {
  mode: SemaphoreMode;
  count: number;
  maxCount: number;
  waitQueue: string[];
  lastEvent: string;
}

export interface SemaphoreAction {
  type: 'pend' | 'post';
  taskId: string;
}

export interface SemaphoreStepResult {
  state: SemaphoreState;
  outcome: 'acquired' | 'blocked' | 'unblocked' | 'posted' | 'saturated';
  unblockedTaskId: string | null;
}

/**
 * Create an initial binary or counting semaphore state.
 */
export function createSemaphore(
  mode: SemaphoreMode = 'binary',
  initialCount: number = 1,
  maxCount: number = mode === 'binary' ? 1 : 8,
): SemaphoreState {
  const safeMax = mode === 'binary' ? 1 : Math.max(1, Math.floor(maxCount));
  const safeInit = Math.max(0, Math.min(safeMax, Math.floor(initialCount)));
  return {
    mode,
    count: safeInit,
    maxCount: safeMax,
    waitQueue: [],
    lastEvent: `Initialized ${mode} semaphore (count=${safeInit}, max=${safeMax}).`,
  };
}

/**
 * Step a binary or counting semaphore with a Semaphore_pend or Semaphore_post action.
 */
export function stepSemaphore(
  state: SemaphoreState,
  action: SemaphoreAction,
): SemaphoreStepResult {
  const queue = [...state.waitQueue];

  if (action.type === 'pend') {
    if (state.count > 0) {
      const nextCount = state.count - 1;
      return {
        state: {
          ...state,
          count: nextCount,
          waitQueue: queue,
          lastEvent: `${action.taskId} acquired semaphore (count -> ${nextCount}).`,
        },
        outcome: 'acquired',
        unblockedTaskId: null,
      };
    }

    if (!queue.includes(action.taskId)) {
      queue.push(action.taskId);
    }
    return {
      state: {
        ...state,
        waitQueue: queue,
        lastEvent: `${action.taskId} blocked on semaphore (count=0, queued).`,
      },
      outcome: 'blocked',
      unblockedTaskId: null,
    };
  }

  // action.type === 'post'
  if (queue.length > 0) {
    const unblockedTaskId = queue.shift()!;
    return {
      state: {
        ...state,
        waitQueue: queue,
        lastEvent: `${action.taskId} posted semaphore -> unblocked ${unblockedTaskId}.`,
      },
      outcome: 'unblocked',
      unblockedTaskId,
    };
  }

  if (state.count < state.maxCount) {
    const nextCount = state.count + 1;
    return {
      state: {
        ...state,
        count: nextCount,
        waitQueue: queue,
        lastEvent: `${action.taskId} posted semaphore (count -> ${nextCount}).`,
      },
      outcome: 'posted',
      unblockedTaskId: null,
    };
  }

  return {
    state: {
      ...state,
      waitQueue: queue,
      lastEvent: `${action.taskId} posted semaphore, already at maxCount=${state.maxCount}.`,
    },
    outcome: 'saturated',
    unblockedTaskId: null,
  };
}
