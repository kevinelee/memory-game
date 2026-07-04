# Simon Memory Game

A Simon-style memory game built with React and Vite. Watch the sequence, repeat it back — each round adds one more step.

## Features

- **Grid sizes** — 3×3 up to 15×15, switchable mid-session
- **Difficulty modes** — Easy, Normal, Hard (Hard adds a draining countdown timer)
- **Web Audio tones** — Pentatonic scale per round, click feedback, success chime, failure sound — all generated via the Web Audio API, no audio files
- **Quadrant colors** — Each board quadrant has its own color (warm, cool, purple, green) so highlights feel varied and spatial
- **Animations** — Board shudder + wave-collapse ripple on game over, bounce flash on correct input, idle shimmer between games
- **Dark / light theme** — Toggle in the top-left, persisted to localStorage
- **High score** — Persisted to localStorage with a celebratory pop on new best
- **Milestone overlays** — Appear at rounds 5, 10, 15, and 25

## Stack

- React 19
- Vite 8
- Web Audio API (no dependencies for sound)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## How to Play

1. Press **Start** — a square lights up and plays a tone
2. Click the square that was highlighted
3. Each successful round replays the full sequence with one new square added
4. A wrong click (or timeout on Hard) ends the game
