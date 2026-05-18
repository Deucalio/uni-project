# VibeCheck AI – AI Mood-Based Wellness App

> Real-time facial emotion detection that dynamically adapts your entire UI environment.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Download AI model files (one-time setup, ~520 KB total)
PowerShell -ExecutionPolicy Bypass -File setup-models.ps1

# 3. Run the development server
npm run dev

# 4. Open http://localhost:3000
```

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| UI | Tailwind CSS + Glassmorphism |
| Animations | Framer Motion |
| AI/Vision | face-api.js (TinyFaceDetector) |
| Audio | Web Audio API (generative, no files) |
| Storage | localStorage (mood history) |

## Features

### 🎭 Real-time Emotion Detection
- Webcam-based facial emotion recognition using TinyFaceDetector
- Detects: happy, sad, angry, neutral, surprised, fearful
- Live confidence bars for all 6 emotions
- Runs every 1.5 seconds for smooth performance

### 🎨 Mood-Adaptive UI
Each emotion completely transforms the interface:

| Mood | Color Scheme | Animation |
|---|---|---|
| 😊 Happy | Yellow/Orange/Pink gradient | Fast, energetic |
| 😢 Sad | Deep blue/Indigo | Slow, calm |
| 😤 Stressed | Dark red/Black | Minimal, slow |
| 😐 Neutral | Slate/Gray | Balanced |
| 😲 Surprised | Violet/Pink | Fast, vibrant |
| 😨 Anxious | Dark gray/Indigo | Slow, gentle |

### 💬 Mood-Based Quote System
- 42 curated quotes across 6 mood categories
- Daily quote that rotates each day
- Copy & share functionality (Web Share API)

### 🎵 Ambient Music Player (No Audio Files!)
Generative ambient sounds using Web Audio API:
- **Calm**: Sine wave drones with slow LFO modulation
- **Rain**: Pink noise shaped through bandpass filters  
- **Upbeat**: Pentatonic arpeggio with warm pad
- **Focus**: Binaural-like tones for concentration
- Auto-switches track based on detected mood
- Volume control with smooth fade in/out

### 🫁 Breathing Exercise
- Animated expanding circle (4-2-6 breathing pattern)
- Inhale 4s → Hold 2s → Exhale 6s
- 60-second guided session
- Auto-triggers when mood is stressed/anxious

### 😄 Joke & Meme Therapy
- 30+ coding jokes, student life humor, mood memes
- Toggle between joke format and meme format
- Shuffle button for new content

### 📊 Mood Dashboard
- 7-day mood timeline (bar chart with emoji indicators)
- Detection count, top mood, real-time mood
- Recent mood history badges
- Stored in browser localStorage

### 🆘 Emergency Calm Button
Big red "I'm Overwhelmed" button that:
- Switches UI to calming neutral mode
- Auto-starts breathing exercise
- Displays supportive messages
- Shows action confirmation panel

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          Root layout + metadata
│   ├── page.tsx            Home ↔ App view switcher
│   └── globals.css         Global styles + scrollbar
├── components/
│   ├── HomePage.tsx        Landing page with animations
│   ├── MainApp.tsx         Main dashboard orchestrator
│   ├── WebcamDetector.tsx  Camera feed + emotion bars
│   ├── QuoteSystem.tsx     Mood-based quotes
│   ├── MusicPlayer.tsx     Generative ambient audio
│   ├── BreathingExercise.tsx Animated breathing guide
│   ├── JokeSection.tsx     Jokes + meme cards
│   ├── MoodDashboard.tsx   History chart + stats
│   └── EmergencyCalm.tsx   Crisis calm overlay
├── hooks/
│   ├── useEmotionDetection.ts  face-api.js wrapper
│   └── useMoodHistory.ts       localStorage mood tracking
├── lib/
│   ├── moodConfig.ts       Per-mood colors, animations, music
│   ├── quotes.ts           42 quotes across 6 moods
│   ├── jokes.ts            30+ jokes + memes
│   └── audioEngine.ts      Web Audio API sound generator
└── types/index.ts          Shared TypeScript types
public/
└── models/                 face-api.js model weights (run setup script)
```

## Performance

- **TinyFaceDetector**: ~188 KB model, optimized for low-end hardware
- Detection runs every 1500ms (not every frame) to maintain 60fps UI
- Models lazy-loaded only when camera starts
- All processing is local — zero network calls after model load
- Works fully offline after initial setup

## Privacy

All facial analysis happens **100% locally in your browser**. No images, video frames, or emotion data are ever sent to any server. Mood history is stored only in your browser's localStorage.
