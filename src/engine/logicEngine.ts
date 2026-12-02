import {
  Bit,
  CircuitNode,
  EvaluationResult,
  NodeType,
  ScenarioTask,
  Wire,
} from '../types/logic';

export function getInputPortCount(type: NodeType): 0 | 1 | 2 {
  if (type === 'INPUT' || type === 'CLOCK') return 0;
  if (type === 'NOT' || type === 'OUTPUT' || type === 'BUZZER') return 1;
  return 2;
}

export function hasOutputPort(type: NodeType): boolean {
  return type !== 'OUTPUT' && type !== 'BUZZER';
}

export function evaluateGate(type: NodeType, in0: Bit, in1: Bit = 0): Bit {
  switch (type) {
    case 'AND':
      return in0 === 1 && in1 === 1 ? 1 : 0;
    case 'OR':
      return in0 === 1 || in1 === 1 ? 1 : 0;
    case 'NOT':
      return in0 === 1 ? 0 : 1;
    case 'NAND':
      return in0 === 1 && in1 === 1 ? 0 : 1;
    case 'NOR':
      return in0 === 1 || in1 === 1 ? 0 : 1;
    case 'XOR':
      return in0 !== in1 ? 1 : 0;
    case 'OUTPUT':
    case 'BUZZER':
      return in0;
    default:
      return 0;
  }
}

export function evaluateCircuit(
  nodes: CircuitNode[],
  wires: Wire[]
): EvaluationResult {
  const nodeMap = new Map<string, CircuitNode>();
  const adjacency = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const node of nodes) {
    nodeMap.set(node.id, node);
    adjacency.set(node.id, []);
    inDegree.set(node.id, 0);
  }

  // Track unique parent -> child edges for topological sort
  const seenEdges = new Set<string>();
  for (const wire of wires) {
    if (!nodeMap.has(wire.fromNodeId) || !nodeMap.has(wire.toNodeId)) continue;
    const edgeKey = `${wire.fromNodeId}->${wire.toNodeId}`;
    if (!seenEdges.has(edgeKey)) {
      seenEdges.add(edgeKey);
      adjacency.get(wire.fromNodeId)!.push(wire.toNodeId);
      inDegree.set(wire.toNodeId, (inDegree.get(wire.toNodeId) ?? 0) + 1);
    }
  }

  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const topoOrder: string[] = [];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    topoOrder.push(curr);
    for (const next of adjacency.get(curr) ?? []) {
      const nextDeg = (inDegree.get(next) ?? 0) - 1;
      inDegree.set(next, nextDeg);
      if (nextDeg === 0) queue.push(next);
    }
  }

  const cycleNodeIds = nodes
    .filter((n) => !topoOrder.includes(n.id))
    .map((n) => n.id);
  const hasCycle = cycleNodeIds.length > 0;

  const nodeValues: Record<string, Bit> = {};
  const portValues: Record<string, { in0?: Bit; in1?: Bit; out: Bit }> = {};

  // Initialize source nodes first
  for (const node of nodes) {
    if (node.type === 'INPUT' || node.type === 'CLOCK') {
      nodeValues[node.id] = node.value;
      portValues[node.id] = { out: node.value };
    } else {
      nodeValues[node.id] = 0;
      portValues[node.id] = { out: 0 };
    }
  }

  const incomingWireLookup = new Map<string, Wire>();
  for (const wire of wires) {
    incomingWireLookup.set(`${wire.toNodeId}:${wire.toPort}`, wire);
  }

  const evalOrder = [...topoOrder, ...cycleNodeIds];
  for (const nodeId of evalOrder) {
    const node = nodeMap.get(nodeId);
    if (!node) continue;
    if (node.type === 'INPUT' || node.type === 'CLOCK') {
      nodeValues[node.id] = node.value;
      portValues[node.id] = { out: node.value };
      continue;
    }

    const w0 = incomingWireLookup.get(`${node.id}:in0`);
    const w1 = incomingWireLookup.get(`${node.id}:in1`);
    const in0: Bit = w0 ? nodeValues[w0.fromNodeId] ?? 0 : 0;
    const in1: Bit = w1 ? nodeValues[w1.fromNodeId] ?? 0 : 0;
    const out = evaluateGate(node.type, in0, in1);

    nodeValues[node.id] = out;
    portValues[node.id] = {
      in0,
      in1: getInputPortCount(node.type) === 2 ? in1 : undefined,
      out,
    };
  }

  const wireValues: Record<string, Bit> = {};
  for (const wire of wires) {
    wireValues[wire.id] = nodeValues[wire.fromNodeId] ?? 0;
  }

  return {
    nodeValues,
    portValues,
    wireValues,
    hasCycle,
    cycleNodeIds,
  };
}

export interface LiveTruthTableData {
  inputNodes: CircuitNode[];
  outputNodes: CircuitNode[];
  rows: { inputs: Bit[]; outputs: Bit[] }[];
  tooManyInputs: boolean;
  hasCycle: boolean;
}

export function generateLiveTruthTable(
  nodes: CircuitNode[],
  wires: Wire[]
): LiveTruthTableData {
  const inputNodes = nodes
    .filter((n) => n.type === 'INPUT' || n.type === 'CLOCK')
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const outputNodes = nodes
    .filter((n) => n.type === 'OUTPUT' || n.type === 'BUZZER')
    .sort((a, b) => a.y - b.y || a.x - b.x);

  if (inputNodes.length === 0 || outputNodes.length === 0) {
    return {
      inputNodes,
      outputNodes,
      rows: [],
      tooManyInputs: false,
      hasCycle: false,
    };
  }

  if (inputNodes.length > 4) {
    return {
      inputNodes,
      outputNodes,
      rows: [],
      tooManyInputs: true,
      hasCycle: false,
    };
  }

  const totalRows = 1 << inputNodes.length;
  const rows: { inputs: Bit[]; outputs: Bit[] }[] = [];
  let hasCycle = false;

  for (let mask = 0; mask < totalRows; mask++) {
    const bits: Bit[] = inputNodes.map((_, idx) => {
      const shift = inputNodes.length - 1 - idx;
      return ((mask >> shift) & 1) as Bit;
    });

    const clonedNodes = nodes.map((node) => {
      const inputIdx = inputNodes.findIndex((inp) => inp.id === node.id);
      if (inputIdx !== -1) {
        return { ...node, value: bits[inputIdx] };
      }
      return node;
    });

    const evalRes = evaluateCircuit(clonedNodes, wires);
    if (evalRes.hasCycle) hasCycle = true;

    const outputs = outputNodes.map((out) => evalRes.nodeValues[out.id] ?? 0);
    rows.push({ inputs: bits, outputs });
  }

  return {
    inputNodes,
    outputNodes,
    rows,
    tooManyInputs: false,
    hasCycle,
  };
}

export interface ScenarioCheckResult {
  passed: boolean;
  passedCases: number;
  totalCases: number;
  outputConnected: boolean;
  hasCycle: boolean;
  counterexampleHint: string | null;
}

export function verifyScenarioCircuit(
  nodes: CircuitNode[],
  wires: Wire[],
  scenario: ScenarioTask
): ScenarioCheckResult {
  const outputConnected = wires.some((w) => w.toNodeId === scenario.output.id);
  const totalCases = 1 << scenario.inputs.length;

  if (!outputConnected) {
    return {
      passed: false,
      passedCases: 0,
      totalCases,
      outputConnected: false,
      hasCycle: false,
      counterexampleHint: `Connect a wire into the ${scenario.output.label} output before checking.`,
    };
  }

  let passedCases = 0;
  let firstFailureHint: string | null = null;
  let hasCycle = false;

  for (let mask = 0; mask < totalCases; mask++) {
    const inputMap: Record<string, Bit> = {};
    scenario.inputs.forEach((inp, idx) => {
      const shift = scenario.inputs.length - 1 - idx;
      inputMap[inp.id] = ((mask >> shift) & 1) as Bit;
    });

    const testNodes = nodes.map((n) =>
      n.id in inputMap ? { ...n, value: inputMap[n.id] } : n
    );

    const evalRes = evaluateCircuit(testNodes, wires);
    if (evalRes.hasCycle) hasCycle = true;

    const actual = evalRes.nodeValues[scenario.output.id] ?? 0;
    const expected = scenario.expectedOutput(inputMap);

    if (actual === expected) {
      passedCases++;
    } else if (!firstFailureHint) {
      const conditionText = scenario.inputs
        .map((inp) => `${inp.label} = ${inputMap[inp.id]}`)
        .join(', ');
      firstFailureHint = `When ${conditionText}, ${scenario.output.label} should be ${expected} (${expected === 1 ? 'ON' : 'OFF'}), but got ${actual} (${actual === 1 ? 'ON' : 'OFF'}).`;
    }
  }

  if (hasCycle) {
    return {
      passed: false,
      passedCases,
      totalCases,
      outputConnected: true,
      hasCycle: true,
      counterexampleHint:
        'Your circuit has a wire looping backwards. Remove the loop so signals flow left to right.',
    };
  }

  return {
    passed: passedCases === totalCases,
    passedCases,
    totalCases,
    outputConnected: true,
    hasCycle: false,
    counterexampleHint: firstFailureHint,
  };
}
