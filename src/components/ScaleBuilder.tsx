import { useState, useEffect } from 'react';
import { getFifthSteps, generateScaleSteps, getStepName } from '../lib/edoMath';

interface ScaleBuilderProps {
  edoN: number;
  scaleSteps: number[];
  onScaleChange: (steps: number[]) => void;
}

export function ScaleBuilder({ edoN, scaleSteps, onScaleChange }: ScaleBuilderProps) {
  const [generator, setGenerator] = useState(getFifthSteps(edoN));
  const [numNotes, setNumNotes] = useState(Math.min(7, edoN));

  useEffect(() => {
    setGenerator(getFifthSteps(edoN));
    setNumNotes(Math.min(7, edoN));
  }, [edoN]);

  function handleGenerate() {
    const steps = generateScaleSteps(edoN, generator, numNotes);
    onScaleChange(steps);
  }

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-xs text-[#888899] uppercase tracking-wide">Scale</span>
      <label className="flex items-center gap-1 text-xs text-[#eaeaea]">
        Gen
        <input
          type="number"
          min={1}
          max={edoN - 1}
          value={generator}
          onChange={e => setGenerator(Math.max(1, Math.min(edoN - 1, parseInt(e.target.value, 10) || 1)))}
          className="w-14 bg-[#16213e] text-[#eaeaea] px-1 py-0.5 rounded border border-[#4a4a6a] text-xs focus:outline-none focus:border-[#e94560]"
        />
      </label>
      <label className="flex items-center gap-1 text-xs text-[#eaeaea]">
        Notes
        <input
          type="number"
          min={2}
          max={edoN}
          value={numNotes}
          onChange={e => setNumNotes(Math.max(2, Math.min(edoN, parseInt(e.target.value, 10) || 2)))}
          className="w-14 bg-[#16213e] text-[#eaeaea] px-1 py-0.5 rounded border border-[#4a4a6a] text-xs focus:outline-none focus:border-[#e94560]"
        />
      </label>
      <button
        onClick={handleGenerate}
        className="px-2 py-1 bg-[#0f3460] hover:bg-[#e94560] text-[#eaeaea] text-xs rounded border border-[#4a4a6a] transition-colors"
      >
        Generate
      </button>
      <div className="flex gap-1 flex-wrap">
        {scaleSteps.map(step => (
          <span
            key={step}
            className="px-1.5 py-0.5 bg-[#0f3460] text-[#eaeaea] text-xs rounded font-mono"
          >
            {getStepName(step, edoN)}
          </span>
        ))}
      </div>
    </div>
  );
}
