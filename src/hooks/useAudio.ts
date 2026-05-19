import type { CompositionNote } from '../types';
import { getFrequency } from '../lib/edoMath';

let audioCtx: AudioContext | null = null;
const activeNodes = new Set<OscillatorNode>();

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playNote(hz: number, startTime: number, durationSec: number, ctx: AudioContext): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.value = hz;
  osc.connect(gain);
  gain.connect(ctx.destination);

  const attackEnd = startTime + 0.005;
  const releaseStart = Math.max(startTime + 0.005, startTime + durationSec - 0.03);
  const end = startTime + durationSec;

  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.3, attackEnd);
  gain.gain.setValueAtTime(0.3, releaseStart);
  gain.gain.linearRampToValueAtTime(0, end);

  osc.start(startTime);
  osc.stop(end);
  osc.onended = () => {
    activeNodes.delete(osc);
    osc.disconnect();
    gain.disconnect();
  };
  activeNodes.add(osc);
}

function playNoteNowInternal(hz: number, durationSec: number, ctx: AudioContext): void {
  playNote(hz, ctx.currentTime + 0.001, durationSec, ctx);
}

function scheduleCompositionInternal(
  notes: CompositionNote[],
  bpm: number,
  edoN: number,
  rootHz: number,
  ctx: AudioContext
): void {
  const secPerBeat = 60 / bpm;
  let cursor = ctx.currentTime + 0.05;
  for (const note of notes) {
    const hz = getFrequency(note.step, note.octave, edoN, rootHz);
    const dur = note.duration * secPerBeat;
    playNote(hz, cursor, dur, ctx);
    cursor += dur;
  }
}

function stopPlayback(): void {
  for (const osc of activeNodes) {
    try { osc.stop(); } catch { /* already stopped */ }
  }
  activeNodes.clear();
}

export function useAudio() {
  return {
    playNoteNow(hz: number) {
      const ctx = getAudioContext();
      playNoteNowInternal(hz, 0.25, ctx);
    },
    scheduleComposition(notes: CompositionNote[], bpm: number, edoN: number, rootHz: number) {
      const ctx = getAudioContext();
      scheduleCompositionInternal(notes, bpm, edoN, rootHz, ctx);
    },
    stopPlayback,
  };
}
