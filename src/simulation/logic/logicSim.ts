import type { Bit } from '../core/types';

export type GateType = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';

export const ALL_GATES: GateType[] = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];

/**
 * Evaluate a standard digital logic gate for 1 or more binary inputs.
 */
export function evaluateGate(gate: GateType, inputs: Bit[]): Bit {
  if (inputs.length === 0) return 0;
  const bits = inputs.map((b) => (b ? 1 : 0) as Bit);

  switch (gate) {
    case 'NOT':
      return bits[0] === 1 ? 0 : 1;
    case 'AND':
      return bits.every((b) => b === 1) ? 1 : 0;
    case 'OR':
      return bits.some((b) => b === 1) ? 1 : 0;
    case 'NAND':
      return bits.every((b) => b === 1) ? 0 : 1;
    case 'NOR':
      return bits.some((b) => b === 1) ? 0 : 1;
    case 'XOR':
      return (bits.reduce<number>((acc, b) => acc ^ b, 0) & 1) as Bit;
    case 'XNOR':
      return ((bits.reduce<number>((acc, b) => acc ^ b, 0) ^ 1) & 1) as Bit;
  }
}

export interface TruthTableRow {
  index: number;
  inputs: Record<string, Bit>;
  inputValues: Bit[];
  output: Bit;
}

/**
 * Generate the complete truth table for a 1-input (NOT) or 2-input logic gate.
 */
export function generateGateTruthTable(gate: GateType): TruthTableRow[] {
  const varNames = gate === 'NOT' ? ['A'] : ['A', 'B'];
  const rowCount = 1 << varNames.length;
  const rows: TruthTableRow[] = [];

  for (let i = 0; i < rowCount; i++) {
    const inputValues: Bit[] = varNames.map((_, idx) =>
      ((i >> (varNames.length - 1 - idx)) & 1) as Bit,
    );
    const inputs: Record<string, Bit> = {};
    varNames.forEach((name, idx) => {
      inputs[name] = inputValues[idx];
    });
    rows.push({
      index: i,
      inputs,
      inputValues,
      output: evaluateGate(gate, inputValues),
    });
  }
  return rows;
}

// --- Recursive Descent Boolean Expression Parser ---

type Token =
  | { type: 'VAR'; value: string }
  | { type: 'CONST'; value: Bit }
  | { type: 'NOT' }
  | { type: 'POST_NOT' }
  | { type: 'AND' }
  | { type: 'OR' }
  | { type: 'XOR' }
  | { type: 'LPAREN' }
  | { type: 'RPAREN' };

function tokenizeBooleanExpr(expr: string): Token[] {
  const tokens: Token[] = [];
  const s = expr.trim();
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'LPAREN' });
      i++;
    } else if (ch === ')') {
      tokens.push({ type: 'RPAREN' });
      i++;
    } else if (ch === '!' || ch === '~') {
      tokens.push({ type: 'NOT' });
      i++;
    } else if (ch === "'") {
      tokens.push({ type: 'POST_NOT' });
      i++;
    } else if (ch === '&' || ch === '*' || ch === '·') {
      tokens.push({ type: 'AND' });
      i++;
    } else if (ch === '|' || ch === '+') {
      tokens.push({ type: 'OR' });
      i++;
    } else if (ch === '^') {
      tokens.push({ type: 'XOR' });
      i++;
    } else if (ch === '0' || ch === '1') {
      tokens.push({ type: 'CONST', value: (ch === '1' ? 1 : 0) as Bit });
      i++;
    } else if (/[A-Za-z]/.test(ch)) {
      tokens.push({ type: 'VAR', value: ch.toUpperCase() });
      i++;
    } else {
      throw new Error(`Unexpected character '${ch}' in Boolean expression: "${expr}"`);
    }
  }

  // Insert implicit AND between adjacent factors (e.g., AB -> A & B, A!B -> A & !B, )A -> ) & A, A'B -> A' & B)
  const expanded: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    if (expanded.length > 0) {
      const prev = expanded[expanded.length - 1];
      const prevEndsFactor =
        prev.type === 'VAR' ||
        prev.type === 'CONST' ||
        prev.type === 'RPAREN' ||
        prev.type === 'POST_NOT';
      const currStartsFactor =
        curr.type === 'VAR' ||
        curr.type === 'CONST' ||
        curr.type === 'LPAREN' ||
        curr.type === 'NOT';
      if (prevEndsFactor && currStartsFactor) {
        expanded.push({ type: 'AND' });
      }
    }
    expanded.push(curr);
  }

  return expanded;
}

/**
 * Evaluate a Boolean expression over variables (A, B, C, D, ...) supporting
 * !, ~, ', &, *, |, +, ^, implicit AND (e.g. AB, A'B), constants 0/1, and parentheses.
 */
export function evaluateBooleanExpr(expr: string, vars: Record<string, 0 | 1>): Bit {
  const trimmed = expr.trim();
  if (trimmed === '' || trimmed === '0') return 0;
  if (trimmed === '1') return 1;

  const upperVars: Record<string, Bit> = {};
  for (const [k, v] of Object.entries(vars)) {
    upperVars[k.toUpperCase()] = (v ? 1 : 0) as Bit;
  }

  const tokens = tokenizeBooleanExpr(trimmed);
  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    return tokens[pos++];
  }

  function parseOr(): Bit {
    let left = parseXor();
    while (peek()?.type === 'OR') {
      consume();
      const right = parseXor();
      left = (left | right) as Bit;
    }
    return left;
  }

  function parseXor(): Bit {
    let left = parseAnd();
    while (peek()?.type === 'XOR') {
      consume();
      const right = parseAnd();
      left = (left ^ right) as Bit;
    }
    return left;
  }

  function parseAnd(): Bit {
    let left = parseUnary();
    while (peek()?.type === 'AND') {
      consume();
      const right = parseUnary();
      left = (left & right) as Bit;
    }
    return left;
  }

  function parseUnary(): Bit {
    if (peek()?.type === 'NOT') {
      consume();
      return (parseUnary() ^ 1) as Bit;
    }
    let val = parsePrimary();
    while (peek()?.type === 'POST_NOT') {
      consume();
      val = (val ^ 1) as Bit;
    }
    return val;
  }

  function parsePrimary(): Bit {
    const tok = peek();
    if (!tok) {
      throw new Error(`Unexpected end of Boolean expression: "${expr}"`);
    }
    if (tok.type === 'CONST') {
      consume();
      return tok.value;
    }
    if (tok.type === 'VAR') {
      consume();
      return upperVars[tok.value] ?? 0;
    }
    if (tok.type === 'LPAREN') {
      consume();
      const val = parseOr();
      if (peek()?.type !== 'RPAREN') {
        throw new Error(`Missing closing parenthesis in Boolean expression: "${expr}"`);
      }
      consume();
      return val;
    }
    throw new Error(`Unexpected token in Boolean expression: "${expr}"`);
  }

  const result = parseOr();
  if (pos !== tokens.length) {
    throw new Error(`Trailing tokens in Boolean expression: "${expr}"`);
  }
  return result;
}

/**
 * Generate a truth table for an arbitrary Boolean expression.
 */
export function generateExprTruthTable(expr: string, varNames?: string[]): TruthTableRow[] {
  const detected =
    varNames ??
    Array.from(new Set((expr.toUpperCase().match(/[A-Z]/g) ?? ['A', 'B']).sort()));
  const vars = detected.length > 0 ? detected : ['A'];
  const rowCount = 1 << vars.length;
  const rows: TruthTableRow[] = [];

  for (let i = 0; i < rowCount; i++) {
    const inputValues: Bit[] = vars.map((_, idx) => ((i >> (vars.length - 1 - idx)) & 1) as Bit);
    const inputs: Record<string, Bit> = {};
    vars.forEach((v, idx) => {
      inputs[v] = inputValues[idx];
    });
    rows.push({
      index: i,
      inputs,
      inputValues,
      output: evaluateBooleanExpr(expr, inputs),
    });
  }
  return rows;
}

// --- K-Map Gray Code Grids & Quine-McCluskey Simplifier ---

export interface KMapCell {
  minterm: number;
  row: number;
  col: number;
  rowGray: string;
  colGray: string;
  value: 0 | 1 | 'X';
}

export interface KMapGroup {
  cells: number[];
  term: string;
  eliminatedVars: string[];
  mask: string;
}

export interface KMapResult {
  vars: 2 | 3 | 4;
  varNames: string[];
  rowLabels: string[];
  colLabels: string[];
  grid: KMapCell[][];
  groups: KMapGroup[];
  expression: string;
  verifiedEquivalent: boolean;
}

interface Implicant {
  mask: string; // e.g. '1-0-'
  minterms: number[];
  combined: boolean;
}

function toBitString(n: number, width: number): string {
  return n.toString(2).padStart(width, '0');
}

function combineMasks(a: string, b: string): string | null {
  let diff = 0;
  let result = '';
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) {
      result += a[i];
    } else {
      diff++;
      if (diff > 1) return null;
      result += '-';
    }
  }
  return diff === 1 ? result : null;
}

function maskToTerm(mask: string, varNames: string[]): { term: string; eliminatedVars: string[] } {
  const literals: string[] = [];
  const eliminatedVars: string[] = [];
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === '-') {
      eliminatedVars.push(varNames[i]);
    } else if (mask[i] === '1') {
      literals.push(varNames[i]);
    } else {
      literals.push(`${varNames[i]}'`);
    }
  }
  return {
    term: literals.length === 0 ? '1' : literals.join(''),
    eliminatedVars,
  };
}

function literalCount(mask: string): number {
  let c = 0;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] !== '-') c++;
  }
  return c;
}

function findPrimeImplicants(allOnesAndDC: number[], vars: number): Implicant[] {
  let current: Implicant[] = allOnesAndDC.map((m) => ({
    mask: toBitString(m, vars),
    minterms: [m],
    combined: false,
  }));

  const primes = new Map<string, Implicant>();

  while (current.length > 0) {
    const nextMap = new Map<string, Implicant>();

    for (let i = 0; i < current.length; i++) {
      for (let j = i + 1; j < current.length; j++) {
        const merged = combineMasks(current[i].mask, current[j].mask);
        if (merged !== null) {
          current[i].combined = true;
          current[j].combined = true;
          if (!nextMap.has(merged)) {
            const combinedMinterms = Array.from(
              new Set([...current[i].minterms, ...current[j].minterms]),
            ).sort((a, b) => a - b);
            nextMap.set(merged, {
              mask: merged,
              minterms: combinedMinterms,
              combined: false,
            });
          }
        }
      }
    }

    for (const imp of current) {
      if (!imp.combined && !primes.has(imp.mask)) {
        primes.set(imp.mask, imp);
      }
    }

    current = Array.from(nextMap.values());
  }

  return Array.from(primes.values());
}

function selectMinimumCover(primes: Implicant[], requiredMinterms: number[]): Implicant[] {
  const uncovered = new Set<number>(requiredMinterms);
  const selected: Implicant[] = [];

  // 1. Pick essential prime implicants
  let changed = true;
  while (changed && uncovered.size > 0) {
    changed = false;
    for (const m of Array.from(uncovered)) {
      const covering = primes.filter((p) => p.minterms.includes(m));
      if (covering.length === 1) {
        const essential = covering[0];
        if (!selected.includes(essential)) {
          selected.push(essential);
          essential.minterms.forEach((mt) => uncovered.delete(mt));
          changed = true;
        }
      }
    }
  }

  if (uncovered.size === 0) return selected;

  // 2. Exact branch-and-bound over remaining uncovered minterms (at most 16 cells for 4-var)
  const remainingMinterms = Array.from(uncovered);
  const remainingPrimes = primes.filter(
    (p) => !selected.includes(p) && p.minterms.some((m) => uncovered.has(m)),
  );

  let bestSolution: Implicant[] | null = null;
  let bestCost = Infinity;

  function search(chosen: Implicant[], coveredMask: number, startIdx: number): void {
    const cost = chosen.length * 100 + chosen.reduce((acc, p) => acc + literalCount(p.mask), 0);
    if (cost >= bestCost) return;

    const allCoveredMask = (1 << remainingMinterms.length) - 1;
    if (coveredMask === allCoveredMask) {
      bestCost = cost;
      bestSolution = [...chosen];
      return;
    }

    // Find first uncovered minterm index
    let firstUncoveredBit = 0;
    while ((coveredMask & (1 << firstUncoveredBit)) !== 0) {
      firstUncoveredBit++;
    }
    const targetMinterm = remainingMinterms[firstUncoveredBit];

    for (let i = startIdx; i < remainingPrimes.length; i++) {
      const p = remainingPrimes[i];
      if (!p.minterms.includes(targetMinterm)) continue;
      let newMask = coveredMask;
      for (let k = 0; k < remainingMinterms.length; k++) {
        if (p.minterms.includes(remainingMinterms[k])) {
          newMask |= 1 << k;
        }
      }
      chosen.push(p);
      search(chosen, newMask, i + 1);
      chosen.pop();
    }
  }

  search([], 0, 0);

  if (bestSolution) {
    selected.push(...(bestSolution as Implicant[]));
  }
  return selected;
}

/**
 * Build a 2-, 3-, or 4-variable K-Map Gray code grid and compute the minimal SOP
 * expression using Quine-McCluskey with exact minimum cover & equivalence verification.
 */
export function simplifyKMap(
  vars: 2 | 3 | 4,
  minterms: number[],
  dontCares: number[] = [],
): KMapResult {
  const maxMinterm = (1 << vars) - 1;
  const varNames = ['A', 'B', 'C', 'D'].slice(0, vars);
  const cleanMinterms = Array.from(
    new Set(minterms.filter((m) => Number.isInteger(m) && m >= 0 && m <= maxMinterm)),
  ).sort((a, b) => a - b);
  const mintermSet = new Set(cleanMinterms);
  const cleanDC = Array.from(
    new Set(
      dontCares.filter(
        (m) => Number.isInteger(m) && m >= 0 && m <= maxMinterm && !mintermSet.has(m),
      ),
    ),
  ).sort((a, b) => a - b);
  const dcSet = new Set(cleanDC);

  const gray1 = ['0', '1'];
  const gray2 = ['00', '01', '11', '10'];
  const rowLabels = vars === 4 ? gray2 : gray1;
  const colLabels = vars === 2 ? gray1 : gray2;

  const grid: KMapCell[][] = rowLabels.map((rowGray, r) =>
    colLabels.map((colGray, c) => {
      const minterm = parseInt(rowGray + colGray, 2);
      const value: 0 | 1 | 'X' = mintermSet.has(minterm) ? 1 : dcSet.has(minterm) ? 'X' : 0;
      return { minterm, row: r, col: c, rowGray, colGray, value };
    }),
  );

  let groups: KMapGroup[] = [];
  let expression = '0';

  if (cleanMinterms.length > 0) {
    const allCovered = Array.from(new Set([...cleanMinterms, ...cleanDC])).sort((a, b) => a - b);
    const primes = findPrimeImplicants(allCovered, vars);
    const chosen = selectMinimumCover(primes, cleanMinterms);

    groups = chosen.map((imp) => {
      const { term, eliminatedVars } = maskToTerm(imp.mask, varNames);
      return {
        cells: imp.minterms,
        term,
        eliminatedVars,
        mask: imp.mask,
      };
    });

    expression = groups.length === 0 ? '0' : groups.map((g) => g.term).join(' + ');
  }

  // Verify equivalence against original truth table for every non-don't-care cell
  let verifiedEquivalent = true;
  for (let m = 0; m <= maxMinterm; m++) {
    if (dcSet.has(m)) continue;
    const varValues: Record<string, Bit> = {};
    for (let b = 0; b < vars; b++) {
      varValues[varNames[b]] = ((m >> (vars - 1 - b)) & 1) as Bit;
    }
    const expected: Bit = mintermSet.has(m) ? 1 : 0;
    const actual = evaluateBooleanExpr(expression, varValues);
    if (actual !== expected) {
      verifiedEquivalent = false;
      break;
    }
  }

  return {
    vars,
    varNames,
    rowLabels,
    colLabels,
    grid,
    groups,
    expression,
    verifiedEquivalent,
  };
}

// --- Combinational Circuit DAG Evaluator ---

export interface CircuitNode {
  id: string;
  type: 'INPUT' | 'OUTPUT' | GateType;
  label?: string;
  value?: Bit;
}

export interface CircuitEdge {
  id: string;
  from: string;
  to: string;
  toPort?: number;
}

export interface CircuitEvalResult {
  nodeValues: Record<string, Bit | null>;
  outputs: Record<string, Bit | null>;
  hasCycle: boolean;
  cycleNodes: string[];
  unconnectedInputs: string[];
  evaluationOrder: string[];
}

/**
 * Evaluate a combinational logic circuit DAG with cycle detection,
 * unconnected input detection, and topological signal propagation.
 */
export function evaluateCircuit(nodes: CircuitNode[], edges: CircuitEdge[]): CircuitEvalResult {
  const nodeMap = new Map<string, CircuitNode>();
  const inDegree = new Map<string, number>();
  const outgoing = new Map<string, string[]>();
  const incoming = new Map<string, CircuitEdge[]>();

  for (const node of nodes) {
    nodeMap.set(node.id, node);
    inDegree.set(node.id, 0);
    outgoing.set(node.id, []);
    incoming.set(node.id, []);
  }

  for (const edge of edges) {
    if (!nodeMap.has(edge.from) || !nodeMap.has(edge.to)) continue;
    outgoing.get(edge.from)!.push(edge.to);
    incoming.get(edge.to)!.push(edge);
    inDegree.set(edge.to, (inDegree.get(edge.to) ?? 0) + 1);
  }

  // Kahn's topological sort
  const queue: string[] = [];
  for (const node of nodes) {
    if ((inDegree.get(node.id) ?? 0) === 0) {
      queue.push(node.id);
    }
  }

  const evaluationOrder: string[] = [];
  while (queue.length > 0) {
    const id = queue.shift()!;
    evaluationOrder.push(id);
    for (const next of outgoing.get(id) ?? []) {
      const deg = (inDegree.get(next) ?? 1) - 1;
      inDegree.set(next, deg);
      if (deg === 0) {
        queue.push(next);
      }
    }
  }

  const visitedSet = new Set(evaluationOrder);
  const cycleNodes = nodes.filter((n) => !visitedSet.has(n.id)).map((n) => n.id);
  const hasCycle = cycleNodes.length > 0;

  const nodeValues: Record<string, Bit | null> = {};
  const outputs: Record<string, Bit | null> = {};
  const unconnectedInputs: string[] = [];

  for (const node of nodes) {
    nodeValues[node.id] = null;
  }

  for (const id of evaluationOrder) {
    const node = nodeMap.get(id)!;
    const inEdges = (incoming.get(id) ?? []).slice().sort((a, b) => (a.toPort ?? 0) - (b.toPort ?? 0));

    if (node.type === 'INPUT') {
      nodeValues[id] = (node.value ? 1 : 0) as Bit;
      continue;
    }

    const requiredInputs = node.type === 'NOT' || node.type === 'OUTPUT' ? 1 : 2;
    const driverVals = inEdges
      .map((e) => nodeValues[e.from])
      .filter((v): v is Bit => v !== null && v !== undefined);

    if (inEdges.length < requiredInputs || driverVals.length < requiredInputs) {
      unconnectedInputs.push(id);
      nodeValues[id] = null;
      if (node.type === 'OUTPUT') {
        outputs[id] = null;
      }
      continue;
    }

    if (node.type === 'OUTPUT') {
      nodeValues[id] = driverVals[0];
      outputs[id] = driverVals[0];
    } else {
      nodeValues[id] = evaluateGate(node.type, driverVals);
    }
  }

  // Ensure any OUTPUT nodes in cycles are still represented in outputs map
  for (const node of nodes) {
    if (node.type === 'OUTPUT' && !(node.id in outputs)) {
      outputs[node.id] = null;
    }
  }

  return {
    nodeValues,
    outputs,
    hasCycle,
    cycleNodes,
    unconnectedInputs,
    evaluationOrder,
  };
}
