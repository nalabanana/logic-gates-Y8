import { useEffect, useState } from 'react';
import GateExplorer from './components/GateExplorer';
import LogicSandbox from './components/LogicSandbox';
import ProgressModal from './components/ProgressModal';
import ScenarioBuilder from './components/ScenarioBuilder';
import TopBar from './components/TopBar';
import TruthTableLab from './components/TruthTableLab';
import { CoreGateType, ProgressState, StageId } from './types/logic';

const STORAGE_KEY = 'logicgate-lab-progress-v1';

const INITIAL_PROGRESS: ProgressState = {
  highestUnlockedStage: 1,
  exploredGates: ['AND'],
  passedSymbolQuiz: false,
  completedTables: [],
  completedScenarios: [],
  teacherUnlockAll: false,
};

function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export default function App() {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);
  const [activeStage, setActiveStage] = useState<StageId>(1);
  const [progressOpen, setProgressOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const handleSelectStage = (stage: StageId) => {
    if (progress.teacherUnlockAll || stage <= progress.highestUnlockedStage) {
      setActiveStage(stage);
    }
  };

  const handleExploreGate = (gate: CoreGateType) => {
    setProgress((prev) => {
      if (prev.exploredGates.includes(gate)) return prev;
      return {
        ...prev,
        exploredGates: [...prev.exploredGates, gate],
      };
    });
  };

  const handlePassQuiz = () => {
    setProgress((prev) => ({
      ...prev,
      passedSymbolQuiz: true,
      highestUnlockedStage: Math.max(prev.highestUnlockedStage, 2) as StageId,
    }));
  };

  const handleCompleteTable = (tableId: string) => {
    setProgress((prev) => {
      const nextTables = prev.completedTables.includes(tableId)
        ? prev.completedTables
        : [...prev.completedTables, tableId];
      const coreSolved = ['not-table', 'and-table', 'or-table'].every((id) =>
        nextTables.includes(id)
      );
      return {
        ...prev,
        completedTables: nextTables,
        highestUnlockedStage: coreSolved
          ? (Math.max(prev.highestUnlockedStage, 3) as StageId)
          : prev.highestUnlockedStage,
      };
    });
  };

  const handleCompleteScenario = (scenarioId: string) => {
    setProgress((prev) => {
      const nextScenarios = prev.completedScenarios.includes(scenarioId)
        ? prev.completedScenarios
        : [...prev.completedScenarios, scenarioId];
      const allFourDone = nextScenarios.length >= 4;
      return {
        ...prev,
        completedScenarios: nextScenarios,
        highestUnlockedStage: allFourDone
          ? (Math.max(prev.highestUnlockedStage, 4) as StageId)
          : prev.highestUnlockedStage,
      };
    });
  };

  const handleToggleTeacherUnlock = () => {
    setProgress((prev) => ({
      ...prev,
      teacherUnlockAll: !prev.teacherUnlockAll,
    }));
  };

  const handleResetProgress = () => {
    setProgress(INITIAL_PROGRESS);
    setActiveStage(1);
    setProgressOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeStage={activeStage}
        progress={progress}
        onSelectStage={handleSelectStage}
        onOpenProgress={() => setProgressOpen(true)}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeStage === 1 && (
          <GateExplorer
            progress={progress}
            onExploreGate={handleExploreGate}
            onPassQuiz={handlePassQuiz}
            onGoToNextStage={() => setActiveStage(2)}
          />
        )}

        {activeStage === 2 && (
          <TruthTableLab
            progress={progress}
            onCompleteTable={handleCompleteTable}
            onGoToNextStage={() => setActiveStage(3)}
          />
        )}

        {activeStage === 3 && (
          <ScenarioBuilder
            progress={progress}
            onCompleteScenario={handleCompleteScenario}
            onGoToSandbox={() => setActiveStage(4)}
          />
        )}

        {activeStage === 4 && <LogicSandbox />}
      </main>

      <ProgressModal
        open={progressOpen}
        progress={progress}
        onClose={() => setProgressOpen(false)}
        onToggleTeacherUnlock={handleToggleTeacherUnlock}
        onResetProgress={handleResetProgress}
        onJumpToStage={(stage) => setActiveStage(stage)}
      />
    </div>
  );
}
