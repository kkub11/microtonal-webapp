import { useMemo } from 'react';
import type { CompositionNote } from '../types';
import { getStepName } from '../lib/edoMath';

interface FoldedScoreProps {
  composition: CompositionNote[];
  edoN: number;
  scaleSteps: number[];
  bpm: number;
  currentPlaybackBeat: number;
}

const SVG_HEIGHT = 180;
const LABEL_WIDTH = 36;
const PADDING_RIGHT = 8;

export function FoldedScore({ composition, edoN, scaleSteps, bpm: _bpm, currentPlaybackBeat }: FoldedScoreProps) {
  const rows = useMemo(() => {
    const present = new Set(composition.map(n => n.step));
    const base = scaleSteps.length > 0 ? scaleSteps : Array.from({ length: Math.min(edoN, 24) }, (_, i) => i);
    // show all steps that appear in composition too
    const all = [...new Set([...base, ...present])].sort((a, b) => b - a); // top = highest step
    return all;
  }, [composition, edoN, scaleSteps]);

  const totalBeats = useMemo(
    () => Math.max(1, composition.reduce((sum, n) => sum + n.duration, 0)),
    [composition]
  );

  const rowHeight = Math.max(8, Math.floor((SVG_HEIGHT - 4) / Math.max(rows.length, 1)));
  const rowCount = rows.length;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        width="100%"
        height={SVG_HEIGHT}
        viewBox={`0 0 800 ${SVG_HEIGHT}`}
        preserveAspectRatio="none"
        className="block"
        style={{ minWidth: 400 }}
      >
        {/* background */}
        <rect x={0} y={0} width={800} height={SVG_HEIGHT} fill="#16213e" />

        {/* pitch row backgrounds */}
        {rows.map((step, i) => (
          <rect
            key={step}
            x={LABEL_WIDTH}
            y={i * rowHeight}
            width={800 - LABEL_WIDTH - PADDING_RIGHT}
            height={rowHeight}
            fill={i % 2 === 0 ? '#1a1a2e' : '#16213e'}
          />
        ))}

        {/* row labels */}
        {rows.map((step, i) => (
          <text
            key={step}
            x={LABEL_WIDTH - 4}
            y={i * rowHeight + rowHeight / 2 + 4}
            textAnchor="end"
            fontSize={rowHeight > 14 ? 10 : 8}
            fill="#888899"
            fontFamily="monospace"
          >
            {getStepName(step, edoN)}
          </text>
        ))}

        {composition.length === 0 && (
          <text x={400} y={SVG_HEIGHT / 2} textAnchor="middle" fill="#4a4a6a" fontSize={13} fontFamily="sans-serif">
            Click cells in the Tonnetz to add notes
          </text>
        )}

        {/* notes */}
        {(() => {
          const scoreWidth = 800 - LABEL_WIDTH - PADDING_RIGHT;
          let beatOffset = 0;
          return composition.map((note, idx) => {
            const rowIndex = rows.indexOf(note.step);
            const x = LABEL_WIDTH + (beatOffset / totalBeats) * scoreWidth;
            const w = Math.max(2, (note.duration / totalBeats) * scoreWidth - 1);
            const y = rowIndex >= 0 ? rowIndex * rowHeight + 1 : -99;
            const hue = Math.round((note.step / edoN) * 360);
            const result = rowIndex >= 0 ? (
              <rect
                key={idx}
                x={x}
                y={y}
                width={w}
                height={rowHeight - 2}
                fill={`hsl(${hue}, 70%, 55%)`}
                rx={2}
              />
            ) : null;
            beatOffset += note.duration;
            return result;
          });
        })()}

        {/* playback cursor */}
        {currentPlaybackBeat > 0 && (
          <line
            x1={LABEL_WIDTH + (currentPlaybackBeat / totalBeats) * (800 - LABEL_WIDTH - PADDING_RIGHT)}
            y1={0}
            x2={LABEL_WIDTH + (currentPlaybackBeat / totalBeats) * (800 - LABEL_WIDTH - PADDING_RIGHT)}
            y2={SVG_HEIGHT}
            stroke="#e94560"
            strokeWidth={2}
            opacity={0.8}
          />
        )}

        {/* bottom axis line */}
        <line x1={LABEL_WIDTH} y1={rowCount * rowHeight} x2={800 - PADDING_RIGHT} y2={rowCount * rowHeight} stroke="#4a4a6a" strokeWidth={1} />
        <line x1={LABEL_WIDTH} y1={0} x2={LABEL_WIDTH} y2={rowCount * rowHeight} stroke="#4a4a6a" strokeWidth={1} />
      </svg>
    </div>
  );
}
