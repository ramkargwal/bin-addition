import React, { memo } from 'react';
import { ArrowRight, Check, Delete, RotateCw, SkipForward } from 'lucide-react';
import type { FeedbackStatus } from './BinaryBoard';

interface KeypadProps {
  feedbackStatus: FeedbackStatus;
  canBackspace: boolean;
  canTypeMore: boolean;
  lockDigits?: boolean;
  advanceLabel?: string;
  secondaryMode?: 'new' | 'skip';
  onDigit: (digit: '0' | '1') => void;
  onBackspace: () => void;
  onCheck: () => void;
  onAdvance?: () => void;
  onNew: () => void;
}

export const Keypad: React.FC<KeypadProps> = memo(({
  feedbackStatus,
  canBackspace,
  canTypeMore,
  lockDigits = false,
  advanceLabel = 'Next',
  secondaryMode = 'new',
  onDigit,
  onBackspace,
  onCheck,
  onAdvance,
  onNew,
}) => {
  const showAdvance = feedbackStatus === 'correct' || lockDigits;
  const disableEntry = !canTypeMore || showAdvance;

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Tactile 0 / 1 / Backspace Keys */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onDigit('0')}
          disabled={disableEntry}
          aria-label="Enter 0"
          className="key-zero h-[60px] sm:h-[66px] rounded-2xl bg-gradient-to-b from-white to-[#F8FAFC] border border-[#CBD5E1] hover:from-[#FFFFFF] hover:to-[#F1F5F9] disabled:opacity-40 disabled:pointer-events-none text-[#1E293B] font-mono text-[1.75rem] sm:text-[1.9rem] font-extrabold flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          0
        </button>

        <button
          type="button"
          onClick={() => onDigit('1')}
          disabled={disableEntry}
          aria-label="Enter 1"
          className="key-one h-[60px] sm:h-[66px] rounded-2xl bg-gradient-to-b from-[#F5FAFF] to-[#E5F0FF] border border-[#93C5FD] hover:from-[#EFF6FF] hover:to-[#DBEAFE] disabled:opacity-40 disabled:pointer-events-none text-[#1D4ED8] font-mono text-[1.75rem] sm:text-[1.9rem] font-extrabold flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          1
        </button>

        <button
          type="button"
          onClick={onBackspace}
          disabled={!canBackspace || showAdvance}
          aria-label="Backspace"
          className="key-back h-[60px] sm:h-[66px] rounded-2xl bg-gradient-to-b from-[#FFF5F6] to-[#FFE9EC] border border-[#FDA4AF] hover:from-[#FFF1F2] hover:to-[#FFE0E5] disabled:opacity-40 disabled:pointer-events-none text-[#E11D48] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
        >
          <Delete className="w-6 h-6" strokeWidth={2.2} />
        </button>
      </div>

      {/* Primary Action (Emerald Check / Royal Blue Next) + Secondary New/Skip */}
      <div className="grid grid-cols-[1.5fr_1fr] gap-2.5 sm:gap-3">
        {showAdvance ? (
          <button
            key={`adv-${advanceLabel}`}
            type="button"
            onClick={onAdvance ?? onNew}
            className="btn-swap key-next h-[52px] sm:h-[56px] rounded-2xl bg-gradient-to-b from-[#3B82F6] to-[#2563EB] hover:from-[#2563EB] hover:to-[#1D4ED8] text-white font-semibold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            <span>{advanceLabel}</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2.6} />
          </button>
        ) : (
          <button
            key="chk"
            type="button"
            onClick={onCheck}
            className="btn-swap key-check h-[52px] sm:h-[56px] rounded-2xl bg-gradient-to-b from-[#10B981] to-[#059669] hover:from-[#059669] hover:to-[#047857] text-white font-semibold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10B981]"
          >
            <Check className="w-4 h-4 shrink-0" strokeWidth={2.8} />
            <span>Check</span>
          </button>
        )}

        <button
          type="button"
          onClick={onNew}
          disabled={secondaryMode === 'skip' && showAdvance}
          className="key-new h-[52px] sm:h-[56px] rounded-2xl bg-gradient-to-b from-[#F5F7FF] to-[#E8ECFF] border border-[#C7D2FE] hover:from-[#EEF2FF] hover:to-[#E0E7FF] disabled:opacity-40 disabled:pointer-events-none text-[#4338CA] font-semibold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
        >
          {secondaryMode === 'skip' ? (
            <>
              <SkipForward className="w-4 h-4 shrink-0" strokeWidth={2.2} />
              <span>Skip</span>
            </>
          ) : (
            <>
              <RotateCw className="w-4 h-4 shrink-0" strokeWidth={2.2} />
              <span>New</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
});

Keypad.displayName = 'Keypad';
