import React, { memo, useMemo } from 'react';
import {
  MAX_RESULT_BITS,
  getPlaceLabel,
  toBitsMSBFirst,
  typedOrderToBinary,
  type Problem,
} from '../lib/binary';

export type FeedbackStatus = 'idle' | 'correct' | 'wrong';

interface BinaryBoardProps {
  problem: Problem;
  typedOrder: string;
  justEnteredKey: number;
  feedbackStatus: FeedbackStatus;
  shakeKey: number;
  winKey: number;
  carries: Record<number, number>;
  showCarryRow: boolean;
  onCycleCarry: (bitPos: number) => void;
  onClearCarries: () => void;
  revealResultDecimal?: boolean;
}

const CONFETTI_PIECES = [
  { x: '-96px', y: '-54px', r: '-210deg', color: '#2563EB', delay: '0ms', size: 'w-2 h-2 rounded-full' },
  { x: '-72px', y: '-78px', r: '140deg', color: '#10B981', delay: '20ms', size: 'w-2.5 h-1.5 rounded-sm' },
  { x: '-42px', y: '-90px', r: '-160deg', color: '#F59E0B', delay: '10ms', size: 'w-2 h-2 rounded-sm' },
  { x: '-14px', y: '-96px', r: '220deg', color: '#6366F1', delay: '30ms', size: 'w-2 h-2 rounded-full' },
  { x: '18px', y: '-92px', r: '-185deg', color: '#F43F5E', delay: '15ms', size: 'w-2.5 h-1.5 rounded-sm' },
  { x: '48px', y: '-84px', r: '175deg', color: '#0EA5E9', delay: '25ms', size: 'w-2 h-2 rounded-sm' },
  { x: '78px', y: '-68px', r: '-140deg', color: '#10B981', delay: '10ms', size: 'w-2 h-2 rounded-full' },
  { x: '102px', y: '-42px', r: '200deg', color: '#F59E0B', delay: '35ms', size: 'w-2.5 h-1.5 rounded-sm' },
  { x: '-110px', y: '-18px', r: '165deg', color: '#6366F1', delay: '40ms', size: 'w-2 h-2 rounded-sm' },
  { x: '112px', y: '-14px', r: '-190deg', color: '#2563EB', delay: '30ms', size: 'w-2 h-2 rounded-full' },
  { x: '-84px', y: '22px', r: '-120deg', color: '#F43F5E', delay: '45ms', size: 'w-2 h-1.5 rounded-sm' },
  { x: '88px', y: '24px', r: '130deg', color: '#0EA5E9', delay: '40ms', size: 'w-2 h-1.5 rounded-sm' },
] as const;

export const BinaryBoard: React.FC<BinaryBoardProps> = memo(({
  problem,
  typedOrder,
  justEnteredKey,
  feedbackStatus,
  shakeKey,
  winKey,
  carries,
  showCarryRow,
  onCycleCarry,
  onClearCarries,
  revealResultDecimal,
}) => {
  const { operands, bitLength, initialResultBits, correctSum, correctBinary } = problem;
  const visualDigits = typedOrderToBinary(typedOrder);
  const filledCount = visualDigits.length;

  const displaySlots = Math.min(
    MAX_RESULT_BITS,
    Math.max(initialResultBits, filledCount + 1)
  );
  const emptyCount = Math.max(0, displaySlots - filledCount);
  const activeBitPos =
    feedbackStatus === 'correct' || emptyCount === 0 ? null : filledCount;

  const compact = displaySlots >= 7;
  const ultraCompact = displaySlots >= 8;
  const fiveRows = operands.length >= 5;

  const boxSizeClass = ultraCompact
    ? 'w-[28px] h-[36px] sm:w-[46px] sm:h-[50px] text-[1.05rem] sm:text-[1.45rem]'
    : compact
      ? fiveRows
        ? 'w-[32px] h-[38px] sm:w-[48px] sm:h-[52px] text-[1.1rem] sm:text-[1.5rem]'
        : 'w-[32px] h-[40px] sm:w-[50px] sm:h-[54px] text-[1.15rem] sm:text-[1.55rem]'
      : displaySlots === 6
        ? fiveRows
          ? 'w-[36px] h-[38px] sm:w-[54px] sm:h-[52px] text-[1.2rem] sm:text-[1.6rem]'
          : 'w-[36px] h-[42px] sm:w-[56px] sm:h-[60px] text-[1.25rem] sm:text-[1.75rem]'
        : fiveRows
          ? 'w-[38px] h-[40px] sm:w-[54px] sm:h-[52px] text-[1.3rem] sm:text-[1.6rem]'
          : 'w-[38px] h-[44px] sm:w-[56px] sm:h-[60px] text-[1.35rem] sm:text-[1.75rem]';

  const cellWidthClass = 'w-full';

  const gapPx =
    displaySlots >= 6
      ? 'gap-x-1 sm:gap-x-2'
      : 'gap-x-1.5 sm:gap-x-2.5';
  const rowGapClass = fiveRows ? 'gap-y-1.5' : 'gap-y-2 sm:gap-y-2.5';

  // Fixed track sizing classes so Carry row and Main Grid share identical pixel-locked columns
  // and keep the right-side decimal column visible even on narrow 360px phones.
  const gridTrackVarsClass = ultraCompact
    ? '[--op-w:14px] sm:[--op-w:28px] [--bit-w:28px] sm:[--bit-w:46px] [--dec-w:28px] sm:[--dec-w:40px]'
    : compact
      ? fiveRows
        ? '[--op-w:16px] sm:[--op-w:28px] [--bit-w:32px] sm:[--bit-w:48px] [--dec-w:28px] sm:[--dec-w:40px]'
        : '[--op-w:16px] sm:[--op-w:28px] [--bit-w:32px] sm:[--bit-w:50px] [--dec-w:28px] sm:[--dec-w:40px]'
      : displaySlots === 6
        ? fiveRows
          ? '[--op-w:16px] sm:[--op-w:28px] [--bit-w:36px] sm:[--bit-w:54px] [--dec-w:28px] sm:[--dec-w:40px]'
          : '[--op-w:16px] sm:[--op-w:28px] [--bit-w:36px] sm:[--bit-w:56px] [--dec-w:28px] sm:[--dec-w:40px]'
        : fiveRows
          ? '[--op-w:16px] sm:[--op-w:28px] [--bit-w:38px] sm:[--bit-w:54px] [--dec-w:28px] sm:[--dec-w:40px]'
          : '[--op-w:16px] sm:[--op-w:28px] [--bit-w:38px] sm:[--bit-w:56px] [--dec-w:28px] sm:[--dec-w:40px]';

  const positions = useMemo(() => {
    const arr: number[] = [];
    for (let pos = displaySlots - 1; pos >= 0; pos--) {
      arr.push(pos);
    }
    return arr;
  }, [displaySlots]);

  const operandRows = useMemo(
    () =>
      operands.map((value) => ({
        value,
        bits: toBitsMSBFirst(value, bitLength),
      })),
    [operands, bitLength]
  );

  const activeColGridIndex =
    activeBitPos !== null ? positions.indexOf(activeBitPos) + 2 : null;

  const hasAnyCarry = Object.values(carries).some((v) => v > 0);
  const isSolved = feedbackStatus === 'correct';
  const isWrong = feedbackStatus === 'wrong';
  const showResultDecimal = revealResultDecimal ?? isSolved;

  // Right-to-left mismatch map for showing exact wrong column indicators after a miss.
  const wrongBitPositions = useMemo(() => {
    const set = new Set<number>();
    if (isWrong && typedOrder.length > 0) {
      for (let pos = 0; pos < typedOrder.length; pos++) {
        const enteredBit = typedOrder[pos];
        const expectedBit =
          pos < correctBinary.length
            ? correctBinary[correctBinary.length - 1 - pos]
            : '0';
        if (enteredBit !== expectedBit) {
          set.add(pos);
        }
      }
    }
    return set;
  }, [isWrong, typedOrder, correctBinary]);

  // Shared column template using exact fixed tracks so Carry circles align dead-center over digit columns.
  const gridStyle = useMemo<React.CSSProperties>(
    () => ({
      gridTemplateColumns: `var(--op-w) repeat(${displaySlots}, var(--bit-w)) var(--dec-w)`,
    }),
    [displaySlots]
  );

  return (
    <div className="relative w-full rounded-3xl bg-white/95 backdrop-blur-xs border border-[#E2E8F0]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_22px_48px_-16px_rgba(15,23,42,0.11),0_4px_12px_-4px_rgba(15,23,42,0.04)] px-3 py-6 sm:px-9 sm:py-8 overflow-x-auto no-scrollbar">
      {/* Lightweight celebratory confetti burst when solved */}
      {isSolved && winKey > 0 && (
        <div
          key={`confetti-${winKey}`}
          className="pointer-events-none absolute left-1/2 top-1/2 z-20"
          aria-hidden="true"
        >
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              className={`confetti-piece absolute -translate-x-1/2 -translate-y-1/2 ${piece.size}`}
              style={
                {
                  backgroundColor: piece.color,
                  '--cx': piece.x,
                  '--cy': piece.y,
                  '--cr': piece.r,
                  '--cdelay': piece.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      <div className={`w-fit mx-auto flex flex-col items-center ${gridTrackVarsClass}`}>
        {/* Smoothly Collapsible Carry Scratchpad Row */}
        <div
          className="carry-collapse w-full"
          data-open={showCarryRow}
          aria-hidden={!showCarryRow}
        >
          <div className="carry-collapse-inner">
            <div
              style={gridStyle}
              className={`grid items-center justify-items-center ${gapPx} pb-3`}
            >
              <div className="w-full flex items-center justify-center shrink-0">
                {hasAnyCarry ? (
                  <button
                    type="button"
                    onClick={onClearCarries}
                    tabIndex={showCarryRow ? 0 : -1}
                    aria-label="Clear carries"
                    title="Clear carries"
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-mono font-bold text-[#94A3B8] hover:text-[#E11D48] hover:bg-[#FFF1F2] transition-colors cursor-pointer"
                  >
                    ×
                  </button>
                ) : (
                  <span
                    className="text-[11px] font-mono font-semibold text-[#94A3B8] select-none"
                    title="Tap cells to note carries"
                  >
                    c
                  </span>
                )}
              </div>

              {positions.map((pos) => {
                const carryVal = carries[pos] || 0;
                if (pos === 0) {
                  return (
                    <div
                      key={`carry-${pos}`}
                      className={`${cellWidthClass} h-7 shrink-0`}
                      aria-hidden="true"
                    />
                  );
                }

                return (
                  <div
                    key={`carry-${pos}`}
                    className={`${cellWidthClass} h-7 flex items-center justify-center`}
                  >
                    <button
                      type="button"
                      onClick={() => onCycleCarry(pos)}
                      tabIndex={showCarryRow ? 0 : -1}
                      aria-label={`Carry for ${getPlaceLabel(pos)}s column: ${carryVal}. Tap to change.`}
                      className={`w-6 h-6 rounded-full cursor-pointer transition-all flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] ${
                        carryVal > 0
                          ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white text-xs font-mono font-bold shadow-[0_2px_6px_rgba(245,158,11,0.35)]'
                          : 'bg-[#F8FAFC] border border-dashed border-[#CBD5E1] hover:border-[#F59E0B] hover:bg-[#FFFBEB]'
                      }`}
                    >
                      {carryVal > 0 ? carryVal : null}
                    </button>
                  </div>
                );
              })}

              <div className="w-full shrink-0" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Main Aligned Grid with Continuous Active-Column Lane */}
        <div
          style={gridStyle}
          className={`relative grid items-center justify-items-center ${gapPx} ${rowGapClass}`}
        >
          {/* Single continuous soft sky-blue ribbon behind the active column */}
          {activeColGridIndex !== null && (
            <div
              aria-hidden="true"
              style={{
                gridColumn: activeColGridIndex,
                gridRow: `1 / span ${operands.length + 3}`,
              }}
              className="pointer-events-none w-[calc(100%+8px)] h-[calc(100%+10px)] -my-1.5 rounded-2xl bg-[#E0F2FE]/60 border border-[#BAE6FD]/80 transition-all duration-150"
            />
          )}

          {/* Operand Rows */}
          {operandRows.map(({ value, bits: msbBits }, rowIdx) => {
            const padCount = displaySlots - bitLength;
            const symbol = rowIdx === 0 ? '' : '+';
            const enterDelay = `${rowIdx * 36}ms`;

            return (
              <React.Fragment key={`op-${problem.id}-${rowIdx}`}>
                <div
                  style={{ gridColumn: 1, gridRow: rowIdx + 1, animationDelay: enterDelay }}
                  className="row-enter w-full flex items-center justify-center font-mono text-base sm:text-xl font-semibold text-[#6366F1] shrink-0 select-none"
                  aria-hidden="true"
                >
                  {symbol}
                </div>

                {positions.map((pos, colIdx) => {
                  const isPadding = colIdx < padCount;
                  const bit = isPadding ? null : msbBits[colIdx - padCount];
                  const isActive = activeBitPos === pos;

                  return (
                    <div
                      key={`op-${rowIdx}-${pos}`}
                      style={{
                        gridColumn: colIdx + 2,
                        gridRow: rowIdx + 1,
                        animationDelay: enterDelay,
                      }}
                      className={`row-enter relative z-10 ${boxSizeClass} shrink-0 rounded-xl font-mono font-bold tabular-nums flex items-center justify-center select-none transition-colors duration-150 ${
                        isPadding
                          ? 'border border-transparent text-transparent'
                          : isActive
                            ? bit === 1
                              ? 'bg-white border border-[#93C5FD] text-[#1D4ED8] shadow-[0_2px_6px_rgba(37,99,235,0.08)]'
                              : 'bg-white/85 border border-[#CBD5E1] text-[#334155]'
                            : bit === 1
                              ? 'bg-gradient-to-b from-[#F5FAFF] to-[#E6F0FE] border border-[#BFDBFE] text-[#1D4ED8] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]'
                              : 'bg-gradient-to-b from-white to-[#F4F7FB] border border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {isPadding ? '0' : bit}
                    </div>
                  );
                })}

                <div
                  style={{
                    gridColumn: displaySlots + 2,
                    gridRow: rowIdx + 1,
                    animationDelay: enterDelay,
                  }}
                  className="row-enter w-full pl-1 text-right font-mono text-xs font-semibold tabular-nums text-[#475569] whitespace-nowrap shrink-0 select-none"
                >
                  {value}
                </div>
              </React.Fragment>
            );
          })}

          {/* Dashed Divider spanning all columns */}
          <div
            style={{
              gridColumn: `1 / span ${displaySlots + 2}`,
              gridRow: operands.length + 1,
            }}
            className="relative z-10 w-full my-1 border-t-2 border-dashed border-[#DCE4EE]"
            aria-hidden="true"
          />

          {/* Result Row */}
          <div
            style={{ gridColumn: 1, gridRow: operands.length + 2 }}
            className="relative z-10 w-full flex items-center justify-center font-mono text-base sm:text-xl font-semibold text-[#6366F1] shrink-0 select-none"
            aria-hidden="true"
          >
            =
          </div>

          {positions.map((pos, colIdx) => {
            const isFilled = colIdx >= emptyCount;
            const isActiveSlot = !isSolved && colIdx === emptyCount - 1;
            const filledIdx = colIdx - emptyCount;
            const isNewest = isFilled && filledIdx === 0;
            const digit = isFilled ? visualDigits[filledIdx] : null;
            const isBitWrong = isFilled && wrongBitPositions.has(pos);

            if (isFilled) {
              return (
                <div
                  key={
                    isSolved
                      ? `win-${pos}-${winKey}`
                      : isWrong
                        ? `wrong-${pos}-${shakeKey}`
                        : isNewest
                          ? `res-${pos}-${justEnteredKey}`
                          : `res-${pos}`
                  }
                  style={{
                    gridColumn: colIdx + 2,
                    gridRow: operands.length + 2,
                    animationDelay: isSolved ? `${pos * 42}ms` : '0ms',
                  }}
                  className={`relative z-10 ${boxSizeClass} shrink-0 rounded-xl font-mono font-extrabold tabular-nums flex items-center justify-center select-none ${
                    isSolved
                      ? 'tile-win-pop bg-[#D1FAE5] border-2 border-[#10B981] text-[#065F46]'
                      : isWrong
                        ? isBitWrong
                          ? 'result-shake bg-[#FFE4E6] border-2 border-[#F43F5E] text-[#9F1239]'
                          : 'bg-[#EEF2FF] border-2 border-[#818CF8] text-[#312E81]'
                        : `${isNewest ? 'bit-just-entered ' : ''}${
                            digit === '1'
                              ? 'bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] border-2 border-[#1D4ED8] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_12px_rgba(37,99,235,0.26)]'
                              : 'bg-gradient-to-b from-[#F5F7FF] to-[#E8EDFF] border-2 border-[#6366F1] text-[#312E81] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]'
                          }`
                  }`}
                >
                  {digit}
                </div>
              );
            }

            if (isActiveSlot) {
              return (
                <div
                  key={`active-${pos}`}
                  style={{
                    gridColumn: colIdx + 2,
                    gridRow: operands.length + 2,
                  }}
                  aria-label={`Next bit at ${getPlaceLabel(pos)}s place`}
                  className={`relative z-10 ${boxSizeClass} shrink-0 rounded-xl flex items-center justify-center bg-white border-2 border-[#2563EB] shadow-[0_0_0_3px_rgba(59,130,246,0.16)]`}
                >
                  <span className="cursor-blink inline-block w-[3px] h-5 sm:h-6 rounded-full bg-[#2563EB]" />
                </div>
              );
            }

            return (
              <div
                key={`empty-${pos}`}
                style={{
                  gridColumn: colIdx + 2,
                  gridRow: operands.length + 2,
                }}
                aria-hidden="true"
                className={`relative z-10 ${boxSizeClass} shrink-0 rounded-xl font-mono font-semibold flex items-center justify-center select-none transition-colors ${
                  isSolved
                    ? 'border border-transparent text-transparent'
                    : 'bg-[#F8FAFC]/80 border border-dashed border-[#DCE3EC] text-[#DCE3EC]'
                }`}
              >
                {isSolved ? '' : '·'}
              </div>
            );
          })}

          <div
            style={{ gridColumn: displaySlots + 2, gridRow: operands.length + 2 }}
            className={`w-full pl-1 text-right font-mono text-xs font-bold tabular-nums whitespace-nowrap shrink-0 transition-opacity duration-200 select-none ${
              showResultDecimal
                ? isSolved
                  ? 'opacity-100 text-[#059669]'
                  : 'opacity-100 text-[#E11D48]'
                : 'opacity-0'
            }`}
            aria-hidden={!showResultDecimal}
          >
            {correctSum}
          </div>

          {/* Place-Value Ruler + Subtle Wrong-Column Dots */}
          <div
            style={{ gridColumn: 1, gridRow: operands.length + 3 }}
            className="w-full shrink-0"
            aria-hidden="true"
          />
          {positions.map((pos, colIdx) => {
            const isActive = activeBitPos === pos;
            const isBitWrong = wrongBitPositions.has(pos);

            return (
              <div
                key={`pv-${pos}`}
                style={{
                  gridColumn: colIdx + 2,
                  gridRow: operands.length + 3,
                }}
                className={`relative z-10 ${cellWidthClass} pt-0.5 flex flex-col items-center gap-1`}
              >
                <span
                  className={`font-mono text-[11px] tabular-nums transition-colors ${
                    isBitWrong
                      ? 'text-[#E11D48] font-bold'
                      : isActive
                        ? 'text-[#2563EB] font-bold'
                        : 'text-[#94A3B8] font-medium'
                  }`}
                >
                  {getPlaceLabel(pos)}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full transition-opacity duration-150 ${
                    isBitWrong ? 'bg-[#F43F5E] opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
            );
          })}
          <div
            style={{ gridColumn: displaySlots + 2, gridRow: operands.length + 3 }}
            className="w-full shrink-0"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
});

BinaryBoard.displayName = 'BinaryBoard';
