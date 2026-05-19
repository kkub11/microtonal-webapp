import { useState } from 'react';

interface EDOSelectorProps {
  edoN: number;
  onChange: (edoN: number) => void;
}

const PRESETS = [12, 19, 31, 53, 612];

export function EDOSelector({ edoN, onChange }: EDOSelectorProps) {
  const [customVal, setCustomVal] = useState('');

  function handlePreset(e: React.ChangeEvent<HTMLSelectElement>) {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) {
      setCustomVal('');
      onChange(val);
    }
  }

  function handleCustom(e: React.ChangeEvent<HTMLInputElement>) {
    setCustomVal(e.target.value);
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 2 && val <= 999) {
      onChange(val);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-[#888899] uppercase tracking-wide">EDO</span>
      <select
        value={PRESETS.includes(edoN) && !customVal ? edoN : ''}
        onChange={handlePreset}
        className="bg-[#0f3460] text-[#eaeaea] text-sm px-2 py-1 rounded border border-[#4a4a6a] focus:outline-none"
      >
        {PRESETS.map(n => (
          <option key={n} value={n}>{n}</option>
        ))}
        <option value="">Custom</option>
      </select>
      <input
        type="number"
        min={2}
        max={999}
        placeholder="custom"
        value={customVal}
        onChange={handleCustom}
        className="w-20 bg-[#16213e] text-[#eaeaea] text-sm px-2 py-1 rounded border border-[#4a4a6a] focus:outline-none focus:border-[#e94560]"
      />
      <span className="px-2 py-0.5 bg-[#e94560] text-white text-xs font-bold rounded">
        {edoN}-EDO
      </span>
    </div>
  );
}
