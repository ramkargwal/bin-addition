export interface QuizAnswerRecord {
  index: number;
  operands: number[];
  correctSum: number;
  correctBinary: string;
  userBinary: string | null;
  userSum: number | null;
  isCorrect: boolean;
  skipped: boolean;
}

export interface QuizSummaryData {
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  operandCount: number;
  elapsedSeconds: number;
  answers: QuizAnswerRecord[];
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function getQuizPercentage(
  correctCount: number,
  totalQuestions: number
): number {
  return totalQuestions > 0
    ? Math.round((correctCount / totalQuestions) * 100)
    : 0;
}

function buildResultFilename(summary: QuizSummaryData): string {
  return `bin-addition-quiz-${summary.correctCount}of${summary.totalQuestions}.png`;
}

export function getScoreLabel(percentage: number): string {
  if (percentage === 100) return 'Perfect Score!';
  if (percentage >= 80) return 'Great Work!';
  if (percentage >= 60) return 'Nice Effort!';
  return 'Keep Practicing!';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders a crisp 1080x1080 shareable PNG scorecard matching the light-mode Bin Addition aesthetic.
 */
async function renderQuizResultBlob(
  summary: QuizSummaryData
): Promise<Blob> {
  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Wait briefly for web fonts if available
  if (document.fonts && document.fonts.ready) {
    let fontTimer: number | undefined;
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => {
          fontTimer = window.setTimeout(resolve, 300);
        }),
      ]);
    } catch {
      // Proceed with fallback fonts
    } finally {
      if (fontTimer !== undefined) {
        window.clearTimeout(fontTimer);
      }
    }
  }

  const pct = getQuizPercentage(summary.correctCount, summary.totalQuestions);
  const accentColor =
    pct >= 80 ? '#10B981' : pct >= 50 ? '#2563EB' : '#F43F5E';

  // Soft pastel backdrop
  ctx.fillStyle = '#F4F7FB';
  ctx.fillRect(0, 0, size, size);

  const g1 = ctx.createRadialGradient(160, 80, 0, 160, 80, 620);
  g1.addColorStop(0, 'rgba(186, 230, 253, 0.72)');
  g1.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, size, size);

  const g2 = ctx.createRadialGradient(940, 120, 0, 940, 120, 560);
  g2.addColorStop(0, 'rgba(224, 231, 255, 0.8)');
  g2.addColorStop(1, 'rgba(224, 231, 255, 0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, size, size);

  const g3 = ctx.createRadialGradient(540, 1020, 0, 540, 1020, 580);
  g3.addColorStop(0, 'rgba(209, 250, 229, 0.65)');
  g3.addColorStop(1, 'rgba(209, 250, 229, 0)');
  ctx.fillStyle = g3;
  ctx.fillRect(0, 0, size, size);

  // Main white elevated card
  const cardX = 88;
  const cardY = 88;
  const cardW = size - cardX * 2;
  const cardH = size - cardY * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Brand 2x2 tile icon + wordmark
  const brandCenterX = size / 2;
  const logoX = brandCenterX - 168;
  const logoY = 166;
  drawRoundedRect(ctx, logoX, logoY, 20, 20, 6);
  ctx.fillStyle = '#2563EB';
  ctx.fill();
  drawRoundedRect(ctx, logoX + 24, logoY, 20, 20, 6);
  ctx.fillStyle = '#CBD5E1';
  ctx.fill();
  drawRoundedRect(ctx, logoX, logoY + 24, 20, 20, 6);
  ctx.fillStyle = '#CBD5E1';
  ctx.fill();
  drawRoundedRect(ctx, logoX + 24, logoY + 24, 20, 20, 6);
  ctx.fillStyle = '#6366F1';
  ctx.fill();

  ctx.font = '700 44px "Outfit", system-ui, sans-serif';
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Bin Addition', logoX + 62, logoY + 24);

  // Subtitle
  ctx.font = '600 28px "Outfit", system-ui, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.textAlign = 'center';
  ctx.fillText('Quiz Result', brandCenterX, 268);

  // Score Progress Ring
  const ringX = brandCenterX;
  const ringY = 472;
  const ringR = 148;

  ctx.beginPath();
  ctx.arc(ringX, ringY, ringR, 0, Math.PI * 2);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 26;
  ctx.stroke();

  if (pct > 0) {
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (Math.PI * 2 * pct) / 100;
    ctx.beginPath();
    ctx.arc(ringX, ringY, ringR, startAngle, endAngle);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 26;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Big Score Text inside Ring
  ctx.font = '800 84px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${pct}%`, ringX, ringY - 12);

  ctx.font = '700 34px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillStyle = '#64748B';
  ctx.fillText(
    `${summary.correctCount} / ${summary.totalQuestions}`,
    ringX,
    ringY + 52
  );

  // Praise Title
  ctx.font = '700 46px "Outfit", system-ui, sans-serif';
  ctx.fillStyle = '#0F172A';
  ctx.fillText(getScoreLabel(pct), brandCenterX, 692);

  // Stats Row
  const stats = [
    { label: 'Correct', value: String(summary.correctCount), color: '#059669' },
    { label: 'Wrong', value: String(summary.wrongCount), color: '#E11D48' },
    { label: 'Numbers', value: String(summary.operandCount), color: '#2563EB' },
    {
      label: 'Time',
      value: formatDuration(summary.elapsedSeconds),
      color: '#4F46E5',
    },
  ];

  const statsBoxX = 148;
  const statsBoxY = 758;
  const statsBoxW = size - statsBoxX * 2;
  const statsBoxH = 144;
  drawRoundedRect(ctx, statsBoxX, statsBoxY, statsBoxW, statsBoxH, 28);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  const colW = statsBoxW / stats.length;
  stats.forEach((stat, idx) => {
    const cx = statsBoxX + colW * idx + colW / 2;
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(statsBoxX + colW * idx, statsBoxY + 28);
      ctx.lineTo(statsBoxX + colW * idx, statsBoxY + statsBoxH - 28);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.font = '800 44px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = stat.color;
    ctx.textAlign = 'center';
    ctx.fillText(stat.value, cx, statsBoxY + 60);

    ctx.font = '600 22px "Outfit", system-ui, sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(stat.label, cx, statsBoxY + 106);
  });

  // Footer date line
  const dateStr = new Date().toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  ctx.font = '500 24px "Outfit", system-ui, sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.textAlign = 'center';
  ctx.fillText(
    `Binary Addition Quiz · ${summary.totalQuestions} Questions · ${dateStr}`,
    brandCenterX,
    942
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to generate PNG'));
      },
      'image/png',
      1
    );
  });
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadQuizResultPng(
  summary: QuizSummaryData
): Promise<void> {
  const blob = await renderQuizResultBlob(summary);
  triggerDownload(blob, buildResultFilename(summary));
}

type ShareOutcome = 'shared' | 'downloaded' | 'cancelled';

export async function shareQuizResult(
  summary: QuizSummaryData
): Promise<ShareOutcome> {
  const blob = await renderQuizResultBlob(summary);
  const filename = buildResultFilename(summary);
  const pct = getQuizPercentage(summary.correctCount, summary.totalQuestions);
  const text = `Bin Addition Quiz: ${summary.correctCount}/${summary.totalQuestions} (${pct}%) · ${summary.operandCount} numbers · ${formatDuration(summary.elapsedSeconds)}`;

  try {
    const file = new File([blob], filename, { type: 'image/png' });
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: 'Bin Addition Quiz Result',
        text,
        files: [file],
      });
      return 'shared';
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'cancelled';
    }
    // Fall through to PNG download fallback
  }

  triggerDownload(blob, filename);
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be blocked in sandboxed frames
    }
  }
  return 'downloaded';
}
