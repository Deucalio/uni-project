# VibeCheck AI – AI Mood-Based Wellness App

| | |
|---|---|
| **Subject** | Machine Learning Lab |
| **Supervisor** | Sir Dileep Kumar |
| **Members** | Urooba Naz, Sobia Iqbal, Alina Khan, Hamad Ali, Haseebullah Khan |

---

## What is VibeCheck AI?

VibeCheck AI is a web app that uses your webcam to detect your facial expression in real time, figures out your current mood, and then changes the whole UI to match it — colors, music, quotes, breathing exercises, everything. No login, no backend, runs entirely in the browser.

The idea came from a simple observation: most wellness apps ask you *how you're feeling*, which people usually skip. We wanted to build something that just *knows* how you're feeling and responds automatically.

---

## How the ML Part Works

We used **face-api.js**, a JavaScript library that wraps TensorFlow.js and comes with pre-trained models for face detection and expression recognition.

### Step 1 — Detect the Face

The first model is called **TinyFaceDetector**. It's a small CNN (about 189 KB) that scans the webcam frame and finds where the face is. We set the confidence threshold to 0.20 (lower than default) so it can pick up faces even with bad lighting or a low-quality camera.

### Step 2 — Classify the Emotion

Once it finds the face, a second model (**Face Expression Net**) looks at that face region and gives us a score for each emotion: happy, sad, angry, fearful, surprised, neutral. The highest score wins and becomes the detected mood.

### Step 3 — Smoothing the Results

Raw predictions on a laptop webcam are pretty noisy — the model keeps flipping between emotions every second. We fixed this two ways:

- **Non-neutral boost:** We multiply every non-neutral emotion's score by 1.8 before comparing. This is because on low-quality cameras, all scores cluster near "neutral" even when you're clearly smiling. The boost gives other emotions a fair chance to win.

- **Rolling majority vote:** We keep the last 5 predictions in a buffer and report whichever emotion appeared most. This stops it from flickering.

Detection runs every 1.2 seconds instead of every frame, which keeps the UI smooth on low-end hardware.

---

## Tech Stack

| Part | Technology |
|---|---|
| Framework | Next.js 14 (React) |
| Styling | Tailwind CSS + Framer Motion |
| ML / Vision | face-api.js → TensorFlow.js (WebGL) |
| Audio | Web Audio API (no audio files needed) |
| Storage | Browser localStorage |

Total ML model size: ~511 KB. Everything runs locally — no data is sent anywhere.

---

## Features

- **Mood-adaptive UI** — gradient, colors, and animation speed change for each emotion (happy = bright green/yellow/orange, sad = deep blue, angry = dark red, etc.)
- **Motivational quotes** — 42 quotes across all 6 moods, updates when mood changes
- **Ambient music player** — generates calming sounds using the Web Audio API (calm drones, rain sounds, upbeat tones) — no audio files required
- **Breathing exercise** — animated 4-2-6 breathing guide, auto-starts when stressed or anxious
- **Mood dashboard** — tracks your mood history across 7 days using localStorage
- **Emergency calm button** — one tap switches everything to calm mode
- **Demo mode** — press V/S/A/N/Z/F keys to instantly trigger any emotion (useful for showing the app at exhibitions)

---

## Problems We Ran Into

**Camera detection being too strict** — The default settings barely detected faces on our laptops. We lowered the threshold and switched to a smaller 224×224 input size which actually worked better for low-res cameras.

**Everything detecting as neutral** — Even with a clear smile, the model would say "neutral" because all scores were too close together. The boost multiplier solved this.

**face-api.js breaking in Next.js** — The library tries to use Node.js modules (`fs`, `canvas`) that don't exist in the browser. Fixed by disabling SSR for those components and adding webpack fallbacks.

**Music without audio files** — We didn't want to deal with hosting audio files, so we used the Web Audio API to generate ambient sounds from scratch using oscillators and noise buffers.

---

## Conclusion

The project turned out well. The emotion detection isn't perfect — it works much better in good lighting — but it's responsive enough to be genuinely useful and impressive in a demo. The biggest takeaway was that raw ML output often needs post-processing (in our case, boosting and smoothing) to be usable in a real app. The generative audio system was also a fun challenge that ended up working better than we expected.

---

## References

- face-api.js — https://github.com/justadudewhohacks/face-api.js
- TensorFlow.js — https://www.tensorflow.org/js
- FER-2013 Dataset (used to train the expression model) — Kaggle
- MobileNet architecture (basis of TinyFaceDetector) — Howard et al., 2017
