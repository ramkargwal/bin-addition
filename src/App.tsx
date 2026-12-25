import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ListChecks,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { BinaryBoard, type FeedbackStatus } from './components/BinaryBoard';
import { Keypad } from './components/Keypad';
import { QuizSetupModal } from './components/QuizSetupModal';
import { QuizResult } from './components/QuizResult';
import {
  MAX_RESULT_BITS,
  computeAdditionSteps,
  generateProblem,
  parseTypedOrder,
  typedOrderToBinary,
  type Problem,
} from './lib/binary';
import {
  playBackspaceSound,
  playBitSound,
  playCarrySound,
  playCorrectSound,
  playNewProblemSound,
  playWrongSound,
} from './lib/sound';
import {
  loadGameState,
  saveGameState,
  type StoredGameState,
} from './lib/storage';
import type { QuizAnswerRecord, QuizSummaryData } from './lib/quizShare';

const OPERAND_COUNTS = [2, 3, 4, 5] as const;

type AppMode = 'practice' | 'quiz' | 'quiz-result';

interface ActiveQuiz {
  totalQuestions: number;
  operandCount: number;
  currentIndex: number; // 0-based
  answers: QuizAnswerRecord[];
  startedAt: number;
}

export default function App() {
  const [gameState, setGameState] = useState<StoredGameState>(() =>
    loadGameState()
  );
  const { operandCount, soundEnabled, streak, solved } = gameState;
  const [streakBumpKey, setStreakBumpKey] = useState(0);

  const [mode, setMode] = useState<AppMode>('practice');
  const [quizSetupOpen, setQuizSetupOpen] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null);
  const [quizSummary, setQuizSummary] = useState<QuizSummaryData | null>(null);
  const [quizLocked, setQuizLocked] = useState(false);

  const problemIdRef = useRef(1);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  const [problem, setProblem] = useState<Problem>(() =>
    generateProblem(operandCount, problemIdRef.current)
  );

  const [typedOrder, setTypedOrder] = useState('');
  const [justEnteredKey, setJustEnteredKey] = useState(0);
  const [feedbackStatus, setFeedbackStatus] = useState<FeedbackStatus>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [winKey, setWinKey] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);

  const [showCarryRow, setShowCarryRow] = useState(true);
  const [carries, setCarries] = useState<Record<number, number>>({});
  const [stepsOpen, setStepsOpen] = useState(false);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAutoAdvance, [clearAutoAdvance]);

  const hasMountedRef = useRef(false);
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    saveGameState(gameState);
  }, [gameState]);

  const resetBoardState = useCallback(() => {
    setTypedOrder('');
    setFeedbackStatus('idle');
    setFeedbackMessage('');
    setWrongAttempts(0);
    setCarries({});
    setStepsOpen(false);
    setQuizLocked(false);
  }, []);

  const startNewProblem = useCallback(
    (count = operandCount, playSound = true) => {
      clearAutoAdvance();
      problemIdRef.current += 1;
      setProblem((prev) =>
        generateProblem(count, problemIdRef.current, prev.operands)
      );
      resetBoardState();
      if (playSound) {
        playNewProblemSound(soundEnabled);
      }
    },
    [clearAutoAdvance, operandCount, resetBoardState, soundEnabled]
  );

  const handleNew = useCallback(() => {
    startNewProblem();
  }, [startNewProblem]);

  const finalizeQuiz = useCallback(
    (quiz: ActiveQuiz, answers: QuizAnswerRecord[]) => {
      clearAutoAdvance();
      const correctCount = answers.filter((a) => a.isCorrect).length;
      const elapsedSeconds = Math.max(
        1,
        Math.round((Date.now() - quiz.startedAt) / 1000)
      );
      setQuizSummary({
        totalQuestions: quiz.totalQuestions,
        correctCount,
        wrongCount: quiz.totalQuestions - correctCount,
        operandCount: quiz.operandCount,
        elapsedSeconds,
        answers,
      });
      setActiveQuiz(null);
      setQuizLocked(false);
      setMode('quiz-result');
      playCorrectSound(soundEnabled);
    },
    [clearAutoAdvance, soundEnabled]
  );

  const advanceQuizStep = useCallback(
    (quiz: ActiveQuiz, answers: QuizAnswerRecord[]) => {
      clearAutoAdvance();
      if (answers.length >= quiz.totalQuestions) {
        finalizeQuiz(quiz, answers);
        return;
      }
      problemIdRef.current += 1;
      setActiveQuiz({
        ...quiz,
        currentIndex: quiz.currentIndex + 1,
        answers,
      });
      setProblem((prev) =>
        generateProblem(quiz.operandCount, problemIdRef.current, prev.operands)
      );
      resetBoardState();
      playNewProblemSound(soundEnabled);
    },
    [clearAutoAdvance, finalizeQuiz, resetBoardState, soundEnabled]
  );

  const handleStartQuiz = useCallback(
    (questionCount: number, quizOperandCount: number) => {
      clearAutoAdvance();
      setQuizSetupOpen(false);
      setQuizSummary(null);
      setGameState((prev) => ({ ...prev, operandCount: quizOperandCount }));
      setActiveQuiz({
        totalQuestions: questionCount,
        operandCount: quizOperandCount,
        currentIndex: 0,
        answers: [],
        startedAt: Date.now(),
      });
      setMode('quiz');
      problemIdRef.current += 1;
      setProblem((prev) =>
        generateProblem(quizOperandCount, problemIdRef.current, prev.operands)
      );
      resetBoardState();
      playNewProblemSound(soundEnabled);
    },
    [clearAutoAdvance, resetBoardState, soundEnabled]
  );

  const handleExitQuiz = useCallback(() => {
    clearAutoAdvance();
    setActiveQuiz(null);
    setQuizSummary(null);
    setMode('practice');
    problemIdRef.current += 1;
    setProblem((prev) =>
      generateProblem(operandCount, problemIdRef.current, prev.operands)
    );
    resetBoardState();
  }, [clearAutoAdvance, operandCount, resetBoardState]);

  const handleQuizManualAdvance = useCallback(() => {
    if (!activeQuiz || !quizLocked) return;
    advanceQuizStep(activeQuiz, activeQuiz.answers);
  }, [activeQuiz, quizLocked, advanceQuizStep]);

  const handleQuizSkip = useCallback(() => {
    if (!activeQuiz || quizLocked) return;
    const record: QuizAnswerRecord = {
      index: activeQuiz.currentIndex + 1,
      operands: problem.operands,
      bitLength: problem.bitLength,
      correctSum: problem.correctSum,
      correctBinary: problem.correctBinary,
      userBinary: null,
      userSum: null,
      isCorrect: false,
      skipped: true,
    };
    const nextAnswers = [...activeQuiz.answers, record];
    advanceQuizStep(activeQuiz, nextAnswers);
  }, [activeQuiz, quizLocked, problem, advanceQuizStep]);

  const handleSelectCount = useCallback(
    (count: number) => {
      if (
        count === operandCount &&
        typedOrder.length === 0 &&
        feedbackStatus === 'idle'
      ) {
        return;
      }
      setGameState((prev) => ({ ...prev, operandCount: count }));
      startNewProblem(count);
    },
    [operandCount, typedOrder.length, feedbackStatus, startNewProblem]
  );

  const handleToggleSound = useCallback(() => {
    setGameState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const handleDigit = useCallback(
    (digit: '0' | '1') => {
      if (feedbackStatus === 'correct' || quizLocked) return;
      if (typedOrder.length >= MAX_RESULT_BITS) return;
      setTypedOrder((prev) => prev + digit);
      setJustEnteredKey((k) => k + 1);
      if (feedbackStatus !== 'idle') {
        setFeedbackStatus('idle');
        setFeedbackMessage('');
      }
      playBitSound(digit, soundEnabled);
    },
    [feedbackStatus, quizLocked, typedOrder.length, soundEnabled]
  );

  const handleBackspace = useCallback(() => {
    if (feedbackStatus === 'correct' || quizLocked) return;
    if (typedOrder.length === 0) return;
    setTypedOrder((prev) => prev.slice(0, -1));
    if (feedbackStatus !== 'idle') {
      setFeedbackStatus('idle');
      setFeedbackMessage('');
    }
    playBackspaceSound(soundEnabled);
  }, [feedbackStatus, quizLocked, typedOrder.length, soundEnabled]);

  const handleCycleCarry = useCallback(
    (bitPos: number) => {
      const maxCarry = Math.max(1, problem.operands.length);
      setCarries((prev) => {
        const current = prev[bitPos] || 0;
        const next = current >= maxCarry ? 0 : current + 1;
        return { ...prev, [bitPos]: next };
      });
      playCarrySound(soundEnabled);
    },
    [problem.operands.length, soundEnabled]
  );

  const handleClearCarries = useCallback(() => {
    setCarries({});
    playBackspaceSound(soundEnabled);
  }, [soundEnabled]);

  const handleCheck = useCallback(() => {
    // Quiz mode auto-advance / manual advance
    if (mode === 'quiz' && activeQuiz) {
      if (quizLocked) {
        advanceQuizStep(activeQuiz, activeQuiz.answers);
        return;
      }

      const userSum = parseTypedOrder(typedOrder);
      if (userSum === null) {
        setFeedbackStatus('wrong');
        setFeedbackMessage('Enter 0 or 1 from right to left');
        setShakeKey((k) => k + 1);
        playWrongSound(soundEnabled);
        return;
      }

      const isCorrect = userSum === problem.correctSum;
      const record: QuizAnswerRecord = {
        index: activeQuiz.currentIndex + 1,
        operands: problem.operands,
        bitLength: problem.bitLength,
        correctSum: problem.correctSum,
        correctBinary: problem.correctBinary,
        userBinary: typedOrderToBinary(typedOrder),
        userSum,
        isCorrect,
        skipped: false,
      };
      const updatedQuiz: ActiveQuiz = {
        ...activeQuiz,
        answers: [...activeQuiz.answers, record],
      };

      setActiveQuiz(updatedQuiz);
      setQuizLocked(true);

      if (isCorrect) {
        setFeedbackStatus('correct');
        setWinKey((k) => k + 1);
        setStreakBumpKey((k) => k + 1);
        setFeedbackMessage(
          `${problem.operands.join(' + ')} = ${problem.correctSum}`
        );
        setGameState((prev) => {
          const nextStreak = prev.streak + 1;
          return {
            ...prev,
            solved: prev.solved + 1,
            streak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
          };
        });
        playCorrectSound(soundEnabled);
      } else {
        setFeedbackStatus('wrong');
        setWrongAttempts((n) => n + 1);
        setGameState((prev) =>
          prev.streak === 0 ? prev : { ...prev, streak: 0 }
        );
        setShakeKey((k) => k + 1);
        playWrongSound(soundEnabled);
        setFeedbackMessage(
          `Answer: ${problem.correctBinary}₂ (${problem.correctSum})`
        );
      }

      const delayMs = isCorrect ? 1100 : 1700;
      clearAutoAdvance();
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        advanceQuizStep(updatedQuiz, updatedQuiz.answers);
      }, delayMs);
      return;
    }

    // Practice mode
    if (feedbackStatus === 'correct') {
      startNewProblem();
      return;
    }

    const userSum = parseTypedOrder(typedOrder);
    if (userSum === null) {
      setFeedbackStatus('wrong');
      setFeedbackMessage('Enter 0 or 1 from right to left');
      setShakeKey((k) => k + 1);
      playWrongSound(soundEnabled);
      return;
    }

    if (userSum === problem.correctSum) {
      setFeedbackStatus('correct');
      setWinKey((k) => k + 1);
      setStreakBumpKey((k) => k + 1);
      setFeedbackMessage(
        `${problem.operands.join(' + ')} = ${problem.correctSum}`
      );
      setGameState((prev) => {
        const nextStreak = prev.streak + 1;
        return {
          ...prev,
          solved: prev.solved + 1,
          streak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
        };
      });
      playCorrectSound(soundEnabled);
    } else {
      setFeedbackStatus('wrong');
      setWrongAttempts((n) => n + 1);
      setGameState((prev) =>
        prev.streak === 0 ? prev : { ...prev, streak: 0 }
      );
      setShakeKey((k) => k + 1);
      playWrongSound(soundEnabled);

      const diff = userSum - problem.correctSum;
      if (Math.abs(diff) === 1) {
        setFeedbackMessage('Off by 1 — check the red dot');
      } else {
        setFeedbackMessage('Check the marked column and try again');
      }
    }
  }, [
    mode,
    activeQuiz,
    quizLocked,
    typedOrder,
    problem,
    soundEnabled,
    feedbackStatus,
    advanceQuizStep,
    clearAutoAdvance,
    startNewProblem,
  ]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;

      if (quizSetupOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setQuizSetupOpen(false);
        }
        return;
      }

      if (stepsOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setStepsOpen(false);
        }
        return;
      }

      if (mode === 'quiz-result') return;

      if (e.key === '0' || e.key === '1') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleCheck();
      } else if ((e.key === 'n' || e.key === 'N') && mode === 'practice') {
        e.preventDefault();
        startNewProblem();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    quizSetupOpen,
    stepsOpen,
    mode,
    handleDigit,
    handleBackspace,
    handleCheck,
    startNewProblem,
  ]);

  const steps = useMemo(
    () =>
      stepsOpen ? computeAdditionSteps(problem.operands, problem.bitLength) : [],
    [stepsOpen, problem.operands, problem.bitLength]
  );

  const isQuizMode = mode === 'quiz' && activeQuiz !== null;
  const quizCorrectSoFar = activeQuiz
    ? activeQuiz.answers.filter((a) => a.isCorrect).length
    : 0;
  const isLastQuizQuestion =
    activeQuiz !== null &&
    activeQuiz.answers.length >= activeQuiz.totalQuestions;
  const quizProgressPct = activeQuiz
    ? (activeQuiz.answers.length / activeQuiz.totalQuestions) * 100
    : 0;

  return (
    <div className="min-h-dvh w-full text-[#0F172A] flex flex-col items-center justify-between px-4 sm:px-6 py-4 sm:py-6">
      {/* Crisp Minimal Header with 2x2 Geometric Binary Tile Mark, Quiz Icon & Sound Toggle */}
      <header className="w-full max-w-[500px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="2" y="2" width="9" height="9" rx="2.5" fill="#2563EB" />
            <rect x="13" y="2" width="9" height="9" rx="2.5" fill="#CBD5E1" />
            <rect x="2" y="13" width="9" height="9" rx="2.5" fill="#CBD5E1" />
            <rect x="13" y="13" width="9" height="9" rx="2.5" fill="#6366F1" />
          </svg>
          <h1 className="text-lg font-bold tracking-[-0.02em] bg-gradient-to-r from-[#0F172A] via-[#1D4ED8] to-[#4F46E5] bg-clip-text text-transparent whitespace-nowrap">
            Bin Addition
          </h1>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isQuizMode && (
            <div className="flex items-center text-[11px] sm:text-xs font-mono font-semibold tabular-nums text-[#64748B] whitespace-nowrap mr-0.5">
              <span
                key={`streak-${streakBumpKey}`}
                className={`${streak > 0 ? 'text-[#D97706]' : 'text-[#64748B]'} ${
                  streakBumpKey > 0 ? 'streak-bump' : ''
                }`}
              >
                Streak {streak}
              </span>
              {solved > 0 && (
                <span className="hidden sm:inline">
                  <span className="mx-1.5 text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span>{solved} solved</span>
                </span>
              )}
            </div>
          )}

          {isQuizMode && (
            <div className="text-xs font-mono font-bold tabular-nums text-[#059669] whitespace-nowrap mr-1">
              Score {quizCorrectSoFar}/{activeQuiz.answers.length}
            </div>
          )}

          <button
            type="button"
            onClick={() => setQuizSetupOpen(true)}
            aria-label="Start quiz"
            title="Start quiz"
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#2563EB] hover:bg-white/90 hover:text-[#1D4ED8] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <ListChecks className="w-[19px] h-[19px]" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            title={soundEnabled ? 'Sound on' : 'Sound muted'}
            className="min-w-[40px] min-h-[40px] -mr-2 rounded-xl flex items-center justify-center text-[#64748B] hover:text-[#1D4ED8] hover:bg-white/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            {soundEnabled ? (
              <Volume2 className="w-[18px] h-[18px]" strokeWidth={2} />
            ) : (
              <VolumeX className="w-[18px] h-[18px]" strokeWidth={2} />
            )}
          </button>
        </div>
      </header>

      {/* Main Content: Either Quiz Result or Shared Calculation Panel */}
      <main className="w-full max-w-[500px] flex-1 flex flex-col justify-center gap-4 sm:gap-5 py-4 sm:py-6">
        {mode === 'quiz-result' && quizSummary ? (
          <QuizResult
            summary={quizSummary}
            onPlayAgain={() =>
              handleStartQuiz(
                quizSummary.totalQuestions,
                quizSummary.operandCount
              )
            }
            onBackToPractice={handleExitQuiz}
          />
        ) : (
          <>
            {/* Top Bar: Quiz Progress (in Quiz mode) OR Operand Count Dock (in Practice mode) + Carry Toggle */}
            <div className="flex items-center justify-between gap-3">
              {isQuizMode ? (
                <div className="flex-1 min-w-0 flex items-center gap-3 bg-white border border-[#E2E8F0] rounded-2xl px-3.5 h-11 shadow-[0_4px_12px_rgba(15,23,42,0.05)]">
                  <span className="font-mono text-xs font-bold tabular-nums text-[#2563EB] whitespace-nowrap shrink-0">
                    Q {Math.min(activeQuiz.currentIndex + 1, activeQuiz.totalQuestions)}/
                    {activeQuiz.totalQuestions}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-[width] duration-300 ease-out"
                      style={{ width: `${quizProgressPct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExitQuiz}
                    className="text-xs font-semibold text-[#64748B] hover:text-[#E11D48] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Exit
                  </button>
                </div>
              ) : (
                <div
                  className="inline-flex items-center p-1 rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_4px_12px_rgba(15,23,42,0.05)]"
                  role="group"
                  aria-label="How many numbers to add"
                >
                  {OPERAND_COUNTS.map((count) => {
                    const active = operandCount === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => handleSelectCount(count)}
                        aria-pressed={active}
                        className={`min-w-[44px] h-9 px-3 rounded-xl font-mono text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] ${
                          active
                            ? 'bg-[#2563EB] text-white shadow-[0_3px_10px_rgba(37,99,235,0.28)]'
                            : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowCarryRow((v) => !v)}
                aria-pressed={showCarryRow}
                className={`h-11 px-4 rounded-2xl text-xs font-semibold border transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F59E0B] ${
                  showCarryRow
                    ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#B45309] shadow-[0_3px_10px_rgba(245,158,11,0.18)]'
                    : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:border-[#CBD5E1] shadow-[0_4px_12px_rgba(15,23,42,0.04)]'
                }`}
              >
                Carry
              </button>
            </div>

            {/* Hero White Binary Board */}
            <BinaryBoard
              problem={problem}
              typedOrder={typedOrder}
              justEnteredKey={justEnteredKey}
              feedbackStatus={feedbackStatus}
              shakeKey={shakeKey}
              winKey={winKey}
              carries={carries}
              showCarryRow={showCarryRow}
              onCycleCarry={handleCycleCarry}
              onClearCarries={handleClearCarries}
            />

            {/* Single Fixed-Height Feedback Line */}
            <div
              role="status"
              aria-live="polite"
              className="h-7 flex items-center justify-center gap-2 text-sm font-semibold text-center"
            >
              {feedbackStatus === 'correct' && (
                <span className="inline-flex items-center gap-1.5 text-[#059669] font-mono text-[13px] tabular-nums">
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2.4} />
                  <span>Correct · {feedbackMessage}</span>
                </span>
              )}

              {feedbackStatus === 'wrong' && (
                <span className="inline-flex items-center gap-1.5 text-[#E11D48] text-[13px]">
                  <XCircle className="w-4 h-4 shrink-0" strokeWidth={2.2} />
                  <span>{feedbackMessage}</span>
                  {!isQuizMode && wrongAttempts >= 1 && (
                    <button
                      type="button"
                      onClick={() => setStepsOpen(true)}
                      className="ml-1 text-xs font-bold text-[#2563EB] underline underline-offset-2 hover:text-[#1D4ED8] whitespace-nowrap cursor-pointer"
                    >
                      Steps
                    </button>
                  )}
                </span>
              )}

              {feedbackStatus === 'idle' && (
                <span className="text-xs font-medium text-[#64748B]">
                  Add right to left
                </span>
              )}
            </div>

            {/* Vibrant Tactile Keypad */}
            <Keypad
              feedbackStatus={feedbackStatus}
              canBackspace={typedOrder.length > 0}
              canTypeMore={typedOrder.length < MAX_RESULT_BITS}
              lockDigits={isQuizMode && quizLocked}
              advanceLabel={
                isQuizMode && isLastQuizQuestion ? 'Results' : 'Next'
              }
              secondaryMode={isQuizMode ? 'skip' : 'new'}
              onDigit={handleDigit}
              onBackspace={handleBackspace}
              onCheck={handleCheck}
              onAdvance={isQuizMode ? handleQuizManualAdvance : handleNew}
              onNew={isQuizMode ? handleQuizSkip : handleNew}
            />
          </>
        )}
      </main>

      <div className="h-2 shrink-0" aria-hidden="true" />

      {/* Quiz Setup Modal */}
      {quizSetupOpen && (
        <QuizSetupModal
          defaultOperandCount={operandCount}
          onStart={handleStartQuiz}
          onClose={() => setQuizSetupOpen(false)}
        />
      )}

      {/* On-Demand Column Steps Modal */}
      {stepsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-xs"
          onClick={() => setStepsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Step-by-step addition breakdown"
        >
          <div
            className="w-full max-w-[380px] rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-[#0F172A]">
                Right-to-left steps
              </h2>
              <button
                type="button"
                onClick={() => setStepsOpen(false)}
                aria-label="Close steps"
                className="w-8 h-8 -mr-1.5 rounded-xl flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col divide-y divide-[#F1F5F9] font-mono text-xs tabular-nums">
              {steps.map((step) => {
                const expr = [
                  ...(step.carryIn > 0 ? [String(step.carryIn)] : []),
                  ...step.operandBits.map(String),
                ].join(' + ');

                return (
                  <div
                    key={`step-${step.bitPos}`}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-[#475569]">
                      <strong className="inline-block w-8 text-[#2563EB]">
                        {step.placeLabel}
                      </strong>
                      {expr} = {step.columnTotal}
                    </span>
                    <span className="text-[#334155] whitespace-nowrap shrink-0">
                      bit{' '}
                      <strong className="text-[#059669]">
                        {step.resultBit}
                      </strong>
                      {step.carryOut > 0 && (
                        <span className="text-[#D97706]">
                          {' '}
                          · c{step.carryOut}
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-mono font-semibold text-[#0F172A] tabular-nums">
              <span>Total</span>
              <span>
                {problem.operands.join(' + ')} = {problem.correctSum} (
                {problem.correctBinary}₂)
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
