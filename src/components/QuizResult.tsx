import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  RotateCw,
  Share2,
  XCircle,
} from 'lucide-react';
import {
  downloadQuizResultPng,
  formatDuration,
  getQuizPercentage,
  getScoreLabel,
  shareQuizResult,
  type QuizSummaryData,
} from '../lib/quizShare';

interface QuizResultProps {
  summary: QuizSummaryData;
  onPlayAgain: () => void;
  onBackToPractice: () => void;
}

export const QuizResult: React.FC<QuizResultProps> = ({
  summary,
  onPlayAgain,
  onBackToPractice,
}) => {
  const [shareStatus, setShareStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const pct = getQuizPercentage(summary.correctCount, summary.totalQuestions);

  const ringStroke =
    pct >= 80 ? '#10B981' : pct >= 50 ? '#2563EB' : '#F43F5E';

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const handleShare = async () => {
    if (busy) return;
    setBusy(true);
    setShareStatus('');
    try {
      const outcome = await shareQuizResult(summary);
      if (outcome === 'shared') {
        setShareStatus('Result image shared!');
      } else if (outcome === 'downloaded') {
        setShareStatus('Screenshot saved to your device');
      }
    } catch {
      setShareStatus('Could not share — try Save PNG');
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async () => {
    if (busy) return;
    setBusy(true);
    setShareStatus('');
    try {
      await downloadQuizResultPng(summary);
      setShareStatus('Screenshot saved to your device');
    } catch {
      setShareStatus('Could not save screenshot');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4 row-enter">
      {/* Main Result Card */}
      <div className="w-full rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_20px_45px_-15px_rgba(15,23,42,0.10),0_4px_12px_-4px_rgba(15,23,42,0.04)] p-6 sm:p-7 flex flex-col items-center">
        <div className="text-xs font-semibold text-[#64748B] mb-4">
          Quiz Complete
        </div>

        {/* SVG Score Ring */}
        <div className="relative w-36 h-36 flex items-center justify-center mb-3">
          <svg
            className="w-full h-full -rotate-90"
            viewBox="0 0 132 132"
            aria-hidden="true"
          >
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="12"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke={ringStroke}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-500 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-3xl font-extrabold tabular-nums text-[#0F172A] leading-none">
              {pct}%
            </span>
            <span className="font-mono text-xs font-bold tabular-nums text-[#64748B] mt-1">
              {summary.correctCount} / {summary.totalQuestions}
            </span>
          </div>
        </div>

        <h2 className="text-xl font-bold text-[#0F172A] mb-5">
          {getScoreLabel(pct)}
        </h2>

        {/* Compact Stats Grid */}
        <div className="w-full grid grid-cols-4 gap-2 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] py-3 px-2 mb-5">
          <div className="text-center">
            <div className="font-mono text-lg font-extrabold tabular-nums text-[#059669]">
              {summary.correctCount}
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">Correct</div>
          </div>
          <div className="text-center border-l border-[#E2E8F0]">
            <div className="font-mono text-lg font-extrabold tabular-nums text-[#E11D48]">
              {summary.wrongCount}
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">Wrong</div>
          </div>
          <div className="text-center border-l border-[#E2E8F0]">
            <div className="font-mono text-lg font-extrabold tabular-nums text-[#2563EB]">
              {summary.operandCount}
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">Nums</div>
          </div>
          <div className="text-center border-l border-[#E2E8F0]">
            <div className="font-mono text-lg font-extrabold tabular-nums text-[#4F46E5]">
              {formatDuration(summary.elapsedSeconds)}
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">Time</div>
          </div>
        </div>

        {/* Share + Download Screenshot Actions */}
        <div className="w-full grid grid-cols-[1fr_auto] gap-2.5">
          <button
            type="button"
            onClick={handleShare}
            disabled={busy}
            className="key-check h-12 rounded-2xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
          >
            <Share2 className="w-4 h-4 shrink-0" strokeWidth={2.4} />
            <span>{busy ? 'Preparing...' : 'Share Result'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={busy}
            aria-label="Save result screenshot as PNG"
            title="Save PNG screenshot"
            className="key-zero h-12 px-4 rounded-2xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] disabled:opacity-60 text-[#334155] font-semibold text-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <Download className="w-4 h-4 shrink-0" strokeWidth={2.2} />
            <span className="hidden sm:inline">PNG</span>
          </button>
        </div>

        {shareStatus && (
          <p
            role="status"
            aria-live="polite"
            className="mt-2.5 text-xs font-medium text-[#059669]"
          >
            {shareStatus}
          </p>
        )}

        {/* Compact Scrollable Review */}
        {summary.answers.length > 0 && (
          <div className="w-full mt-5 pt-4 border-t border-[#E2E8F0]">
            <div className="text-xs font-semibold text-[#64748B] mb-2">
              Review
            </div>
            <ul className="max-h-44 overflow-y-auto divide-y divide-[#F1F5F9] pr-1">
              {summary.answers.map((ans) => (
                <li
                  key={`q-${ans.index}`}
                  className="py-2 flex items-center justify-between gap-2 text-xs font-mono tabular-nums"
                >
                  <div className="min-w-0 flex items-center gap-2">
                    {ans.isCorrect ? (
                      <CheckCircle2
                        className="w-4 h-4 text-[#10B981] shrink-0"
                        strokeWidth={2.4}
                      />
                    ) : (
                      <XCircle
                        className="w-4 h-4 text-[#F43F5E] shrink-0"
                        strokeWidth={2.4}
                      />
                    )}
                    <span className="text-[#475569] truncate">
                      {ans.index}. {ans.operands.join('+')} ={' '}
                      <strong className="text-[#0F172A]">
                        {ans.correctBinary}
                      </strong>
                      <span className="text-[#94A3B8]"> ({ans.correctSum})</span>
                    </span>
                  </div>
                  <span
                    className={`shrink-0 font-semibold ${
                      ans.isCorrect ? 'text-[#059669]' : 'text-[#E11D48]'
                    }`}
                  >
                    {ans.skipped
                      ? 'Skip'
                      : ans.isCorrect
                        ? 'OK'
                        : ans.userBinary
                          ? `${ans.userBinary}${ans.userSum !== null ? ` (${ans.userSum})` : ''}`
                          : '—'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Play Again / Back to Practice */}
      <div className="grid grid-cols-[1.35fr_1fr] gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="key-next h-[52px] rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <RotateCw className="w-4 h-4 shrink-0" strokeWidth={2.4} />
          <span>New Quiz</span>
        </button>

        <button
          type="button"
          onClick={onBackToPractice}
          className="key-new h-[52px] rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] hover:bg-[#E0E7FF] text-[#4338CA] font-semibold text-base flex items-center justify-center whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
        >
          Practice
        </button>
      </div>
    </div>
  );
};
