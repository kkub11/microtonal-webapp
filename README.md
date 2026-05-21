# Microtonal Composer

An interactive web app for composing music using microtonal tuning systems based on Equal Division of the Octave (EDO). Built with React, TypeScript, Tailwind CSS, and the Web Audio API.

![Microtonal Composer](https://img.shields.io/badge/status-prototype-orange) ![React](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-blue)

---

## What is this?

Standard Western music divides the octave into 12 equal steps. This app lets you explore tuning systems that divide the octave into any number of steps — 19, 31, 53, 612, or any number you choose. These **microtonal** systems unlock pitches that fall between the notes of a standard piano, enabling harmonies of extreme mathematical precision.

The interface is built around the **Tonnetz** — a two-dimensional lattice where every position maps to a pitch class, horizontal movement represents perfect fifths, and vertical movement represents major thirds. Clicking your way through the grid composes a sequence of notes that you can hear played back in real time.

---

## Demo

Check out the live demo here! [https://microtonal-webapp.vercel.app/](https://microtonal-webapp.vercel.app/)

---

## Inspiration

[JimK's Blog - Independent Science](https://interdependentscience.blogspot.com/)

---

## Features

### EDO Selector
Choose your tuning system from common presets (12, 19, 31, 53, 612) or type any value from 2 to 999. Switching EDOs instantly recomputes the entire grid, scale, and tuning data.

### Scale Builder
Generate a scale by specifying a **generator interval** (in EDO steps) and a **note count**. The default is a cycle-of-fifths scale. The current scale is highlighted across the Tonnetz grid.

### Tonnetz Grid
A 9×7 interactive grid where each cell is a pitch class in the current EDO.

- **Left-click** a cell to append that note to your composition
- **Right-click** to remove the last occurrence of that pitch from the composition
- **Hover** to hear a short preview of the pitch
- Cells in your active scale are highlighted; cells outside the harmonic cost threshold are dimmed

### Harmonic Cost Filter
A slider based on **Tenney Height** (`log₂(p × q)` for a ratio `p:q`). Lower values let through only simple, consonant intervals (octaves, fifths, thirds). Higher values open up complex, exotic harmonics. The Tonnetz dims cells that exceed the threshold.

### Folded Score
An SVG piano-roll–style display that shows your composition with pitch on the vertical axis and time on the horizontal axis. Each note is coloured by its pitch class position in the EDO. A red cursor sweeps across during playback.

### Tuning Error Table
Shows how accurately the current EDO approximates eight just-intonation ratios (3:2, 5:4, 7:4, 11:8, etc.), measured in cents. Green = excellent (< 5¢), yellow = acceptable (< 15¢), red = coarse.

### Comma Traversal
Generates a sequence by repeatedly stacking perfect fifths until the pitch class returns to the starting point — a complete traversal of the comma cycle. In 12-EDO this produces the familiar circle of fifths (12 notes). In higher EDOs it can be much longer. The sequence is loaded as the composition and can be played back.

### Web Audio Playback
Notes are synthesised using the browser's Web Audio API — a sine oscillator per note, with a short (5 ms) attack and (30 ms) release envelope for clean articulation. All timing uses `AudioContext.currentTime` for sample-accurate scheduling.

---

## Getting Started

**Requirements:** Node.js ≥ 18

```bash
git clone https://github.com/kkub11/microtonal-webapp.git
cd microtonal-webapp
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

> **Note (Linux):** If you get a "Cannot find native binding" error on first run, install the platform-specific Tailwind binary:
> ```bash
> npm install @tailwindcss/oxide-linux-x64-gnu
> ```

### Build for production

```bash
npm run build
```

---

## Project Structure

```
src/
├── types.ts                  # Shared TypeScript interfaces
├── lib/
│   ├── edoMath.ts            # EDO frequency math, Tenney height, comma traversal
│   └── tonnetz.ts            # Tonnetz grid coordinate → EDO step mapping
├── hooks/
│   ├── useMusicStore.ts      # useReducer state management
│   └── useAudio.ts           # Web Audio API engine
└── components/
    ├── EDOSelector.tsx
    ├── ScaleBuilder.tsx
    ├── TonnetzGrid.tsx
    ├── FoldedScore.tsx
    ├── TuningErrorTable.tsx
    ├── CostSlider.tsx
    └── PlaybackControls.tsx
```

---

## The Math

### Frequency formula

For a given EDO step `n` in an `N`-EDO system rooted at `f₀` Hz:

```
f(n) = f₀ × 2^(n/N)
```

### Best approximation of a just ratio

The closest EDO step to a just ratio `p:q` is:

```
step = round(N × log₂(p/q))
```

### Tuning error

How far the approximation is from the pure ratio, in cents:

```
error = (step/N − log₂(p/q)) × 1200
```

### Tonnetz grid

Each cell at grid position `(x, y)` maps to EDO step:

```
step = (x × fifthSteps + y × thirdSteps) mod N
fifthSteps = round(N × log₂(3/2))
thirdSteps = round(N × log₂(5/4))
```

### Tenney Height (harmonic cost)

For a just ratio `p:q`, the Tenney Height is a measure of harmonic complexity:

```
H(p:q) = log₂(p × q)
```

Lower values = simpler, more consonant; higher values = more complex or dissonant.

---

## Tech Stack

- **Vite 5** — build toooling
- **React 18** — UI
- **TypeScript 5** — type safety
- **Tailwind CSS v4** — styling
- **Web Audio API** — sound synthesis (no external audio library)
