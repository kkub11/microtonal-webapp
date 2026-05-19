import { useReducer } from 'react';
import type { MusicState, MusicAction, CompositionNote } from '../types';
import { getFifthSteps, generateScaleSteps } from '../lib/edoMath';

function defaultScale(edoN: number): number[] {
  if (edoN === 12) return [0, 2, 4, 5, 7, 9, 11];
  const fifth = getFifthSteps(edoN);
  return generateScaleSteps(edoN, fifth, Math.min(7, edoN));
}

const initialState: MusicState = {
  edoN: 12,
  rootHz: 261.63,
  scaleSteps: [0, 2, 4, 5, 7, 9, 11],
  composition: [],
  costThreshold: 8,
  bpm: 120,
  isPlaying: false,
};

function reducer(state: MusicState, action: MusicAction): MusicState {
  switch (action.type) {
    case 'SET_EDO':
      return {
        ...state,
        edoN: action.edoN,
        scaleSteps: defaultScale(action.edoN),
        composition: [],
      };
    case 'SET_ROOT_HZ':
      return { ...state, rootHz: action.rootHz };
    case 'SET_SCALE_STEPS':
      return { ...state, scaleSteps: action.steps };
    case 'ADD_NOTE':
      return { ...state, composition: [...state.composition, action.note] };
    case 'REMOVE_LAST_NOTE_OF_STEP': {
      const idx = [...state.composition].reverse().findIndex(n => n.step === action.step);
      if (idx === -1) return state;
      const realIdx = state.composition.length - 1 - idx;
      const next = [...state.composition];
      next.splice(realIdx, 1);
      return { ...state, composition: next };
    }
    case 'CLEAR_COMPOSITION':
      return { ...state, composition: [] };
    case 'SET_COST_THRESHOLD':
      return { ...state, costThreshold: action.threshold };
    case 'SET_BPM':
      return { ...state, bpm: action.bpm };
    case 'SET_IS_PLAYING':
      return { ...state, isPlaying: action.isPlaying };
    case 'SET_COMPOSITION':
      return { ...state, composition: action.notes };
    default:
      return state;
  }
}

export function useMusicStore() {
  const [state, dispatch] = useReducer(reducer, initialState);
  return { state, dispatch };
}

export function makeNote(step: number, octave = 0, duration = 1): CompositionNote {
  return { step, octave, duration };
}
