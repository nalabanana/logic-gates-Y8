import {
  GateLesson,
  SandboxTemplate,
  ScenarioTask,
  SymbolQuizQuestion,
  TruthTableTask,
} from '../types/logic';

export const GATE_LESSONS: GateLesson[] = [
  {
    type: 'AND',
    name: 'AND Gate',
    shortRule: 'Outputs 1 only when BOTH A and B are 1.',
    everydayExample:
      'A car starts only when the key is turned AND the seatbelt is clipped.',
    inputCount: 2,
    pinNote: '2 inputs (A, B) · 1 output (Q)',
  },
  {
    type: 'OR',
    name: 'OR Gate',
    shortRule: 'Outputs 1 when A is 1, B is 1, or BOTH are 1.',
    everydayExample:
      'The house doorbell rings if the front button OR the back button is pressed.',
    inputCount: 2,
    pinNote: '2 inputs (A, B) · 1 output (Q)',
  },
  {
    type: 'NOT',
    name: 'NOT Gate',
    shortRule: 'Flips the input: 0 becomes 1, and 1 becomes 0.',
    everydayExample:
      'Streetlights turn ON (1) when it is NOT daytime (0).',
    inputCount: 1,
    pinNote: '1 input (A) · 1 output (Q)',
  },
];

export const SYMBOL_QUIZ: SymbolQuizQuestion[] = [
  {
    id: 'q-and',
    prompt: 'Which symbol is the AND gate (flat back, curved D front)?',
    targetGate: 'AND',
    options: ['OR', 'AND', 'NOT'],
  },
  {
    id: 'q-not',
    prompt: 'Which symbol is the NOT gate (triangle with a small circle)?',
    targetGate: 'NOT',
    options: ['NOT', 'AND', 'OR'],
  },
  {
    id: 'q-or',
    prompt: 'Which symbol is the OR gate (curved back, pointed front)?',
    targetGate: 'OR',
    options: ['AND', 'NOT', 'OR'],
  },
];

export const TRUTH_TABLE_TASKS: TruthTableTask[] = [
  {
    id: 'not-table',
    title: 'NOT Gate',
    subtitle: 'Fill in the output column Q. A NOT gate always flips its input.',
    gateType: 'NOT',
    inputs: ['A'],
    outputLabel: 'Q',
    ruleReminder: 'Rule: 0 flips to 1, and 1 flips to 0.',
    rows: [
      {
        inputs: [0],
        expected: 1,
        hint: 'When A is 0, the NOT gate flips it to 1.',
      },
      {
        inputs: [1],
        expected: 0,
        hint: 'When A is 1, the NOT gate flips it to 0.',
      },
    ],
  },
  {
    id: 'and-table',
    title: 'AND Gate',
    subtitle: 'Fill in all four rows for an AND gate.',
    gateType: 'AND',
    inputs: ['A', 'B'],
    outputLabel: 'Q',
    ruleReminder: 'Rule: Output Q is 1 only when BOTH A and B are 1.',
    rows: [
      {
        inputs: [0, 0],
        expected: 0,
        hint: 'Both A and B are 0, so AND outputs 0.',
      },
      {
        inputs: [0, 1],
        expected: 0,
        hint: 'Only B is 1. AND needs BOTH A and B to be 1.',
      },
      {
        inputs: [1, 0],
        expected: 0,
        hint: 'Only A is 1. AND needs BOTH A and B to be 1.',
      },
      {
        inputs: [1, 1],
        expected: 1,
        hint: 'Both A and B are 1, so AND outputs 1.',
      },
    ],
  },
  {
    id: 'or-table',
    title: 'OR Gate',
    subtitle: 'Fill in all four rows for an OR gate.',
    gateType: 'OR',
    inputs: ['A', 'B'],
    outputLabel: 'Q',
    ruleReminder: 'Rule: Output Q is 1 if AT LEAST ONE input is 1.',
    rows: [
      {
        inputs: [0, 0],
        expected: 0,
        hint: 'Neither A nor B is 1, so OR outputs 0.',
      },
      {
        inputs: [0, 1],
        expected: 1,
        hint: 'B is 1, so OR outputs 1.',
      },
      {
        inputs: [1, 0],
        expected: 1,
        hint: 'A is 1, so OR outputs 1.',
      },
      {
        inputs: [1, 1],
        expected: 1,
        hint: 'Both inputs are 1, so OR still outputs 1.',
      },
    ],
  },
  {
    id: 'combo-table',
    title: '2-Gate Challenge: NOT (A AND B)',
    subtitle: 'Work out A AND B first, then flip the result through NOT.',
    gateType: 'COMBO',
    inputs: ['A', 'B'],
    outputLabel: 'Q',
    ruleReminder: 'Tip: Find (A AND B), then flip 0 ↔ 1.',
    rows: [
      {
        inputs: [0, 0],
        expected: 1,
        hint: '0 AND 0 = 0. Flipping 0 with NOT gives 1.',
      },
      {
        inputs: [0, 1],
        expected: 1,
        hint: '0 AND 1 = 0. Flipping 0 with NOT gives 1.',
      },
      {
        inputs: [1, 0],
        expected: 1,
        hint: '1 AND 0 = 0. Flipping 0 with NOT gives 1.',
      },
      {
        inputs: [1, 1],
        expected: 0,
        hint: '1 AND 1 = 1. Flipping 1 with NOT gives 0.',
      },
    ],
  },
];

export const SCENARIO_TASKS: ScenarioTask[] = [
  {
    id: 'greenhouse-fan',
    title: 'Greenhouse Cooling Fan',
    brief:
      'Turn the Cooling Fan ON (1) only when it is Hot AND the Window is Closed.',
    hint: 'Both conditions must be true at the same time — drag an AND gate onto the board.',
    allowedGates: ['AND', 'OR', 'NOT'],
    inputs: [
      { id: 'in-hot', label: 'Hot', y: 120 },
      { id: 'in-closed', label: 'Window Closed', y: 270 },
    ],
    output: { id: 'out-fan', label: 'Cooling Fan', y: 195 },
    expectedOutput: (vals) =>
      vals['in-hot'] === 1 && vals['in-closed'] === 1 ? 1 : 0,
  },
  {
    id: 'hall-light',
    title: 'Automatic Hall Light',
    brief:
      'Turn the Hall Light ON (1) when it is Dark OR the Motion Sensor spots someone.',
    hint: 'Either condition should switch the light on — use an OR gate.',
    allowedGates: ['AND', 'OR', 'NOT'],
    inputs: [
      { id: 'in-dark', label: 'Dark', y: 120 },
      { id: 'in-motion', label: 'Motion Sensor', y: 270 },
    ],
    output: { id: 'out-light', label: 'Hall Light', y: 195 },
    expectedOutput: (vals) =>
      vals['in-dark'] === 1 || vals['in-motion'] === 1 ? 1 : 0,
  },
  {
    id: 'safe-warning',
    title: 'Safe Door Warning',
    brief:
      'Turn the Warning Light ON (1) whenever the Safe is NOT Locked (Locked = 0).',
    hint: 'You need to flip the Locked signal — connect a NOT gate between Locked and Warning Light.',
    allowedGates: ['AND', 'OR', 'NOT'],
    inputs: [{ id: 'in-locked', label: 'Locked', y: 195 }],
    output: { id: 'out-warning', label: 'Warning Light', y: 195 },
    expectedOutput: (vals) => (vals['in-locked'] === 0 ? 1 : 0),
  },
  {
    id: 'bike-shed-alarm',
    title: 'Bike Shed Alarm',
    brief:
      'Sound the Shed Alarm (1) when the system is Armed AND (Door Open OR Window Open).',
    hint: 'Combine Door Open and Window Open with an OR gate first, then feed that into an AND gate with Armed.',
    allowedGates: ['AND', 'OR', 'NOT'],
    inputs: [
      { id: 'in-armed', label: 'Armed', y: 85 },
      { id: 'in-door', label: 'Door Open', y: 205 },
      { id: 'in-window', label: 'Window Open', y: 325 },
    ],
    output: { id: 'out-alarm', label: 'Shed Alarm', y: 195 },
    expectedOutput: (vals) =>
      vals['in-armed'] === 1 &&
      (vals['in-door'] === 1 || vals['in-window'] === 1)
        ? 1
        : 0,
  },
];

export const SANDBOX_TEMPLATES: SandboxTemplate[] = [
  {
    id: 'blank',
    name: 'Starter Workbench',
    description: 'Two switches and a light bulb ready for your own circuit.',
    usesExtensionGates: false,
    circuit: {
      nodes: [
        { id: 'sb-a', type: 'INPUT', x: 60, y: 130, label: 'Switch A', value: 0 },
        { id: 'sb-b', type: 'INPUT', x: 60, y: 270, label: 'Switch B', value: 0 },
        { id: 'sb-out', type: 'OUTPUT', x: 560, y: 200, label: 'Bulb', value: 0 },
      ],
      wires: [],
    },
  },
  {
    id: 'two-way-light',
    name: 'Two-Way Hallway Light',
    description:
      'Flipping either upstairs or downstairs switch toggles the light, built from AND, OR, and NOT.',
    usesExtensionGates: false,
    circuit: {
      nodes: [
        { id: 'tw-up', type: 'INPUT', x: 40, y: 110, label: 'Upstairs', value: 0 },
        { id: 'tw-down', type: 'INPUT', x: 40, y: 290, label: 'Downstairs', value: 0 },
        { id: 'tw-not1', type: 'NOT', x: 220, y: 90, label: 'NOT', value: 0 },
        { id: 'tw-not2', type: 'NOT', x: 220, y: 310, label: 'NOT', value: 0 },
        { id: 'tw-and1', type: 'AND', x: 370, y: 120, label: 'AND', value: 0 },
        { id: 'tw-and2', type: 'AND', x: 370, y: 270, label: 'AND', value: 0 },
        { id: 'tw-or', type: 'OR', x: 520, y: 195, label: 'OR', value: 0 },
        { id: 'tw-bulb', type: 'OUTPUT', x: 660, y: 195, label: 'Hall Bulb', value: 0 },
      ],
      wires: [
        { id: 'w1', fromNodeId: 'tw-up', fromPort: 'out', toNodeId: 'tw-not1', toPort: 'in0' },
        { id: 'w2', fromNodeId: 'tw-down', fromPort: 'out', toNodeId: 'tw-not2', toPort: 'in0' },
        { id: 'w3', fromNodeId: 'tw-not1', fromPort: 'out', toNodeId: 'tw-and1', toPort: 'in0' },
        { id: 'w4', fromNodeId: 'tw-down', fromPort: 'out', toNodeId: 'tw-and1', toPort: 'in1' },
        { id: 'w5', fromNodeId: 'tw-up', fromPort: 'out', toNodeId: 'tw-and2', toPort: 'in0' },
        { id: 'w6', fromNodeId: 'tw-not2', fromPort: 'out', toNodeId: 'tw-and2', toPort: 'in1' },
        { id: 'w7', fromNodeId: 'tw-and1', fromPort: 'out', toNodeId: 'tw-or', toPort: 'in0' },
        { id: 'w8', fromNodeId: 'tw-and2', fromPort: 'out', toNodeId: 'tw-or', toPort: 'in1' },
        { id: 'w9', fromNodeId: 'tw-or', fromPort: 'out', toNodeId: 'tw-bulb', toPort: 'in0' },
      ],
    },
  },
  {
    id: 'half-adder',
    name: 'Binary Half Adder',
    description:
      'Adds two 1-bit inputs (A + B) using XOR for the Sum and AND for the Carry.',
    usesExtensionGates: true,
    circuit: {
      nodes: [
        { id: 'ha-a', type: 'INPUT', x: 60, y: 120, label: 'Bit A', value: 1 },
        { id: 'ha-b', type: 'INPUT', x: 60, y: 270, label: 'Bit B', value: 1 },
        { id: 'ha-xor', type: 'XOR', x: 300, y: 115, label: 'XOR', value: 0 },
        { id: 'ha-and', type: 'AND', x: 300, y: 265, label: 'AND', value: 0 },
        { id: 'ha-sum', type: 'OUTPUT', x: 540, y: 115, label: 'Sum', value: 0 },
        { id: 'ha-carry', type: 'OUTPUT', x: 540, y: 265, label: 'Carry', value: 0 },
      ],
      wires: [
        { id: 'hw1', fromNodeId: 'ha-a', fromPort: 'out', toNodeId: 'ha-xor', toPort: 'in0' },
        { id: 'hw2', fromNodeId: 'ha-b', fromPort: 'out', toNodeId: 'ha-xor', toPort: 'in1' },
        { id: 'hw3', fromNodeId: 'ha-a', fromPort: 'out', toNodeId: 'ha-and', toPort: 'in0' },
        { id: 'hw4', fromNodeId: 'ha-b', fromPort: 'out', toNodeId: 'ha-and', toPort: 'in1' },
        { id: 'hw5', fromNodeId: 'ha-xor', fromPort: 'out', toNodeId: 'ha-sum', toPort: 'in0' },
        { id: 'hw6', fromNodeId: 'ha-and', fromPort: 'out', toNodeId: 'ha-carry', toPort: 'in0' },
      ],
    },
  },
  {
    id: 'security-panel',
    name: 'Night Security Buzzer',
    description:
      'Sounds the buzzer if it is NOT Daytime AND either the Gate or Laser sensor trips.',
    usesExtensionGates: false,
    circuit: {
      nodes: [
        { id: 'sp-day', type: 'INPUT', x: 45, y: 80, label: 'Daytime', value: 0 },
        { id: 'sp-gate', type: 'INPUT', x: 45, y: 210, label: 'Gate Open', value: 1 },
        { id: 'sp-laser', type: 'INPUT', x: 45, y: 335, label: 'Laser Trip', value: 0 },
        { id: 'sp-not', type: 'NOT', x: 240, y: 80, label: 'NOT', value: 0 },
        { id: 'sp-or', type: 'OR', x: 240, y: 260, label: 'OR', value: 0 },
        { id: 'sp-and', type: 'AND', x: 420, y: 170, label: 'AND', value: 0 },
        { id: 'sp-buz', type: 'BUZZER', x: 600, y: 170, label: 'Alarm Buzzer', value: 0 },
      ],
      wires: [
        { id: 'sw1', fromNodeId: 'sp-day', fromPort: 'out', toNodeId: 'sp-not', toPort: 'in0' },
        { id: 'sw2', fromNodeId: 'sp-gate', fromPort: 'out', toNodeId: 'sp-or', toPort: 'in0' },
        { id: 'sw3', fromNodeId: 'sp-laser', fromPort: 'out', toNodeId: 'sp-or', toPort: 'in1' },
        { id: 'sw4', fromNodeId: 'sp-not', fromPort: 'out', toNodeId: 'sp-and', toPort: 'in0' },
        { id: 'sw5', fromNodeId: 'sp-or', fromPort: 'out', toNodeId: 'sp-and', toPort: 'in1' },
        { id: 'sw6', fromNodeId: 'sp-and', fromPort: 'out', toNodeId: 'sp-buz', toPort: 'in0' },
      ],
    },
  },
];
