interface CostSliderProps {
  costThreshold: number;
  onChange: (threshold: number) => void;
}

const LEGEND = [
  { height: 1.0, label: 'Octaves only' },
  { height: 2.58, label: '+ Fifths' },
  { height: 3.32, label: '+ Thirds' },
  { height: 4.81, label: '+ 7th harm.' },
  { height: 7.1, label: '+ 11th harm.' },
];

export function CostSlider({ costThreshold, onChange }: CostSliderProps) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-[#888899] uppercase tracking-wide mb-2">
        Harmonic Complexity
      </h3>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs text-[#888899]">Simple</span>
        <input
          type="range"
          min={0}
          max={20}
          step={0.5}
          value={costThreshold}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="flex-1 accent-[#e94560]"
        />
        <span className="text-xs text-[#888899]">Complex</span>
      </div>
      <div className="text-xs text-[#eaeaea] text-center mb-2 font-mono">
        Max Tenney Height: {costThreshold.toFixed(1)}
      </div>
      <div className="space-y-1">
        {LEGEND.map(({ height, label }) => (
          <div
            key={height}
            className="flex items-center gap-2 text-xs"
            style={{ opacity: costThreshold >= height ? 1 : 0.3 }}
          >
            <span className="font-mono text-[#e94560] w-6 text-right">{height.toFixed(1)}</span>
            <span className="text-[#888899]">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
