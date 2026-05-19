import { useState, useEffect, useRef } from 'react';
import { useMusicStore, makeNote } from './hooks/useMusicStore';
import { useAudio } from './hooks/useAudio';
import { EDOSelector } from './components/EDOSelector';
import { ScaleBuilder } from './components/ScaleBuilder';
import { TonnetzGrid } from './components/TonnetzGrid';
import { FoldedScore } from './components/FoldedScore';
import { TuningErrorTable } from './components/TuningErrorTable';
import { CostSlider } from './components/CostSlider';
import { PlaybackControls } from './components/PlaybackControls';
import type { CompositionNote } from './types';

export default function App() {
  const { state, dispatch } = useMusicStore();
  const audio = useAudio();

  const [currentPlaybackBeat, setCurrentPlaybackBeat] = useState(0);
  const [currentlyPlayingStep, setCurrentlyPlayingStep] = useState<number | null>(null);
  const playbackTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const startWallTime = useRef<number>(0);
  const compositionRef = useRef(state.composition);
  const bpmRef = useRef(state.bpm);

  useEffect(() => { compositionRef.current = state.composition; }, [state.composition]);
  useEffect(() => { bpmRef.current = state.bpm; }, [state.bpm]);

  function stopAll() {
    audio.stopPlayback();
    if (playbackTimer.current) {
      clearInterval(playbackTimer.current);
      playbackTimer.current = null;
    }
    setCurrentPlaybackBeat(0);
    setCurrentlyPlayingStep(null);
    dispatch({ type: 'SET_IS_PLAYING', isPlaying: false });
  }

  function handlePlay() {
    const comp = state.composition;
    if (comp.length === 0) return;
    audio.scheduleComposition(comp, state.bpm, state.edoN, state.rootHz);
    dispatch({ type: 'SET_IS_PLAYING', isPlaying: true });
    startWallTime.current = Date.now();
    const totalBeats = comp.reduce((s, n) => s + n.duration, 0);

    playbackTimer.current = setInterval(() => {
      const elapsed = (Date.now() - startWallTime.current) / 1000;
      const beat = elapsed * (bpmRef.current / 60);

      let acc = 0;
      let playing: number | null = null;
      for (const note of compositionRef.current) {
        if (beat >= acc && beat < acc + note.duration) {
          playing = note.step;
          break;
        }
        acc += note.duration;
      }
      setCurrentlyPlayingStep(playing);
      setCurrentPlaybackBeat(Math.min(beat, totalBeats));

      if (beat >= totalBeats + 0.1) {
        stopAll();
      }
    }, 16);
  }

  useEffect(() => {
    return () => {
      if (playbackTimer.current) clearInterval(playbackTimer.current);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#1a1a2e] text-[#eaeaea]">
      {/* Header */}
      <header className="flex items-center gap-4 px-4 py-3 bg-[#16213e] border-b border-[#4a4a6a] flex-wrap">
        <h1 className="text-base font-bold text-[#eaeaea] whitespace-nowrap mr-2">
          Microtonal Composer
        </h1>
        <EDOSelector
          edoN={state.edoN}
          onChange={edoN => {
            if (state.isPlaying) stopAll();
            dispatch({ type: 'SET_EDO', edoN });
          }}
        />
        <div className="w-px h-6 bg-[#4a4a6a]" />
        <ScaleBuilder
          edoN={state.edoN}
          scaleSteps={state.scaleSteps}
          onScaleChange={steps => dispatch({ type: 'SET_SCALE_STEPS', steps })}
        />
      </header>

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Tonnetz Grid */}
        <div className="flex-1 p-4 overflow-auto flex items-start justify-center">
          <div>
            <h2 className="text-xs font-semibold text-[#888899] uppercase tracking-wide mb-3">
              Tonnetz Grid
              <span className="ml-2 font-normal normal-case text-[#4a4a6a]">
                click to add · right-click to remove · hover to preview
              </span>
            </h2>
            <TonnetzGrid
              edoN={state.edoN}
              scaleSteps={state.scaleSteps}
              costThreshold={state.costThreshold}
              composition={state.composition}
              currentlyPlayingStep={currentlyPlayingStep}
              rootHz={state.rootHz}
              onNoteAdd={step => dispatch({ type: 'ADD_NOTE', note: makeNote(step) })}
              onNoteRemove={step => dispatch({ type: 'REMOVE_LAST_NOTE_OF_STEP', step })}
              onNotePreview={hz => audio.playNoteNow(hz)}
            />
          </div>
        </div>

        {/* Right panel */}
        <aside className="w-64 bg-[#16213e] border-l border-[#4a4a6a] p-4 overflow-y-auto flex flex-col gap-6">
          <TuningErrorTable edoN={state.edoN} />
          <div className="border-t border-[#4a4a6a]" />
          <CostSlider
            costThreshold={state.costThreshold}
            onChange={threshold => dispatch({ type: 'SET_COST_THRESHOLD', threshold })}
          />
        </aside>
      </div>

      {/* Folded Score */}
      <section className="bg-[#16213e] border-t border-[#4a4a6a] px-4 pt-3 pb-2">
        <h2 className="text-xs font-semibold text-[#888899] uppercase tracking-wide mb-2">
          Folded Score
        </h2>
        <FoldedScore
          composition={state.composition}
          edoN={state.edoN}
          scaleSteps={state.scaleSteps}
          bpm={state.bpm}
          currentPlaybackBeat={currentPlaybackBeat}
        />
      </section>

      {/* Playback Controls */}
      <footer className="bg-[#16213e] border-t border-[#4a4a6a] px-4 py-3">
        <PlaybackControls
          isPlaying={state.isPlaying}
          bpm={state.bpm}
          composition={state.composition}
          edoN={state.edoN}
          onPlay={handlePlay}
          onStop={stopAll}
          onBpmChange={bpm => dispatch({ type: 'SET_BPM', bpm })}
          onCommaTraversal={(notes: CompositionNote[]) => dispatch({ type: 'SET_COMPOSITION', notes })}
          onClear={() => dispatch({ type: 'CLEAR_COMPOSITION' })}
        />
      </footer>
    </div>
  );
}
