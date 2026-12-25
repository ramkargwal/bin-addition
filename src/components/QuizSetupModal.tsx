import React, { useState } from 'react';
import { Play, X } from 'lucide-react';

const QUESTION_COUNTS = [5, 10, 15, 20] as const;
const OPERAND_COUNTS = [2, 3, 4, 5] as const;

interface QuizSetupModalProps {
  defaultOperandCount: number;
  onStart: (questionCount: number, operandCount: number) => void;
  onClose: () => void;
}

export const QuizSetupModal: React.FC<QuizSetupModalProps> = ({
  defaultOperandCount,
  onStart,
  onClose,
}) => {
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [operandCount, setOperandCount] = useState<number>(defaultOperandCount);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/40 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Start a quiz"
    >
      <div
        className="w-full max-w-[380px] rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_24px_60px_rgba(15,23,42,0.18)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-[#0F172A] tracking-[-0.015em]">
            Start Quiz
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz setup"
            className="w-8 h-8 -mr-1.5 rounded-xl flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Question Count */}
        <div className="mb-5">
          <div className="text-xs font-semibold text-[#64748B] mb-2">
            Questions
          </div>
          <div
            className="grid grid-cols-4 gap-2"
            role="group"
            aria-label="Number of questions"
          >
            {QUESTION_COUNTS.map((count) => {
              const active = questionCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setQuestionCount(count)}
                  aria-pressed={active}
                  className={`h-11 rounded-xl font-mono text-sm font-bold border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                    active
                      ? 'bg-[#2563EB] border-[#1D4ED8] text-white shadow-[0_3px_10px_rgba(37,99,235,0.28)]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9] hover:border-[#CBD5E1]'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        {/* Numbers per Question */}
        <div className="mb-6">
          <div className="text-xs font-semibold text-[#64748B] mb-2">
            Numbers to add
          </div>
          <div
            className="grid grid-cols-4 gap-2"
            role="group"
            aria-label="Numbers to add per question"
          >
            {OPERAND_COUNTS.map((count) => {
              const active = operandCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setOperandCount(count)}
                  aria-pressed={active}
                  className={`h-11 rounded-xl font-mono text-sm font-bold border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] ${
                    active
                      ? 'bg-[#4F46E5] border-[#4338CA] text-white shadow-[0_3px_10px_rgba(79,70,229,0.28)]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9] hover:border-[#CBD5E1]'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onStart(questionCount, operandCount)}
          className="key-next w-full h-12 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-base flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <Play className="w-4 h-4 fill-current shrink-0" />
          <span>Start Quiz</span>
        </button>
      </div>
    </div>
  );
};
