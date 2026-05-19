import type { CompositionNote } from '../types';
import { computeCommaTraversal } from '../lib/edoMath';

interface PlaybackControlsProps {
  isPlaying: boolean;
  bpm: number;
  composition: CompositionNote[];
  edoN: number;
  onPlay: () => void;
  onStop: () => void;
  onBpmChange: (bpm: number) => void;
  onCommaTraversal: (notes: CompositionNote[]) => void;
  onClear: () => void;
}

export function PlaybackControls({
  isPlaying,
  bpm,
  composition,
  edoN,
  onPlay,
  onStop,
  onBpmChange,
  onCommaTraversal,
  onClear,
}: PlaybackControlsProps) {
  function handleCommaTraversal() {
    const steps = computeCommaTraversal(edoN);
    const notes: CompositionNote[] = steps.map(step => ({ step, octave: 0, duration: 1 }));
    onCommaTraversal(notes);
  }

  const btnBase = 'px-3 py-1.5 text-sm rounded border transition-colors font-medium ';

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <button
        className={btnBase + (isPlaying || composition.length === 0
          ? 'bg-[#4a4a6a] border-[#4a4a6a] text-[#888899] cursor-not-allowed'
          : 'bg-[#0f3460] border-[#e94560] text-[#eaeaea] hover:bg-[#e94560]')}
        onClick={onPlay}
        disabled={isPlaying || composition.length === 0}
      >
        ▶ Play
      </button>
      <button
        className={btnBase + (!isPlaying
          ? 'bg-[#4a4a6a] border-[#4a4a6a] text-[#888899] cursor-not-allowed'
          : 'bg-[#e94560] border-[#e94560] text-white hover:bg-[#c73652]')}
        onClick={onStop}
        disabled={!isPlaying}
      >
        ■ Stop
      </button>

      <label className="flex items-center gap-2 text-sm text-[#eaeaea]">
        BPM
        <input
          type="number"
          min={20}
          max={400}
          value={bpm}
          onChange={e => onBpmChange(Math.max(20, Math.min(400, parseInt(e.target.value, 10) || 120)))}
          className="w-16 bg-[#16213e] text-[#eaeaea] text-sm px-2 py-1 rounded border border-[#4a4a6a] focus:outline-none focus:border-[#e94560]"
        />
      </label>

      <button
        className={btnBase + 'bg-[#16213e] border-[#4a4a6a] text-[#eaeaea] hover:border-[#e94560]'}
        onClick={handleCommaTraversal}
      >
        Comma Traversal
      </button>

      <button
        className={btnBase + 'bg-[#16213e] border-[#4a4a6a] text-[#888899] hover:text-[#e94560] hover:border-[#e94560]'}
        onClick={onClear}
        disabled={composition.length === 0}
      >
        Clear
      </button>

      <span className="text-xs text-[#888899] ml-auto">
        {composition.length} note{composition.length !== 1 ? 's' : ''}
        {' · '}
        {composition.reduce((s, n) => s + n.duration, 0).toFixed(0)} beats
      </span>
    </div>
  );
}
