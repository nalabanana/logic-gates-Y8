import { useState } from 'react';
import { ArrowRight, Check, HelpCircle, Lightbulb, RotateCcw } from 'lucide-react';
import { GATE_LESSONS, SYMBOL_QUIZ } from '../data/curriculum';
import { evaluateGate } from '../engine/logicEngine';
import { Bit, CoreGateType, ProgressState } from '../types/logic';
import GateSymbolSvg from './GateSymbolSvg';

interface GateExplorerProps {
  progress: ProgressState;
  onExploreGate: (gate: CoreGateType) => void;
  onPassQuiz: () => void;
  onGoToNextStage: () => void;
}

export default function GateExplorer({
  progress,
  onExploreGate,
  onPassQuiz,
  onGoToNextStage,
}: GateExplorerProps) {
  const [selectedGate, setSelectedGate] = useState<CoreGateType>('AND');
  const [inputA, setInputA] = useState<Bit>(0);
  const [inputB, setInputB] = useState<Bit>(0);

  const [quizOpen, setQuizOpen] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<CoreGateType | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'wrong' | null>(null);

  const lesson = GATE_LESSONS.find((g) => g.type === selectedGate)!;
  const outputVal = evaluateGate(selectedGate, inputA, inputB);

  const handleSelectGate = (gate: CoreGateType) => {
    setSelectedGate(gate);
    onExploreGate(gate);
  };

  const handleQuizCheck = () => {
    if (!selectedOption) return;
    const currentQ = SYMBOL_QUIZ[quizIndex];
    if (selectedOption === currentQ.targetGate) {
      setQuizFeedback('correct');
    } else {
      setQuizFeedback('wrong');
    }
  };

  const handleNextQuestion = () => {
    if (quizIndex + 1 < SYMBOL_QUIZ.length) {
      setQuizIndex((i) => i + 1);
      setSelectedOption(null);
      setQuizFeedback(null);
    } else {
      onPassQuiz();
      setQuizOpen(false);
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizFeedback(null);
    setQuizOpen(true);
  };

  const currentQuestion = SYMBOL_QUIZ[quizIndex];

  return (
    <section className="space-y-6">
      {/* Stage Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Meet the Three Core Logic Gates
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            Flip the input switches to see how AND, OR, and NOT decide the output.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {progress.passedSymbolQuiz ? (
            <button
              type="button"
              onClick={onGoToNextStage}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Stage 2: Truth Tables</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={resetQuiz}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Symbol Spot-Check</span>
            </button>
          )}
        </div>
      </div>

      {/* Gate Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Core logic gates"
          className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
        >
          {GATE_LESSONS.map((g) => {
            const active = selectedGate === g.type;
            const explored = progress.exploredGates.includes(g.type);
            return (
              <button
                key={g.type}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectGate(g.type)}
                className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{g.name}</span>
                {explored && (
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-2">
          <span>Explored: {progress.exploredGates.length} / 3</span>
          <span aria-hidden="true">·</span>
          <span>
            {progress.passedSymbolQuiz
              ? 'Symbol Check Complete'
              : 'Pass Symbol Spot-Check to unlock Stage 2'}
          </span>
        </div>
      </div>

      {!quizOpen ? (
        /* Two-Zone Interactive Gate Stage */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Zone: Large Interactive Diagram (65%) */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between workbench-grid min-h-[380px]">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Interactive Gate Diagram</span>
              <span>{lesson.pinNote}</span>
            </div>

            <div className="my-auto py-8 flex items-center justify-center">
              <div className="w-full max-w-xl flex items-center justify-between gap-2 sm:gap-4">
                {/* Input Switches */}
                <div
                  className={`flex flex-col ${
                    lesson.inputCount === 2 ? 'gap-10' : 'gap-0'
                  } shrink-0`}
                >
                  <button
                    type="button"
                    onClick={() => setInputA((v) => (v === 1 ? 0 : 1))}
                    className={`w-28 sm:w-32 px-3 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      inputA === 1
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'bg-white border-slate-300 text-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-500">
                      Input A
                    </div>
                    <div className="font-mono text-base font-bold tabular-nums mt-0.5">
                      {inputA} · {inputA === 1 ? 'ON' : 'OFF'}
                    </div>
                  </button>

                  {lesson.inputCount === 2 && (
                    <button
                      type="button"
                      onClick={() => setInputB((v) => (v === 1 ? 0 : 1))}
                      className={`w-28 sm:w-32 px-3 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        inputB === 1
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-white border-slate-300 text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-xs font-semibold text-slate-500">
                        Input B
                      </div>
                      <div className="font-mono text-base font-bold tabular-nums mt-0.5">
                        {inputB} · {inputB === 1 ? 'ON' : 'OFF'}
                      </div>
                    </button>
                  )}
                </div>

                {/* Live Wires + Oversized Curved Symbol */}
                <div className="flex-1 min-w-[160px] flex items-center justify-center">
                  <svg
                    viewBox="0 0 260 150"
                    className="w-full max-w-[260px] h-auto"
                    aria-label={`${lesson.name} circuit with live signals`}
                  >
                    {/* Input Wires */}
                    {lesson.inputCount === 2 ? (
                      <>
                        <path
                          d="M 0 38 H 65 V 58 H 90"
                          fill="none"
                          stroke={inputA === 1 ? '#059669' : '#94a3b8'}
                          strokeWidth={inputA === 1 ? 4 : 3}
                          strokeLinecap="round"
                        />
                        {inputA === 1 && (
                          <path
                            d="M 0 38 H 65 V 58 H 90"
                            fill="none"
                            stroke="#a7f3d0"
                            strokeWidth="2.5"
                            className="wire-signal-active"
                          />
                        )}
                        <path
                          d="M 0 112 H 65 V 92 H 90"
                          fill="none"
                          stroke={inputB === 1 ? '#059669' : '#94a3b8'}
                          strokeWidth={inputB === 1 ? 4 : 3}
                          strokeLinecap="round"
                        />
                        {inputB === 1 && (
                          <path
                            d="M 0 112 H 65 V 92 H 90"
                            fill="none"
                            stroke="#a7f3d0"
                            strokeWidth="2.5"
                            className="wire-signal-active"
                          />
                        )}
                      </>
                    ) : (
                      <>
                        <line
                          x1="0"
                          y1="75"
                          x2="92"
                          y2="75"
                          stroke={inputA === 1 ? '#059669' : '#94a3b8'}
                          strokeWidth={inputA === 1 ? 4 : 3}
                          strokeLinecap="round"
                        />
                        {inputA === 1 && (
                          <line
                            x1="0"
                            y1="75"
                            x2="92"
                            y2="75"
                            stroke="#a7f3d0"
                            strokeWidth="2.5"
                            className="wire-signal-active"
                          />
                        )}
                      </>
                    )}

                    {/* Output Wire */}
                    <line
                      x1="176"
                      y1="75"
                      x2="260"
                      y2="75"
                      stroke={outputVal === 1 ? '#059669' : '#94a3b8'}
                      strokeWidth={outputVal === 1 ? 4 : 3}
                      strokeLinecap="round"
                    />
                    {outputVal === 1 && (
                      <line
                        x1="176"
                        y1="75"
                        x2="260"
                        y2="75"
                        stroke="#a7f3d0"
                        strokeWidth="2.5"
                        className="wire-signal-active"
                      />
                    )}

                    {/* Gate Body */}
                    {selectedGate === 'AND' && (
                      <path
                        d="M90 42 H128 C151 42 169 56 169 75 C169 94 151 108 128 108 H90 Z"
                        fill={outputVal === 1 ? '#ecfdf5' : '#ffffff'}
                        stroke={outputVal === 1 ? '#059669' : '#0f172a'}
                        strokeWidth="3.5"
                        strokeLinejoin="round"
                      />
                    )}

                    {selectedGate === 'OR' && (
                      <path
                        d="M88 42 C100 60 100 90 88 108 H124 C148 108 164 94 171 75 C164 56 148 42 124 42 H88 Z"
                        fill={outputVal === 1 ? '#ecfdf5' : '#ffffff'}
                        stroke={outputVal === 1 ? '#059669' : '#0f172a'}
                        strokeWidth="3.5"
                        strokeLinejoin="round"
                      />
                    )}

                    {selectedGate === 'NOT' && (
                      <>
                        <path
                          d="M92 42 L162 75 L92 108 Z"
                          fill={outputVal === 1 ? '#ecfdf5' : '#ffffff'}
                          stroke={outputVal === 1 ? '#059669' : '#0f172a'}
                          strokeWidth="3.5"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="170"
                          cy="75"
                          r="6.5"
                          fill="#ffffff"
                          stroke={outputVal === 1 ? '#059669' : '#0f172a'}
                          strokeWidth="3.5"
                        />
                      </>
                    )}

                    <text
                      x={selectedGate === 'NOT' ? '118' : '128'}
                      y="80"
                      textAnchor="middle"
                      fill={outputVal === 1 ? '#065f46' : '#0f172a'}
                      fontSize="14"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {selectedGate}
                    </text>
                  </svg>
                </div>

                {/* Output Bulb */}
                <div
                  className={`w-28 sm:w-32 px-3 py-3 rounded-xl border flex flex-col items-center text-center transition-colors shrink-0 ${
                    outputVal === 1
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-white border-slate-300 text-slate-700'
                  }`}
                >
                  <Lightbulb
                    className={`w-6 h-6 mb-1 ${
                      outputVal === 1 ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  />
                  <div className="text-xs font-semibold text-slate-500">
                    Output Q
                  </div>
                  <div className="font-mono text-base font-bold tabular-nums">
                    {outputVal} · {outputVal === 1 ? 'ON' : 'OFF'}
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center text-xs text-slate-500">
              Tap Input A {lesson.inputCount === 2 ? 'and Input B ' : ''}to test every combination.
            </div>
          </div>

          {/* Right Zone: Concise Rule & Quick Actions (35%) */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {lesson.name}
                </h2>
                <p className="text-slate-700 text-base font-medium mt-2 leading-relaxed">
                  {lesson.shortRule}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-500">
                  Real-World Example
                </div>
                <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                  {lesson.everydayExample}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-500 mb-2">
                  Current State
                </div>
                <div className="font-mono text-sm bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-slate-800 tabular-nums">
                  {lesson.inputCount === 2
                    ? `A = ${inputA}, B = ${inputB}  →  Q = ${outputVal}`
                    : `A = ${inputA}  →  Q = ${outputVal}`}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
              <button
                type="button"
                onClick={resetQuiz}
                className="w-full px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {progress.passedSymbolQuiz
                  ? 'Retake Symbol Spot-Check'
                  : 'Take Symbol Spot-Check'}
              </button>
              {progress.passedSymbolQuiz && (
                <button
                  type="button"
                  onClick={onGoToNextStage}
                  className="w-full px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Next: Truth Tables
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Symbol Spot-Check Mini-Quiz */
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs font-semibold text-slate-500">
                Question {quizIndex + 1} of {SYMBOL_QUIZ.length}
              </div>
              <h2 className="text-xl font-bold text-slate-900 mt-1">
                {currentQuestion.prompt}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setQuizOpen(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              Back to Explorer
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {currentQuestion.options.map((gateOpt) => {
              const isChosen = selectedOption === gateOpt;
              const isCorrectChoice =
                quizFeedback === 'correct' && gateOpt === currentQuestion.targetGate;
              const isWrongChoice =
                quizFeedback === 'wrong' && isChosen;

              return (
                <button
                  key={gateOpt}
                  type="button"
                  onClick={() => {
                    setSelectedOption(gateOpt);
                    setQuizFeedback(null);
                  }}
                  className={`p-6 rounded-xl border-2 flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer ${
                    isCorrectChoice
                      ? 'border-emerald-500 bg-emerald-50'
                      : isWrongChoice
                        ? 'border-amber-500 bg-amber-50'
                        : isChosen
                          ? 'border-sky-600 bg-sky-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <GateSymbolSvg type={gateOpt} className="w-28 h-20" />
                  <span className="text-xs font-medium text-slate-500">
                    Tap to select
                  </span>
                </button>
              );
            })}
          </div>

          {quizFeedback === 'wrong' && (
            <div className="px-4 py-3 bg-amber-50 border border-amber-300 rounded-lg text-sm text-amber-900 flex items-center justify-between gap-3">
              <span>
                Not quite — look closely at the shape: AND has a flat back, OR is curved and pointed, NOT has a triangle and circle.
              </span>
              <RotateCcw className="w-4 h-4 shrink-0 text-amber-700" />
            </div>
          )}

          {quizFeedback === 'correct' && (
            <div className="px-4 py-3 bg-emerald-50 border border-emerald-300 rounded-lg text-sm font-medium text-emerald-900 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Spot on! That is the {currentQuestion.targetGate} gate symbol.</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            {quizFeedback === 'correct' ? (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {quizIndex + 1 < SYMBOL_QUIZ.length
                    ? 'Next Question'
                    : 'Finish & Unlock Truth Tables'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!selectedOption}
                onClick={handleQuizCheck}
                className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Check Answer
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
