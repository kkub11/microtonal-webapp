export interface CompositionNote {
  step: number;
  octave: number;
  duration: number; // in beats
}

export interface GridCell {
  x: number;
  y: number;
  step: number;
}

export interface MusicState {
  edoN: number;
  rootHz: number;
  scaleSteps: number[];
  composition: CompositionNote[];
  costThreshold: number;
  bpm: number;
  isPlaying: boolean;
}

export type MusicAction =
  | { type: 'SET_EDO'; edoN: number }
  | { type: 'SET_ROOT_HZ'; rootHz: number }
  | { type: 'SET_SCALE_STEPS'; steps: number[] }
  | { type: 'ADD_NOTE'; note: CompositionNote }
  | { type: 'REMOVE_LAST_NOTE_OF_STEP'; step: number }
  | { type: 'CLEAR_COMPOSITION' }
  | { type: 'SET_COST_THRESHOLD'; threshold: number }
  | { type: 'SET_BPM'; bpm: number }
  | { type: 'SET_IS_PLAYING'; isPlaying: boolean }
  | { type: 'SET_COMPOSITION'; notes: CompositionNote[] };

export interface TuningRow {
  label: string;
  numerator: number;
  denominator: number;
  bestApprox: number;
  errorCents: number;
}
