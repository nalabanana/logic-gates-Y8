export type Bit = 0 | 1;

export type CoreGateType = 'AND' | 'OR' | 'NOT';
export type ExtensionGateType = 'NAND' | 'NOR' | 'XOR';
export type GateType = CoreGateType | ExtensionGateType;

export type NodeType =
  | 'INPUT'
  | 'CLOCK'
  | 'OUTPUT'
  | 'BUZZER'
  | GateType;

export type StageId = 1 | 2 | 3 | 4;

export interface CircuitNode {
  id: string;
  type: NodeType;
  x: number;
  y: number;
  label: string;
  value: Bit;
  locked?: boolean;
}

export interface Wire {
  id: string;
  fromNodeId: string;
  fromPort: 'out';
  toNodeId: string;
  toPort: 'in0' | 'in1';
}

export interface CircuitState {
  nodes: CircuitNode[];
  wires: Wire[];
}

export interface EvaluationResult {
  nodeValues: Record<string, Bit>;
  portValues: Record<string, { in0?: Bit; in1?: Bit; out: Bit }>;
  wireValues: Record<string, Bit>;
  hasCycle: boolean;
  cycleNodeIds: string[];
}

export interface GateLesson {
  type: CoreGateType;
  name: string;
  shortRule: string;
  everydayExample: string;
  inputCount: 1 | 2;
  pinNote: string;
}

export interface SymbolQuizQuestion {
  id: string;
  prompt: string;
  targetGate: CoreGateType;
  options: CoreGateType[];
}

export interface TruthTableTask {
  id: string;
  title: string;
  subtitle: string;
  gateType: CoreGateType | 'COMBO';
  inputs: string[];
  outputLabel: string;
  rows: {
    inputs: Bit[];
    expected: Bit;
    hint: string;
  }[];
  ruleReminder: string;
}

export interface ScenarioTask {
  id: string;
  title: string;
  brief: string;
  hint: string;
  allowedGates: CoreGateType[];
  inputs: { id: string; label: string; y: number }[];
  output: { id: string; label: string; y: number };
  expectedOutput: (inputValues: Record<string, Bit>) => Bit;
}

export interface SandboxTemplate {
  id: string;
  name: string;
  description: string;
  usesExtensionGates: boolean;
  circuit: CircuitState;
}

export interface ProgressState {
  highestUnlockedStage: StageId;
  exploredGates: CoreGateType[];
  passedSymbolQuiz: boolean;
  completedTables: string[];
  completedScenarios: string[];
  teacherUnlockAll: boolean;
}
