import React, { memo } from 'react';
import { ArrowRight, Check, Delete, RotateCw } from 'lucide-react';
import type { FeedbackStatus } from './BinaryBoard';

interface KeypadProps {
  feedbackStatus: FeedbackStatus;
  canBackspace: boolean;
  canTypeMore: boolean;
  onDigit: (digit: '0' | '1') => void;
  onBackspace: () => void;
  onCheck: () => void;
  onNew: () => void;
}

export const Keypad: React.FC<KeypadProps> = memo(({
  feedbackStatus,
  canBackspace,
  canTypeMore,
  onDigit,
  onBackspace,
  onCheck,
  onNew,
}) => {
  const isSolved = feedbackStatus === 'correct';

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Tactile 0 / 1 / Backspace Keys */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onDigit('0')}
          disabled={!canTypeMore || isSolved}
          aria-label="Enter 0"
          className="key-zero h-[60px] sm:h-[66px] rounded-2xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:pointer-events-none text-[#1E293B] font-mono text-[1.75rem] sm:text-[1.9rem] font-extrabold flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          0
        </button>

        <button
          type="button"
          onClick={() => onDigit('1')}
          disabled={!canTypeMore || isSolved}
          aria-label="Enter 1"
          className="key-one h-[60px] sm:h-[66px] rounded-2xl bg-[#EFF6FF] border border-[#93C5FD] hover:bg-[#DBEAFE] disabled:opacity-40 disabled:pointer-events-none text-[#1D4ED8] font-mono text-[1.75rem] sm:text-[1.9rem] font-extrabold flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          1
        </button>

        <button
          type="button"
          onClick={onBackspace}
          disabled={!canBackspace || isSolved}
          aria-label="Backspace"
          className="key-back h-[60px] sm:h-[66px] rounded-2xl bg-[#FFF1F2] border border-[#FDA4AF] hover:bg-[#FFE4E6] disabled:opacity-40 disabled:pointer-events-none text-[#E11D48] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
        >
          <Delete className="w-6 h-6" strokeWidth={2.2} />
        </button>
      </div>

      {/* Primary Action (Emerald Check / Royal Blue Next) + Indigo New */}
      <div className="grid grid-cols-[1.5fr_1fr] gap-2.5 sm:gap-3">
        {isSolved ? (
          <button
            type="button"
            onClick={onNew}
            className="key-next h-[52px] sm:h-[56px] rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <span>Next</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.6} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onCheck}
            className="key-check h-[52px] sm:h-[56px] rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white font-semibold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
          >
            <Check className="w-4 h-4 shrink-0" strokeWidth={2.8} />
            <span>Check</span>
          </button>
        )}

        <button
          type="button"
          onClick={onNew}
          className="key-new h-[52px] sm:h-[56px] rounded-2xl bg-[#EEF2FF] border border-[#C7D2FE] hover:bg-[#E0E7FF] text-[#4338CA] font-semibold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
        >
          <RotateCw className="w-4 h-4 shrink-0" strokeWidth={2.2} />
          <span>New</span>
        </button>
      </div>
    </div>
  );
});

Keypad.displayName = 'Keypad';
