import { Check, Lock } from 'lucide-react';
import { ProgressState, StageId } from '../types/logic';

interface TopBarProps {
  activeStage: StageId;
  progress: ProgressState;
  onSelectStage: (stage: StageId) => void;
  onOpenProgress: () => void;
}

const STAGES: { id: StageId; label: string }[] = [
  { id: 1, label: '1. Gates' },
  { id: 2, label: '2. Truth Tables' },
  { id: 3, label: '3. Scenarios' },
  { id: 4, label: '4. Sandbox' },
];

export default function TopBar({
  activeStage,
  progress,
  onSelectStage,
  onOpenProgress,
}: TopBarProps) {
  const isUnlocked = (stageId: StageId) =>
    progress.teacherUnlockAll || stageId <= progress.highestUnlockedStage;

  const isCompleted = (stageId: StageId) => {
    if (stageId === 1) return progress.passedSymbolQuiz;
    if (stageId === 2) return progress.completedTables.length >= 3;
    if (stageId === 3) return progress.completedScenarios.length >= 4;
    return false;
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectStage(1)}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 rounded"
        >
          LogicGate Lab
        </button>

        <nav
          aria-label="Learning stages"
          className="flex items-center gap-2 sm:gap-6 overflow-x-auto no-scrollbar"
        >
          {STAGES.map((stage) => {
            const unlocked = isUnlocked(stage.id);
            const active = activeStage === stage.id;
            const done = isCompleted(stage.id);

            return (
              <button
                key={stage.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelectStage(stage.id)}
                title={
                  unlocked
                    ? stage.label
                    : 'Complete the previous stage to unlock'
                }
                className={`relative py-2 px-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded ${
                  active
                    ? 'text-sky-700 font-semibold'
                    : unlocked
                      ? 'text-slate-600 hover:text-slate-900 cursor-pointer'
                      : 'text-slate-400 cursor-not-allowed'
                }`}
              >
                <span>{stage.label}</span>
                {!unlocked && (
                  <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                )}
                {unlocked && done && (
                  <Check
                    className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                    aria-label="Completed"
                  />
                )}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-1 right-1 h-0.5 bg-sky-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenProgress}
            className="px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Progress
          </button>
        </div>
      </div>
    </header>
  );
}
