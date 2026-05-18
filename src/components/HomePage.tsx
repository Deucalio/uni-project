'use client';

import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { Brain, Sparkles, Heart, Music, Smile, ChevronRight, Camera } from 'lucide-react';

interface HomePageProps {
  onStart: () => void;
}

const features = [
  { icon: Brain, label: 'AI Emotion Detection', desc: 'Real-time facial analysis' },
  { icon: Heart, label: 'Mood-Adaptive UI', desc: 'Colors, cards, and copy respond' },
  { icon: Music, label: 'Ambient Soundscapes', desc: 'Generative audio for each mood' },
  { icon: Smile, label: 'Wellness Tools', desc: 'Breathing, quotes, jokes, and history' },
];

const themeStyle = {
  '--mood-primary': '#FFB000',
  '--mood-secondary': '#FF6B4A',
  '--mood-accent': '#00AEEF',
  '--mood-card': 'rgba(255, 255, 255, 0.64)',
  '--mood-card-strong': 'rgba(255, 255, 255, 0.84)',
  '--mood-inset': 'rgba(255, 248, 213, 0.72)',
  '--mood-border': 'rgba(255, 145, 77, 0.42)',
  '--mood-text': '#342103',
  '--mood-muted': 'rgba(52, 33, 3, 0.68)',
  '--mood-subtle': 'rgba(52, 33, 3, 0.46)',
  '--mood-accent-text': '#C2410C',
  '--mood-button-text': '#FFFFFF',
  '--mood-nav': 'rgba(255, 255, 255, 0.72)',
  '--mood-shadow': '0 24px 90px rgba(255, 111, 177, 0.20), 0 12px 36px rgba(255, 176, 0, 0.16)',
  '--mood-pattern': 'rgba(194, 65, 12, 0.16)',
} as CSSProperties;

const Confetti = ({ delay, x, y }: { delay: number; x: string; y: string }) => (
  <motion.div
    className="absolute opacity-40"
    style={{
      left: x,
      top: y,
      width: delay % 2 ? 9 : 5,
      height: delay % 2 ? 3 : 5,
      borderRadius: delay % 2 ? 2 : 999,
      background: delay % 3 ? '#FF6B4A' : '#00AEEF',
    }}
    animate={{ y: [0, -28, 0], rotate: [0, delay % 2 ? 18 : -18, 0], opacity: [0.2, 0.56, 0.2] }}
    transition={{ duration: 3 + delay, repeat: Infinity, delay, ease: 'easeInOut' }}
  />
);

export default function HomePage({ onStart }: HomePageProps) {
  return (
    <div
      className="mood-app relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{
        ...themeStyle,
        background:
          'linear-gradient(135deg, #FFF7B8 0%, #FFD36E 30%, #FF8E72 58%, #FF6FB1 78%, #5CD7FF 100%)',
      }}
    >
      <div className="mood-pattern-layer absolute inset-0 pointer-events-none" />
      <div className="mood-noise-layer absolute inset-0 pointer-events-none" />

      {Array.from({ length: 24 }).map((_, i) => (
        <Confetti
          key={i}
          delay={i * 0.24}
          x={`${5 + (i * 4.7) % 90}%`}
          y={`${10 + (i * 7.3) % 80}%`}
        />
      ))}

      <div className="relative z-10 grid w-full max-w-6xl grid-cols-1 items-center gap-8 px-6 py-10 lg:grid-cols-[1fr_380px]">
        <div className="text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mood-chip mb-6 inline-flex items-center gap-2 rounded-[8px] px-4 py-1.5 text-sm font-black"
          >
            <Sparkles size={14} />
            <span>AI-Powered Emotional Wellness</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, type: 'spring' }}
            className="mood-display text-6xl font-black md:text-8xl"
          >
            <span className="mood-gradient-text">VibeCheck</span>
            <span className="mood-title"> AI</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="mood-title mt-5 max-w-2xl text-2xl font-black md:text-3xl"
          >
            A camera-aware wellness space that changes with your expression.
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="mood-muted mt-3 max-w-xl text-base"
          >
            Detect your mood locally, then let the interface shift its colors, quotes, audio, and tools around you.
          </motion.p>

          <motion.button
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onStart}
            className="mood-primary-action group relative mt-9 px-9 py-4 rounded-[8px] font-black text-lg overflow-hidden"
          >
            <span className="relative flex items-center gap-3">
              Start Mood Detection
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </span>
          </motion.button>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.35, duration: 0.7 }}
          className="mood-card rounded-[8px] p-4"
        >
          <div className="mood-inset relative aspect-[4/5] overflow-hidden rounded-[8px] p-4">
            <div className="absolute inset-x-4 top-4 flex items-center justify-between">
              <div className="mood-chip flex items-center gap-2 rounded-[8px] px-3 py-1 text-xs font-black">
                <Camera size={12} />
                Live Mood
              </div>
              <div className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_18px_rgba(16,185,129,0.8)]" />
            </div>
            <div className="flex h-full flex-col items-center justify-center text-center">
              <motion.div
                animate={{ scale: [1, 1.08, 1], rotate: [0, 2, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="mb-5 flex h-32 w-32 items-center justify-center rounded-full text-7xl"
                style={{ background: 'linear-gradient(135deg, rgba(255,176,0,0.34), rgba(0,174,239,0.28))' }}
              >
                {'\u{1F60A}'}
              </motion.div>
              <p className="mood-display mood-title text-3xl font-black">Sunshine mode</p>
              <p className="mood-muted mt-2 max-w-xs text-sm">
                Happy detection swaps in brighter surfaces, warmer text, upbeat audio, and joyful quotes.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.7 }}
          className="grid grid-cols-2 gap-3 lg:col-span-2 md:grid-cols-4"
        >
          {features.map(({ icon: Icon, label, desc }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.08 }}
              className="mood-card rounded-[8px] p-4"
            >
              <div className="mood-icon-tile mb-3 flex h-10 w-10 items-center justify-center rounded-[8px]">
                <Icon size={20} />
              </div>
              <p className="mood-title text-sm font-black">{label}</p>
              <p className="mood-muted mt-1 text-xs">{desc}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mood-subtle text-center text-xs lg:col-span-2"
        >
          Requires webcam permission - all processing happens locally - no data is sent to any server
        </motion.p>
      </div>
    </div>
  );
}
