export interface Problem {
  id: number;
  operands: number[];
  bitLength: number;
  correctSum: number;
  correctBinary: string;
  initialResultBits: number;
}

export interface ColumnStep {
  bitPos: number;
  placeLabel: string;
  operandBits: number[];
  carryIn: number;
  columnTotal: number;
  resultBit: number;
  carryOut: number;
}

export const MAX_RESULT_BITS = 12;

export function getPlaceLabel(bitPos: number): string {
  return String(1 << bitPos);
}

/**
 * Returns bits in standard MSB-first left-to-right display order.
 * Index 0 is the highest bit; index length-1 is the 1s place (LSB).
 */
export function toBitsMSBFirst(value: number, length: number): number[] {
  const bits: number[] = [];
  for (let i = length - 1; i >= 0; i--) {
    bits.push((value >> i) & 1);
  }
  return bits;
}

/**
 * Generates a fresh multi-number binary addition problem (3-bit or 4-bit).
 * Avoids repeating the exact same operands twice in a row.
 */
export function generateProblem(
  operandCount: number,
  id: number,
  previousOperands?: number[]
): Problem {
  const prevKey = previousOperands?.join(',') ?? '';
  let operands: number[] = [];
  let bitLength = 3;

  for (let attempt = 0; attempt < 6; attempt++) {
    bitLength = Math.random() < 0.5 ? 3 : 4;
    const maxVal = (1 << bitLength) - 1;
    const candidate: number[] = [];

    for (let i = 0; i < operandCount; i++) {
      candidate.push(Math.floor(Math.random() * maxVal) + 1);
    }

    operands = candidate;
    if (candidate.join(',') !== prevKey) break;
  }

  const correctSum = operands.reduce((acc, n) => acc + n, 0);
  const correctBinary = correctSum.toString(2);
  const initialResultBits = Math.max(bitLength + 1, correctBinary.length);

  return {
    id,
    operands,
    bitLength,
    correctSum,
    correctBinary,
    initialResultBits,
  };
}

/** Converts right-to-left typedOrder into standard MSB-first binary string. */
export function typedOrderToBinary(typedOrder: string): string {
  return typedOrder.split('').reverse().join('');
}

/** Parses right-to-left typedOrder into a decimal integer, or null if empty. */
export function parseTypedOrder(typedOrder: string): number | null {
  if (!typedOrder.length) return null;
  return parseInt(typedOrderToBinary(typedOrder), 2);
}

/** Computes right-to-left column-by-column addition steps with carries. */
export function computeAdditionSteps(
  operands: number[],
  bitLength: number
): ColumnStep[] {
  const total = operands.reduce((acc, n) => acc + n, 0);
  const numCols = Math.max(bitLength, total.toString(2).length);
  const steps: ColumnStep[] = [];
  let carry = 0;

  for (let pos = 0; pos < numCols; pos++) {
    const operandBits = operands.map((val) => (val >> pos) & 1);
    const columnTotal = operandBits.reduce((a, b) => a + b, 0) + carry;
    const resultBit = columnTotal & 1;
    const carryOut = columnTotal >> 1;

    steps.push({
      bitPos: pos,
      placeLabel: getPlaceLabel(pos),
      operandBits,
      carryIn: carry,
      columnTotal,
      resultBit,
      carryOut,
    });

    carry = carryOut;
  }

  return steps;
}
