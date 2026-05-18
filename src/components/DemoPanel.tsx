'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, ChevronUp, ChevronDown, X } from 'lucide-react';
import { Emotion, MoodConfig } from '@/types';

interface DemoPanelProps {
  onOverride: (emotion: Emotion, durationMs?: number) => void;
  onClear: () => void;
  activeOverride: Emotion | null;
  overrideSecondsLeft: number;
  moodConfig: MoodConfig;
}

const DEMO_EMOTIONS: { emotion: Emotion; label: string; gesture: string; key: string; bg: string; glyph: string }[] = [
  { emotion: 'happy',    label: 'Happy',     gesture: '✌️ Two fingers', key: 'V', bg: '#16A34A', glyph: '✌️' },
  { emotion: 'sad',      label: 'Sad',        gesture: '☹️ Frown',       key: 'S', bg: '#3B82F6', glyph: '😢' },
  { emotion: 'angry',    label: 'Stressed',   gesture: '✊ Fist',         key: 'A', bg: '#DC2626', glyph: '😤' },
  { emotion: 'neutral',  label: 'Neutral',    gesture: '🖐 Open palm',   key: 'N', bg: '#64748B', glyph: '😐' },
  { emotion: 'surprised',label: 'Surprised',  gesture: '👐 Spread hands', key: 'Z', bg: '#9333EA', glyph: '😲' },
  { emotion: 'fearful',  label: 'Anxious',    gesture: '🤲 Clasped',     key: 'F', bg: '#6366F1', glyph: '😨' },
];

export default function DemoPanel({
  onOverride,
  onClear,
  activeOverride,
  overrideSecondsLeft,
  moodConfig,
}: DemoPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Gesture-detected flash — shown on each new override trigger */}
      <AnimatePresence>
        {activeOverride && overrideSecondsLeft === 8 && (
          <motion.div
            key="gesture-flash"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0, 1, 0], scale: [0.6, 1.4, 1.8] }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
          >
            <div className="text-9xl">✌️</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating panel — bottom-left */}
      <div className="fixed bottom-6 left-6 z-50 flex flex-col-reverse items-start gap-2">

        {/* Expanded emotion list */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="rounded-2xl border overflow-hidden shadow-2xl"
              style={{
                background: 'rgba(10,10,20,0.88)',
                backdropFilter: 'blur(18px)',
                borderColor: 'rgba(255,255,255,0.1)',
                minWidth: 220,
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Zap size={13} className="text-yellow-400" />
                  <span className="text-white text-xs font-black uppercase tracking-wider">Demo Mode</span>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="text-white/30 hover:text-white transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Shortcut hint */}
              <div className="px-4 py-2 border-b border-white/5">
                <p className="text-white/40 text-[10px] leading-relaxed">
                  Click a button <span className="text-white/60">or press the keyboard key</span> to override the detected emotion for 8 seconds.
                </p>
              </div>

              {/* Emotion buttons */}
              <div className="p-2 flex flex-col gap-1">
                {DEMO_EMOTIONS.map(({ emotion, label, gesture, key, bg, glyph }) => {
                  const isActive = activeOverride === emotion;
                  return (
                    <motion.button
                      key={emotion}
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => { onOverride(emotion); setOpen(false); }}
                      className="flex items-center gap-3 w-full rounded-xl px-3 py-2 text-left transition-all"
                      style={{
                        background: isActive ? `${bg}30` : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${isActive ? bg + '80' : 'rgba(255,255,255,0.06)'}`,
                      }}
                    >
                      <span className="text-lg w-6 text-center">{glyph}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white text-xs font-bold">{label}</span>
                          {isActive && (
                            <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full" style={{ background: bg, color: '#fff' }}>
                              {overrideSecondsLeft}s
                            </span>
                          )}
                        </div>
                        <p className="text-white/40 text-[10px] truncate">{gesture}</p>
                      </div>
                      <kbd
                        className="shrink-0 flex items-center justify-center w-5 h-5 rounded text-[10px] font-black text-white/60"
                        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}
                      >
                        {key}
                      </kbd>
                    </motion.button>
                  );
                })}
              </div>

              {/* Clear button */}
              {activeOverride && (
                <div className="px-2 pb-2">
                  <button
                    onClick={() => { onClear(); setOpen(false); }}
                    className="w-full py-2 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 border border-red-500/20 hover:border-red-500/40 hover:bg-red-500/10 transition-all"
                  >
                    <span className="flex items-center justify-center gap-1.5">
                      <X size={11} />
                      Clear Override (ESC)
                    </span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main toggle button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setOpen(v => !v)}
          className="flex items-center gap-2 rounded-2xl px-4 py-2.5 font-bold text-sm shadow-xl"
          style={{
            background: activeOverride
              ? 'linear-gradient(135deg, #7C3AED, #2563EB)'
              : 'rgba(20,20,35,0.88)',
            backdropFilter: 'blur(16px)',
            border: `1px solid ${activeOverride ? 'rgba(124,58,237,0.6)' : 'rgba(255,255,255,0.1)'}`,
            boxShadow: activeOverride ? '0 0 24px rgba(124,58,237,0.45)' : undefined,
            color: '#fff',
          }}
        >
          <Zap size={14} className={activeOverride ? 'text-yellow-300' : 'text-white/60'} />
          <span className="text-white text-xs">
            {activeOverride ? `Demo · ${overrideSecondsLeft}s` : 'Demo Mode'}
          </span>
          {open ? <ChevronDown size={13} className="text-white/50" /> : <ChevronUp size={13} className="text-white/50" />}
        </motion.button>

        {/* Peace sign hint bubble — glows when not in demo mode */}
        {!activeOverride && !open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] font-bold text-white/50"
            style={{ background: 'rgba(20,20,35,0.7)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <span>✌️</span>
            <span>Press <kbd className="px-1 py-0.5 rounded text-white/70" style={{ background: 'rgba(255,255,255,0.1)' }}>V</kbd> for happy</span>
          </motion.div>
        )}
      </div>
    </>
  );
}
