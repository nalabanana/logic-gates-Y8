import { useEffect } from 'react';
import { Check, Lock, RotateCcw, Unlock, X } from 'lucide-react';
import { ProgressState, StageId } from '../types/logic';

interface ProgressModalProps {
  open: boolean;
  progress: ProgressState;
  onClose: () => void;
  onToggleTeacherUnlock: () => void;
  onResetProgress: () => void;
  onJumpToStage: (stage: StageId) => void;
}

export default function ProgressModal({
  open,
  progress,
  onClose,
  onToggleTeacherUnlock,
  onResetProgress,
  onJumpToStage,
}: ProgressModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const isStageUnlocked = (id: StageId) =>
    progress.teacherUnlockAll || id <= progress.highestUnlockedStage;

  const stages: {
    id: StageId;
    title: string;
    statusText: string;
    done: boolean;
  }[] = [
    {
      id: 1,
      title: '1. Meet the Gates',
      statusText: progress.passedSymbolQuiz
        ? 'Symbol Spot-Check passed'
        : `${progress.exploredGates.length} of 3 gates explored`,
      done: progress.passedSymbolQuiz,
    },
    {
      id: 2,
      title: '2. Truth Tables',
      statusText: `${progress.completedTables.length} of 4 tables solved`,
      done: progress.completedTables.length >= 3,
    },
    {
      id: 3,
      title: '3. Scenario Circuits',
      statusText: `${progress.completedScenarios.length} of 4 scenarios built`,
      done: progress.completedScenarios.length >= 4,
    },
    {
      id: 4,
      title: '4. Logic Sandbox',
      statusText: isStageUnlocked(4)
        ? 'Unlocked for complex simulations'
        : 'Complete Stages 1–3 to unlock',
      done: false,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-lg p-6 space-y-6"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2
              id="progress-modal-title"
              className="text-xl font-bold text-slate-900"
            >
              Your Progress
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete each stage in order to unlock the Logic Sandbox.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close progress window"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {stages.map((st) => {
            const unlocked = isStageUnlocked(st.id);
            return (
              <div
                key={st.id}
                className="flex items-center justify-between gap-4 p-3.5 rounded-lg border border-slate-200 bg-slate-50/70"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                    <span>{st.title}</span>
                    {st.done && (
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    {!unlocked && (
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {st.statusText}
                  </div>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToStage(st.id);
                      onClose();
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-sky-700 bg-white border border-sky-200 hover:bg-sky-50 rounded-md cursor-pointer shrink-0"
                  >
                    Open
                  </button>
                ) : (
                  <span className="text-xs font-medium text-slate-400 shrink-0">
                    Locked
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Teacher Mode & Reset Controls */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onToggleTeacherUnlock}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              progress.teacherUnlockAll
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {progress.teacherUnlockAll ? (
              <>
                <Unlock className="w-3.5 h-3.5" />
                <span>Teacher Unlock: All Stages Open</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>Teacher Mode: Unlock All Stages</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetProgress}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-red-700 hover:bg-red-50 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Progress</span>
          </button>
        </div>
      </div>
    </div>
  );
}
