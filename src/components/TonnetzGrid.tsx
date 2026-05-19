import { useMemo } from 'react';
import type { CompositionNote } from '../types';
import { buildGrid } from '../lib/tonnetz';
import { getFrequency, getStepName, getIntervalCostForStep } from '../lib/edoMath';

const GRID_WIDTH = 9;
const GRID_HEIGHT = 7;

interface TonnetzGridProps {
  edoN: number;
  scaleSteps: number[];
  costThreshold: number;
  composition: CompositionNote[];
  currentlyPlayingStep: number | null;
  rootHz: number;
  onNoteAdd: (step: number) => void;
  onNoteRemove: (step: number) => void;
  onNotePreview: (hz: number) => void;
}

export function TonnetzGrid({
  edoN,
  scaleSteps,
  costThreshold,
  composition,
  currentlyPlayingStep,
  rootHz,
  onNoteAdd,
  onNoteRemove,
  onNotePreview,
}: TonnetzGridProps) {
  const grid = useMemo(() => buildGrid(edoN, GRID_WIDTH, GRID_HEIGHT), [edoN]);

  const scaleSet = useMemo(() => new Set(scaleSteps), [scaleSteps]);

  function cellClass(step: number): string {
    const cost = getIntervalCostForStep(step, edoN);
    const disabled = cost > costThreshold && step !== 0;
    const inScale = scaleSet.has(step);
    const playing = currentlyPlayingStep === step;

    let base = 'relative flex items-center justify-center text-xs font-mono border rounded transition-all select-none cursor-pointer ';

    if (disabled) {
      return base + 'opacity-25 cursor-not-allowed bg-[#1a1a2e] border-[#1a1a2e] text-[#888899]';
    }
    if (playing) {
      return base + 'bg-[#e94560] border-[#e94560] text-white ring-2 ring-white animate-pulse z-10';
    }
    if (inScale) {
      return base + 'bg-[#0f3460] border-[#e94560] text-[#eaeaea] hover:bg-[#e94560] hover:border-[#e94560]';
    }
    return base + 'bg-[#16213e] border-[#4a4a6a] text-[#888899] hover:bg-[#0f3460] hover:text-[#eaeaea]';
  }

  // count how many times this step appears in composition for badge
  const stepCounts = useMemo(() => {
    const counts: Record<number, number> = {};
    for (const note of composition) {
      counts[note.step] = (counts[note.step] ?? 0) + 1;
    }
    return counts;
  }, [composition]);

  return (
    <div
      className="inline-grid gap-1"
      style={{ gridTemplateColumns: `repeat(${GRID_WIDTH}, minmax(0, 1fr))` }}
    >
      {grid.flatMap(row =>
        row.map(cell => {
          const count = stepCounts[cell.step] ?? 0;
          const cost = getIntervalCostForStep(cell.step, edoN);
          const disabled = cost > costThreshold && cell.step !== 0;
          return (
            <button
              key={`${cell.x}-${cell.y}`}
              className={cellClass(cell.step)}
              style={{ width: 56, height: 56 }}
              disabled={disabled}
              onClick={() => !disabled && onNoteAdd(cell.step)}
              onContextMenu={e => {
                e.preventDefault();
                if (!disabled) onNoteRemove(cell.step);
              }}
              onMouseEnter={() => {
                if (!disabled) onNotePreview(getFrequency(cell.step, 0, edoN, rootHz));
              }}
              title={`Step ${cell.step} | cost ${cost.toFixed(1)}`}
            >
              <span>{getStepName(cell.step, edoN)}</span>
              {count > 0 && (
                <span className="absolute top-0.5 right-0.5 text-[9px] bg-[#e94560] text-white rounded-full w-3.5 h-3.5 flex items-center justify-center leading-none">
                  {count}
                </span>
              )}
            </button>
          );
        })
      )}
    </div>
  );
}
