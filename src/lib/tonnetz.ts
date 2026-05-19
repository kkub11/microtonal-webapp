import type { GridCell } from '../types';
import { getFifthSteps, getThirdSteps } from './edoMath';

export function getCellStep(x: number, y: number, edoN: number): number {
  const fifth = getFifthSteps(edoN);
  const third = getThirdSteps(edoN);
  return ((x * fifth + y * third) % edoN + edoN) % edoN;
}

export function buildGrid(edoN: number, width: number, height: number): GridCell[][] {
  const grid: GridCell[][] = [];
  for (let y = 0; y < height; y++) {
    const row: GridCell[] = [];
    for (let x = 0; x < width; x++) {
      row.push({ x, y, step: getCellStep(x, y, edoN) });
    }
    grid.push(row);
  }
  return grid;
}

export function stepToGridPositions(
  step: number,
  edoN: number,
  grid: GridCell[][]
): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = [];
  for (const row of grid) {
    for (const cell of row) {
      if (cell.step === ((step % edoN) + edoN) % edoN) {
        positions.push({ x: cell.x, y: cell.y });
      }
    }
  }
  return positions;
}
