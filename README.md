# KK-NUMBER-GUESS

A animated number guessing game — guess the secret number between **1 and 1000** and climb through **10,000 levels** of rising difficulty.

## How to Play

1. Press **ENTER** on the home screen
2. Read the **clue** about the secret number (parity, digit range, divisibility hints...)
3. Type a number on the keypad and hit **GUESS**
4. Use the **HIGH / LOW** feedback and hot-cold hints to narrow it down
5. You have **5 hearts** per level — win to unlock the next level, lose all hearts and retry

## Features

- 10,000 sequential levels — each unlocks after completing the previous one
- Fresh random mystery number every round (refresh = brand-new puzzle)
- Riddle-style clue for every level, always truthful about the answer
- Boss level every 25th stage
- Progress auto-saves — leave anytime and continue where you left off
- Animations everywhere: confetti wins, screen shake, typewriter clues, floating digits

## Tech Stack

React 19 + TypeScript + Vite + Tailwind CSS v4 + Motion + canvas-confetti + Web Audio synth SFX

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000
