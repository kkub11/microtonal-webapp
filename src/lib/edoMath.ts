import type { TuningRow } from '../types';

export function getFrequency(step: number, octave: number, edoN: number, rootHz: number): number {
  return rootHz * Math.pow(2, step / edoN) * Math.pow(2, octave);
}

export function bestApproximation(p: number, q: number, edoN: number): number {
  return Math.round(edoN * Math.log2(p / q));
}

export function tuningError(p: number, q: number, edoN: number): number {
  const approx = bestApproximation(p, q, edoN);
  return (approx / edoN - Math.log2(p / q)) * 1200;
}

export function getFifthSteps(edoN: number): number {
  return Math.round(edoN * Math.log2(3 / 2));
}

export function getThirdSteps(edoN: number): number {
  return Math.round(edoN * Math.log2(5 / 4));
}

export function tenneyHeight(p: number, q: number): number {
  return Math.log2(p * q);
}

export function generateScaleSteps(edoN: number, generatorSteps: number, numNotes: number): number[] {
  const steps: number[] = [];
  for (let i = 0; i < numNotes; i++) {
    steps.push(((i * generatorSteps) % edoN + edoN) % edoN);
  }
  return [...new Set(steps)].sort((a, b) => a - b);
}

export function computeCommaTraversal(edoN: number): number[] {
  const fifth = getFifthSteps(edoN);
  const maxSteps = Math.min(edoN, 72);
  const sequence: number[] = [0];
  let current = 0;
  for (let i = 1; i <= maxSteps; i++) {
    current = (current + fifth) % edoN;
    sequence.push(current);
    if (current === 0 && i > 0) break;
  }
  return sequence;
}

export function getStepName(step: number, edoN: number): string {
  if (edoN === 12) {
    const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    return names[((step % 12) + 12) % 12];
  }
  return String(((step % edoN) + edoN) % edoN);
}

const JI_RATIOS = [
  { label: '3:2 (5th)', p: 3, q: 2 },
  { label: '5:4 (M3)', p: 5, q: 4 },
  { label: '4:3 (4th)', p: 4, q: 3 },
  { label: '6:5 (m3)', p: 6, q: 5 },
  { label: '7:4 (h7)', p: 7, q: 4 },
  { label: '9:8 (M2)', p: 9, q: 8 },
  { label: '11:8', p: 11, q: 8 },
  { label: '13:8', p: 13, q: 8 },
];

export function getIntervalCostForStep(step: number, edoN: number): number {
  const normalizedStep = ((step % edoN) + edoN) % edoN;
  if (normalizedStep === 0) return 0; // unison

  let minCost = Infinity;
  for (const { p, q } of JI_RATIOS) {
    const approx = bestApproximation(p, q, edoN);
    // also check octave inversion
    const approxInv = edoN - approx;
    if (approx === normalizedStep || approxInv === normalizedStep) {
      const cost = tenneyHeight(p, q);
      if (cost < minCost) minCost = cost;
    }
  }
  // unmatched steps get a high but finite cost (Tenney height of an 11-limit interval)
  return minCost === Infinity ? 15 : minCost;
}

export function getTuningRows(edoN: number): TuningRow[] {
  return JI_RATIOS.map(({ label, p, q }) => ({
    label,
    numerator: p,
    denominator: q,
    bestApprox: bestApproximation(p, q, edoN),
    errorCents: tuningError(p, q, edoN),
  }));
}
