import { useMemo } from 'react';
import { getTuningRows } from '../lib/edoMath';

interface TuningErrorTableProps {
  edoN: number;
}

export function TuningErrorTable({ edoN }: TuningErrorTableProps) {
  const rows = useMemo(() => getTuningRows(edoN), [edoN]);

  function errorColor(cents: number): string {
    const abs = Math.abs(cents);
    if (abs < 5) return '#4ade80';   // green
    if (abs < 15) return '#facc15';  // yellow
    return '#f87171';                // red
  }

  return (
    <div>
      <h3 className="text-xs font-semibold text-[#888899] uppercase tracking-wide mb-2">Tuning Errors</h3>
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="text-[#888899]">
            <th className="text-left pb-1">Ratio</th>
            <th className="text-right pb-1">Steps</th>
            <th className="text-right pb-1">Error</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.label} className="border-t border-[#4a4a6a]/30">
              <td className="py-0.5 text-[#eaeaea]">{row.label}</td>
              <td className="py-0.5 text-right text-[#888899]">{row.bestApprox}</td>
              <td className="py-0.5 text-right" style={{ color: errorColor(row.errorCents) }}>
                {row.errorCents > 0 ? '+' : ''}{row.errorCents.toFixed(1)}¢
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
