import { useState } from 'react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';
import { TRUTH_TABLE_TASKS } from '../data/curriculum';
import { Bit, ProgressState } from '../types/logic';
import GateSymbolSvg from './GateSymbolSvg';

interface TruthTableLabProps {
  progress: ProgressState;
  onCompleteTable: (tableId: string) => void;
  onGoToNextStage: () => void;
}

type CellValue = Bit | null;

export default function TruthTableLab({
  progress,
  onCompleteTable,
  onGoToNextStage,
}: TruthTableLabProps) {
  const [activeTaskId, setActiveTaskId] = useState<string>(
    TRUTH_TABLE_TASKS[0].id
  );
  const [answersByTask, setAnswersByTask] = useState<
    Record<string, CellValue[]>
  >(() => {
    const init: Record<string, CellValue[]> = {};
    for (const task of TRUTH_TABLE_TASKS) {
      init[task.id] = task.rows.map(() => null);
    }
    return init;
  });
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});
  const [activePreviewRow, setActivePreviewRow] = useState<number>(0);

  const task = TRUTH_TABLE_TASKS.find((t) => t.id === activeTaskId)!;
  const userAnswers = answersByTask[task.id] ?? task.rows.map(() => null);
  const hasChecked = checkedTasks[task.id] ?? false;

  const toggleCell = (rowIndex: number) => {
    setActivePreviewRow(rowIndex);
    setCheckedTasks((prev) => ({ ...prev, [task.id]: false }));
    setAnswersByTask((prev) => {
      const current = [...(prev[task.id] ?? task.rows.map(() => null))];
      const currVal = current[rowIndex];
      current[rowIndex] = currVal === null ? 0 : currVal === 0 ? 1 : 0;
      return { ...prev, [task.id]: current };
    });
  };

  const handleCheck = () => {
    setCheckedTasks((prev) => ({ ...prev, [task.id]: true }));
    const allFilledAndCorrect = task.rows.every(
      (row, idx) => userAnswers[idx] === row.expected
    );
    if (allFilledAndCorrect) {
      onCompleteTable(task.id);
    }
  };

  const handleReset = () => {
    setCheckedTasks((prev) => ({ ...prev, [task.id]: false }));
    setAnswersByTask((prev) => ({
      ...prev,
      [task.id]: task.rows.map(() => null),
    }));
  };

  const hasUnfilled = userAnswers.some((v) => v === null);
  const allCorrect =
    hasChecked &&
    task.rows.every((row, idx) => userAnswers[idx] === row.expected);

  const firstWrongIdx = hasChecked
    ? task.rows.findIndex(
        (row, idx) => userAnswers[idx] !== null && userAnswers[idx] !== row.expected
      )
    : -1;

  const coreSolvedCount = ['not-table', 'and-table', 'or-table'].filter((id) =>
    progress.completedTables.includes(id)
  ).length;
  const stageUnlockedNext = coreSolvedCount >= 3 || progress.teacherUnlockAll;

  const previewRow = task.rows[activePreviewRow] ?? task.rows[0];

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Build Truth Tables
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Tap each output cell to set 0 or 1, then press Check Answers.
          </p>
        </div>

        {stageUnlockedNext && (
          <button
            type="button"
            onClick={onGoToNextStage}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Stage 3: Scenarios</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Task Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Truth table tasks"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
        >
          {TRUTH_TABLE_TASKS.map((t) => {
            const active = t.id === activeTaskId;
            const done = progress.completedTables.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTaskId(t.id);
                  setActivePreviewRow(0);
                }}
                className={`px-3.5 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{t.title}</span>
                {done && (
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500">
          Core tables solved: {coreSolvedCount} / 3
        </span>
      </div>

      {/* Two-Zone Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Truth Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{task.title}</h2>
            <p className="text-sm text-slate-600 mt-1">{task.subtitle}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-center">
              <thead>
                <tr className="border-b-2 border-slate-200 text-xs font-semibold text-slate-500">
                  {task.inputs.map((inp) => (
                    <th key={inp} className="py-3 px-4 font-mono text-sm text-slate-800">
                      Input {inp}
                    </th>
                  ))}
                  <th className="py-3 px-4 font-mono text-sm text-sky-700 bg-sky-50/70">
                    Output {task.outputLabel}
                  </th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {task.rows.map((row, idx) => {
                  const val = userAnswers[idx];
                  const isRowCorrect = hasChecked && val === row.expected;
                  const isRowWrong =
                    hasChecked && val !== null && val !== row.expected;

                  return (
                    <tr
                      key={idx}
                      onMouseEnter={() => setActivePreviewRow(idx)}
                      className={`transition-colors ${
                        activePreviewRow === idx ? 'bg-slate-50/80' : ''
                      }`}
                    >
                      {row.inputs.map((bit, bIdx) => (
                        <td
                          key={bIdx}
                          className="py-3 px-4 font-mono text-base font-bold tabular-nums text-slate-800"
                        >
                          {bit}
                        </td>
                      ))}

                      <td className="py-2.5 px-4 bg-sky-50/40">
                        <button
                          type="button"
                          onClick={() => toggleCell(idx)}
                          aria-label={`Row ${idx + 1} output, currently ${val === null ? 'unset' : val}`}
                          className={`w-16 h-10 rounded-lg font-mono text-base font-bold tabular-nums border-2 transition-colors cursor-pointer ${
                            val === null
                              ? 'bg-white border-dashed border-slate-300 text-slate-400 hover:border-sky-500 hover:text-sky-600'
                              : val === 1
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-slate-100 border-slate-300 text-slate-800'
                          }`}
                        >
                          {val === null ? '?' : val}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right text-xs font-semibold">
                        {isRowCorrect && (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <Check className="w-4 h-4" />
                            <span>Correct</span>
                          </span>
                        )}
                        {isRowWrong && (
                          <span className="inline-flex items-center gap-1 text-amber-700">
                            <X className="w-4 h-4" />
                            <span>Check</span>
                          </span>
                        )}
                        {!hasChecked && (
                          <span className="text-slate-400">Tap cell</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Feedback Area */}
          {hasChecked && hasUnfilled && (
            <div className="px-4 py-3 bg-amber-50 border border-amber-300 rounded-lg text-sm text-amber-900">
              Fill in every <span className="font-mono font-bold">?</span> cell before checking.
            </div>
          )}

          {hasChecked && !hasUnfilled && firstWrongIdx !== -1 && (
            <div className="px-4 py-3 bg-amber-50 border border-amber-300 rounded-lg text-sm text-amber-900">
              <span className="font-semibold">Hint for row {firstWrongIdx + 1}: </span>
              {task.rows[firstWrongIdx].hint}
            </div>
          )}

          {allCorrect && (
            <div className="px-4 py-3 bg-emerald-50 border border-emerald-300 rounded-lg text-sm font-medium text-emerald-900 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Every row is correct!</span>
              </span>
              {stageUnlockedNext && (
                <button
                  type="button"
                  onClick={onGoToNextStage}
                  className="text-emerald-800 font-bold underline underline-offset-2 cursor-pointer"
                >
                  Move to Scenarios →
                </button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear Table</span>
            </button>

            <button
              type="button"
              onClick={handleCheck}
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Check Answers
            </button>
          </div>
        </div>

        {/* Right: Visual Row Preview & Reminder */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Row {activePreviewRow + 1} Visualiser
            </h3>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {task.inputs.map((inp, i) => `${inp}=${previewRow.inputs[i]}`).join(' · ')}
            </span>
          </div>

          <div className="workbench-grid border border-slate-200 rounded-xl p-6 flex items-center justify-center min-h-[180px]">
            {task.gateType === 'COMBO' ? (
              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-5 font-mono text-sm font-bold">
                  <span className={previewRow.inputs[0] === 1 ? 'text-emerald-700' : 'text-slate-500'}>
                    A = {previewRow.inputs[0]}
                  </span>
                  <span className={previewRow.inputs[1] === 1 ? 'text-emerald-700' : 'text-slate-500'}>
                    B = {previewRow.inputs[1]}
                  </span>
                </div>
                <GateSymbolSvg type="AND" className="w-20 h-14" showLabel />
                <span className="text-slate-400 font-mono text-xs">→</span>
                <GateSymbolSvg type="NOT" className="w-20 h-14" showLabel />
                <span className="font-mono text-sm font-bold text-sky-700">
                  Q = {userAnswers[activePreviewRow] ?? '?'}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-5 font-mono text-sm font-bold">
                  {task.inputs.map((inp, i) => (
                    <span
                      key={inp}
                      className={
                        previewRow.inputs[i] === 1
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                      }
                    >
                      {inp} = {previewRow.inputs[i]}
                    </span>
                  ))}
                </div>
                <GateSymbolSvg
                  type={task.gateType}
                  className="w-28 h-20"
                  showLabel
                />
                <span className="font-mono text-sm font-bold text-sky-700">
                  Q = {userAnswers[activePreviewRow] ?? '?'}
                </span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-500">Gate Rule</div>
            <p className="text-sm text-slate-700 mt-1">{task.ruleReminder}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
