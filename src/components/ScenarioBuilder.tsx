import { useMemo, useState } from 'react';
import { ArrowRight, Check, HelpCircle, RotateCcw } from 'lucide-react';
import { SCENARIO_TASKS } from '../data/curriculum';
import { ScenarioCheckResult, verifyScenarioCircuit } from '../engine/logicEngine';
import { CircuitNode, CircuitState, ProgressState, ScenarioTask, Wire } from '../types/logic';
import CircuitCanvas, { PaletteItem } from './CircuitCanvas';

interface ScenarioBuilderProps {
  progress: ProgressState;
  onCompleteScenario: (scenarioId: string) => void;
  onGoToSandbox: () => void;
}

function buildInitialScenarioCircuit(scenario: ScenarioTask): CircuitState {
  const inputNodes: CircuitNode[] = scenario.inputs.map((inp) => ({
    id: inp.id,
    type: 'INPUT',
    x: 36,
    y: inp.y,
    label: inp.label,
    value: 0,
    locked: true,
  }));

  const outputNode: CircuitNode = {
    id: scenario.output.id,
    type: 'OUTPUT',
    x: 610,
    y: scenario.output.y,
    label: scenario.output.label,
    value: 0,
    locked: true,
  };

  return {
    nodes: [...inputNodes, outputNode],
    wires: [],
  };
}

const SCENARIO_PALETTE: PaletteItem[] = [
  { type: 'AND', label: 'AND Gate', description: 'Outputs 1 only if both inputs are 1' },
  { type: 'OR', label: 'OR Gate', description: 'Outputs 1 if at least one input is 1' },
  { type: 'NOT', label: 'NOT Gate', description: 'Flips 0 to 1, and 1 to 0' },
];

export default function ScenarioBuilder({
  progress,
  onCompleteScenario,
  onGoToSandbox,
}: ScenarioBuilderProps) {
  const [activeScenarioId, setActiveScenarioId] = useState<string>(
    SCENARIO_TASKS[0].id
  );
  const [circuitsByScenario, setCircuitsByScenario] = useState<
    Record<string, CircuitState>
  >(() => {
    const init: Record<string, CircuitState> = {};
    for (const sc of SCENARIO_TASKS) {
      init[sc.id] = buildInitialScenarioCircuit(sc);
    }
    return init;
  });
  const [checkResult, setCheckResult] = useState<ScenarioCheckResult | null>(null);
  const [showHint, setShowHint] = useState(false);

  const scenario = useMemo(
    () => SCENARIO_TASKS.find((s) => s.id === activeScenarioId)!,
    [activeScenarioId]
  );

  const currentCircuit = circuitsByScenario[scenario.id];

  const handleCircuitChange = (nodes: CircuitNode[], wires: Wire[]) => {
    setCircuitsByScenario((prev) => ({
      ...prev,
      [scenario.id]: { nodes, wires },
    }));
    setCheckResult(null);
  };

  const handleCheck = () => {
    const result = verifyScenarioCircuit(
      currentCircuit.nodes,
      currentCircuit.wires,
      scenario
    );
    setCheckResult(result);
    if (result.passed) {
      onCompleteScenario(scenario.id);
    }
  };

  const handleReset = () => {
    setCircuitsByScenario((prev) => ({
      ...prev,
      [scenario.id]: buildInitialScenarioCircuit(scenario),
    }));
    setCheckResult(null);
    setShowHint(false);
  };

  const allScenariosSolved =
    SCENARIO_TASKS.every((s) => progress.completedScenarios.includes(s.id)) ||
    progress.teacherUnlockAll;

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Build Real-World Circuits
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Wire gates between the switches and the output, test them, then check your circuit.
          </p>
        </div>

        {allScenariosSolved && (
          <button
            type="button"
            onClick={onGoToSandbox}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Logic Sandbox</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scenario Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Scenario challenges"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
        >
          {SCENARIO_TASKS.map((sc, idx) => {
            const active = sc.id === activeScenarioId;
            const done = progress.completedScenarios.includes(sc.id);
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveScenarioId(sc.id);
                  setCheckResult(null);
                  setShowHint(false);
                }}
                className={`px-3.5 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>
                  {idx + 1}. {sc.title}
                </span>
                {done && (
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500">
          Solved: {progress.completedScenarios.length} / {SCENARIO_TASKS.length}
        </span>
      </div>

      {/* Scenario Brief & Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-500">
            Challenge Brief
          </div>
          <p className="text-base font-semibold text-slate-900">
            {scenario.brief}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4 text-slate-500" />
            <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleCheck}
            className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Check Circuit
          </button>
        </div>
      </div>

      {showHint && (
        <div className="px-4 py-3 bg-sky-50 border border-sky-200 rounded-xl text-sm text-sky-900">
          <span className="font-semibold">Hint: </span>
          {scenario.hint}
        </div>
      )}

      {checkResult && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm flex flex-wrap items-center justify-between gap-3 ${
            checkResult.passed
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {checkResult.passed ? (
              <>
                <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Circuit works! Passed all {checkResult.totalCases} input combinations.
                </span>
              </>
            ) : (
              <span>
                Passed {checkResult.passedCases} of {checkResult.totalCases} combinations.{' '}
                {checkResult.counterexampleHint}
              </span>
            )}
          </div>

          {checkResult.passed && allScenariosSolved && (
            <button
              type="button"
              onClick={onGoToSandbox}
              className="text-emerald-800 font-bold underline underline-offset-2 cursor-pointer"
            >
              Open Logic Sandbox →
            </button>
          )}
        </div>
      )}

      {/* Interactive Circuit Canvas */}
      <CircuitCanvas
        nodes={currentCircuit.nodes}
        wires={currentCircuit.wires}
        onChange={handleCircuitChange}
        paletteItems={SCENARIO_PALETTE}
        heightClass="h-[460px]"
      />
    </section>
  );
}
