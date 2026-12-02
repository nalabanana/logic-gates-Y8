import { useEffect, useMemo, useState } from 'react';
import { Sparkles, Table2, Trash2, Undo2 } from 'lucide-react';
import { SANDBOX_TEMPLATES } from '../data/curriculum';
import { generateLiveTruthTable } from '../engine/logicEngine';
import { CircuitNode, CircuitState, Wire } from '../types/logic';
import CircuitCanvas, { PaletteItem } from './CircuitCanvas';

const CORE_SANDBOX_PALETTE: PaletteItem[] = [
  { type: 'INPUT', label: 'Switch', description: 'Manual 0 or 1 toggle switch' },
  { type: 'CLOCK', label: 'Pulse Clock', description: 'Auto-flips between 0 and 1' },
  { type: 'AND', label: 'AND Gate', description: '1 only when both inputs are 1' },
  { type: 'OR', label: 'OR Gate', description: '1 when at least one input is 1' },
  { type: 'NOT', label: 'NOT Gate', description: 'Flips 0 to 1 and 1 to 0' },
  { type: 'OUTPUT', label: 'Light Bulb', description: 'Shows output 1 (ON) or 0 (OFF)' },
  { type: 'BUZZER', label: 'Buzzer', description: 'Alarm indicator output' },
];

const EXTENSION_PALETTE: PaletteItem[] = [
  { type: 'NAND', label: 'NAND Gate', description: 'AND followed by NOT' },
  { type: 'NOR', label: 'NOR Gate', description: 'OR followed by NOT' },
  { type: 'XOR', label: 'XOR Gate', description: '1 when inputs are different' },
];

function cloneCircuit(c: CircuitState): CircuitState {
  return {
    nodes: c.nodes.map((n) => ({ ...n })),
    wires: c.wires.map((w) => ({ ...w })),
  };
}

export default function LogicSandbox() {
  const [circuit, setCircuit] = useState<CircuitState>(() =>
    cloneCircuit(SANDBOX_TEMPLATES[0].circuit)
  );
  const [history, setHistory] = useState<CircuitState[]>([]);
  const [activeTemplateId, setActiveTemplateId] = useState<string>('blank');
  const [showExtensionGates, setShowExtensionGates] = useState(false);
  const [showTruthTable, setShowTruthTable] = useState(true);
  const [clockRunning, setClockRunning] = useState(false);

  // Auto-toggle CLOCK nodes when Pulse Clock is running
  useEffect(() => {
    if (!clockRunning) return;
    const interval = window.setInterval(() => {
      setCircuit((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) =>
          n.type === 'CLOCK' ? { ...n, value: n.value === 1 ? 0 : 1 } : n
        ),
      }));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [clockRunning]);

  const handleCircuitChange = (nodes: CircuitNode[], wires: Wire[]) => {
    setHistory((prev) => [...prev.slice(-19), circuit]);
    setCircuit({ nodes, wires });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCircuit(previous);
  };

  const handleClear = () => {
    setHistory((prev) => [...prev.slice(-19), circuit]);
    setCircuit({ nodes: [], wires: [] });
    setClockRunning(false);
  };

  const handleLoadTemplate = (templateId: string) => {
    const found = SANDBOX_TEMPLATES.find((t) => t.id === templateId);
    if (!found) return;
    setHistory((prev) => [...prev.slice(-19), circuit]);
    setActiveTemplateId(found.id);
    setCircuit(cloneCircuit(found.circuit));
    if (found.usesExtensionGates) {
      setShowExtensionGates(true);
    }
    setClockRunning(false);
  };

  const paletteItems = useMemo(
    () =>
      showExtensionGates
        ? [...CORE_SANDBOX_PALETTE, ...EXTENSION_PALETTE]
        : CORE_SANDBOX_PALETTE,
    [showExtensionGates]
  );

  const liveTable = useMemo(
    () => generateLiveTruthTable(circuit.nodes, circuit.wires),
    [circuit.nodes, circuit.wires]
  );

  const activeTemplate = SANDBOX_TEMPLATES.find((t) => t.id === activeTemplateId);

  return (
    <section className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Logic Simulation Sandbox
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Combine switches, gates, and outputs to build and test complex circuits.
          </p>
        </div>

        {/* Sandbox Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 rounded-lg px-3 py-2">
            <span>Template</span>
            <select
              aria-label="Load starter template"
              value={activeTemplateId}
              onChange={(e) => handleLoadTemplate(e.target.value)}
              className="bg-transparent text-slate-900 font-semibold focus:outline-none cursor-pointer"
            >
              {SANDBOX_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setShowExtensionGates((v) => !v)}
            aria-pressed={showExtensionGates}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              showExtensionGates
                ? 'bg-sky-50 border-sky-400 text-sky-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              Extension Gates {showExtensionGates ? 'On' : 'Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowTruthTable((v) => !v)}
            aria-pressed={showTruthTable}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              showTruthTable
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>Live Truth Table</span>
          </button>

          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {activeTemplate && activeTemplate.id !== 'blank' && (
        <div className="text-xs text-slate-600 px-1">
          <span className="font-semibold text-slate-800">{activeTemplate.name}:</span>{' '}
          {activeTemplate.description}
        </div>
      )}

      {/* Main Sandbox Area + Optional Live Truth Table Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className={showTruthTable ? 'xl:col-span-8' : 'xl:col-span-12'}>
          <CircuitCanvas
            nodes={circuit.nodes}
            wires={circuit.wires}
            onChange={handleCircuitChange}
            paletteItems={paletteItems}
            clockRunning={clockRunning}
            onToggleClock={() => setClockRunning((r) => !r)}
            heightClass="h-[540px]"
            emptyHint="Drag Switches, Gates, and Bulbs from the left panel onto the board."
          />
        </div>

        {showTruthTable && (
          <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Live Truth Table
                </h2>
                <p className="text-xs text-slate-500">
                  Updates automatically as you wire gates.
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {liveTable.inputNodes.length} in · {liveTable.outputNodes.length} out
              </span>
            </div>

            {liveTable.inputNodes.length === 0 || liveTable.outputNodes.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                Place at least 1 Switch and 1 Output (Bulb or Buzzer) to inspect the truth table.
              </p>
            ) : liveTable.tooManyInputs ? (
              <p className="text-sm text-slate-600 py-6 text-center">
                Live Truth Table supports up to 4 switches at once (you currently have {liveTable.inputNodes.length}).
              </p>
            ) : (
              <div className="overflow-x-auto max-h-[430px]">
                <table className="w-full border-collapse text-center text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                      {liveTable.inputNodes.map((inp) => (
                        <th key={inp.id} className="py-2 px-2 truncate max-w-[72px]">
                          {inp.label}
                        </th>
                      ))}
                      {liveTable.outputNodes.map((out) => (
                        <th
                          key={out.id}
                          className="py-2 px-2 text-sky-700 bg-sky-50/70 truncate max-w-[72px]"
                        >
                          {out.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {liveTable.rows.map((row, rIdx) => {
                      const matchesCurrentInputs = liveTable.inputNodes.every(
                        (inp, i) => inp.value === row.inputs[i]
                      );
                      return (
                        <tr
                          key={rIdx}
                          className={
                            matchesCurrentInputs ? 'bg-emerald-50/60 font-bold' : ''
                          }
                        >
                          {row.inputs.map((bit, i) => (
                            <td key={i} className="py-2 px-2 text-slate-700">
                              {bit}
                            </td>
                          ))}
                          {row.outputs.map((bit, i) => (
                            <td
                              key={i}
                              className={`py-2 px-2 bg-sky-50/40 font-bold ${
                                bit === 1 ? 'text-emerald-700' : 'text-slate-500'
                              }`}
                            >
                              {bit}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </aside>
        )}
      </div>
    </section>
  );
}
