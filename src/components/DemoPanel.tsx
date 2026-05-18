'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, X } from 'lucide-react';
import { Emotion } from '@/types';

interface DemoPanelProps {
  onOverride: (emotion: Emotion, durationMs?: number) => void;
  onClear: () => void;
  activeOverride: Emotion | null;
  overrideSecondsLeft: number;
  detectedEmotion: Emotion;
  detectionFlashKey: number;
}

const DEMO_EMOTIONS: {
  emotion: Emotion;
  label: string;
  key: string;
  bg: string;
  faceEmoji: string;
  flashEmoji: string;
}[] = [
  { emotion: 'happy',     label: 'Happy',     key: 'V', bg: '#16A34A', faceEmoji: '😊', flashEmoji: '✌️' },
  { emotion: 'sad',       label: 'Sad',        key: 'S', bg: '#3B82F6', faceEmoji: '😢', flashEmoji: '😢' },
  { emotion: 'angry',     label: 'Stressed',   key: 'A', bg: '#DC2626', faceEmoji: '😤', flashEmoji: '😤' },
  { emotion: 'neutral',   label: 'Neutral',    key: 'N', bg: '#64748B', faceEmoji: '😐', flashEmoji: '😐' },
  { emotion: 'surprised', label: 'Surprised',  key: 'Z', bg: '#9333EA', faceEmoji: '😲', flashEmoji: '😲' },
  { emotion: 'fearful',   label: 'Anxious',    key: 'F', bg: '#6366F1', faceEmoji: '😨', flashEmoji: '😨' },
];

interface FlashState { glyph: string; label: string; bg: string; id: number }

const DETECTION_FLASH_COOLDOWN = 4000; // ms between detection-triggered flashes

export default function DemoPanel({
  onOverride, onClear, activeOverride, overrideSecondsLeft,
  detectedEmotion, detectionFlashKey,
}: DemoPanelProps) {
  const [flash, setFlash] = useState<FlashState | null>(null);
  const prevOverride = useRef<Emotion | null>(null);
  const flashId = useRef(0);
  const lastDetectionFlash = useRef(0);

  // Flash when demo override starts
  useEffect(() => {
    if (activeOverride && activeOverride !== prevOverride.current) {
      const entry = DEMO_EMOTIONS.find(e => e.emotion === activeOverride);
      if (entry) {
        flashId.current += 1;
        setFlash({ glyph: entry.flashEmoji, label: entry.label, bg: entry.bg, id: flashId.current });
        const t = setTimeout(() => setFlash(null), 5500);
        prevOverride.current = activeOverride;
        return () => clearTimeout(t);
      }
    }
    if (!activeOverride) prevOverride.current = null;
  }, [activeOverride]);

  // Flash when face detection changes emotion (with cooldown so it doesn't spam)
  useEffect(() => {
    if (detectionFlashKey === 0) return; // skip initial mount
    if (activeOverride) return;          // demo override takes priority
    const now = Date.now();
    if (now - lastDetectionFlash.current < DETECTION_FLASH_COOLDOWN) return;
    lastDetectionFlash.current = now;
    const entry = DEMO_EMOTIONS.find(e => e.emotion === detectedEmotion);
    if (entry) {
      flashId.current += 1;
      setFlash({ glyph: entry.flashEmoji, label: entry.label, bg: entry.bg, id: flashId.current });
      const t = setTimeout(() => setFlash(null), 5500);
      return () => clearTimeout(t);
    }
  }, [detectionFlashKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeEntry = DEMO_EMOTIONS.find(e => e.emotion === activeOverride);

  return (
    <>
      {/* ── Centre flash overlay ── */}
      <AnimatePresence>
        {flash && (
          <motion.div
            key={flash.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center gap-3"
          >
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{ width: 120 + i * 80, height: 120 + i * 80, border: `2px solid ${flash.bg}` }}
                initial={{ opacity: 0.7, scale: 0.5 }}
                animate={{ opacity: 0, scale: 2.4 }}
                transition={{ duration: 1.6, delay: i * 0.2, ease: 'easeOut' }}
              />
            ))}
            <motion.div
              initial={{ scale: 0.3, opacity: 0, rotate: -10 }}
              animate={{ scale: [0.3, 1.3, 1.05], opacity: [0, 1, 1], rotate: [-10, 4, 0] }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              style={{ fontSize: 110, lineHeight: 1, filter: 'drop-shadow(0 0 28px rgba(255,255,255,0.45))' }}
            >
              {flash.glyph}
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.3 }}
              className="text-white font-black text-lg"
              style={{ textShadow: '0 2px 16px rgba(0,0,0,0.7)' }}
            >
              {flash.label} detected
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Compact panel — bottom-right ── */}
      <div
        className="fixed bottom-6 right-6 z-50 overflow-hidden rounded-xl shadow-2xl"
        style={{
          background: 'rgba(8,8,18,0.92)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.09)',
          width: 152,
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-2.5 py-1.5"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
        >
          <div className="flex items-center gap-1">
            <Zap size={10} className="text-yellow-400" />
            <span className="text-white text-[10px] font-black uppercase tracking-widest">Demo</span>
          </div>
          {activeOverride && (
            <button
              onClick={onClear}
              title="Clear (ESC)"
              className="flex items-center gap-0.5 text-[9px] font-bold text-red-400/70 hover:text-red-400 transition-colors"
            >
              <X size={9} />ESC
            </button>
          )}
        </div>

        {/* Rows */}
        <div className="px-1 py-1 flex flex-col gap-px">
          {DEMO_EMOTIONS.map(({ emotion, label, key, bg, faceEmoji }) => {
            const isActive = activeOverride === emotion;
            return (
              <motion.button
                key={emotion}
                whileTap={{ scale: 0.96 }}
                onClick={() => onOverride(emotion)}
                className="flex items-center gap-1.5 w-full rounded-lg px-2 py-[5px] text-left transition-colors"
                style={{
                  background: isActive ? `${bg}22` : 'transparent',
                  border: `1px solid ${isActive ? bg + '55' : 'transparent'}`,
                }}
              >
                <span style={{ fontSize: 13, lineHeight: 1, width: 16, textAlign: 'center' }}>{faceEmoji}</span>
                <span
                  className="flex-1 text-[10px] font-bold leading-none"
                  style={{ color: isActive ? bg : 'rgba(255,255,255,0.80)' }}
                >
                  {label}
                </span>
                {isActive
                  ? <span className="text-[9px] font-black leading-none" style={{ color: bg }}>{overrideSecondsLeft}s</span>
                  : (
                    <kbd
                      className="flex items-center justify-center rounded text-[9px] font-black leading-none"
                      style={{
                        width: 15, height: 15,
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(255,255,255,0.10)',
                        color: 'rgba(255,255,255,0.38)',
                      }}
                    >
                      {key}
                    </kbd>
                  )
                }
              </motion.button>
            );
          })}
        </div>

        {/* Countdown bar */}
        <AnimatePresence>
          {activeOverride && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="overflow-hidden px-2 pb-1.5"
            >
              <div className="h-0.5 w-full rounded-full overflow-hidden bg-white/10">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: activeEntry?.bg }}
                  animate={{ width: `${(overrideSecondsLeft / 8) * 100}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
