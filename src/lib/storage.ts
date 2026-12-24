export interface StoredGameState {
  operandCount: number;
  soundEnabled: boolean;
  streak: number;
  bestStreak: number;
  solved: number;
}

const STORAGE_KEY = 'bin-addition-v2';

const DEFAULT_STATE: StoredGameState = {
  operandCount: 3,
  soundEnabled: true,
  streak: 0,
  bestStreak: 0,
  solved: 0,
};

function toNonNegativeInt(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

export function loadGameState(): StoredGameState {
  if (typeof window === 'undefined') return { ...DEFAULT_STATE };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<StoredGameState>;

    const operandCount =
      typeof parsed.operandCount === 'number' &&
      Number.isInteger(parsed.operandCount) &&
      parsed.operandCount >= 2 &&
      parsed.operandCount <= 5
        ? parsed.operandCount
        : DEFAULT_STATE.operandCount;

    return {
      operandCount,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_STATE.soundEnabled,
      streak: toNonNegativeInt(parsed.streak),
      bestStreak: toNonNegativeInt(parsed.bestStreak),
      solved: toNonNegativeInt(parsed.solved),
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveGameState(state: StoredGameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode errors
  }
}
