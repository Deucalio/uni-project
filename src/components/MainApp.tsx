'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Activity, Sparkles, Zap } from 'lucide-react';
import Pusher from 'pusher-js';
import { Emotion } from '@/types';
import { getMoodConfig } from '@/lib/moodConfig';
import { useMoodHistory } from '@/hooks/useMoodHistory';
import WebcamDetector from './WebcamDetector';
import QuoteSystem from './QuoteSystem';
import MusicPlayer from './MusicPlayer';
import BreathingExercise from './BreathingExercise';
import JokeSection from './JokeSection';
import MoodDashboard from './MoodDashboard';
import EmergencyCalm from './EmergencyCalm';
import DemoPanel from './DemoPanel';

interface MainAppProps {
  onBack: () => void;
}

export default function MainApp({ onBack }: MainAppProps) {
  const [emotion, setEmotion] = useState<Emotion>('neutral');
  const [prevEmotion, setPrevEmotion] = useState<Emotion>('neutral');
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [demoOverride, setDemoOverride] = useState<Emotion | null>(null);
  const [demoSecondsLeft, setDemoSecondsLeft] = useState(0);
  const [detectionFlashKey, setDetectionFlashKey] = useState(0);
  const { addMoodEntry } = useMoodHistory();

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastRecordedRef = useRef<Emotion | null>(null);
  const recordInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const demoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const demoClearRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleEmotionChange = useCallback((newEmotion: Emotion) => {
    setEmotion(prev => {
      if (prev !== newEmotion) {
        setPrevEmotion(prev);
        setDetectionFlashKey(k => k + 1);
      }
      return newEmotion;
    });
  }, []);

  const clearDemo = useCallback(() => {
    if (demoTimerRef.current) clearInterval(demoTimerRef.current);
    if (demoClearRef.current) clearTimeout(demoClearRef.current);
    setDemoOverride(null);
    setDemoSecondsLeft(0);
  }, []);

  const triggerDemo = useCallback((emotion: Emotion, durationMs = 8000) => {
    clearDemo();
    setDemoOverride(emotion);
    const secs = Math.round(durationMs / 1000);
    setDemoSecondsLeft(secs);
    demoTimerRef.current = setInterval(() => {
      setDemoSecondsLeft(prev => {
        if (prev <= 1) { clearDemo(); return 0; }
        return prev - 1;
      });
    }, 1000);
    demoClearRef.current = setTimeout(clearDemo, durationMs);
  }, [clearDemo]);

  // Keyboard shortcuts for demo mode
  useEffect(() => {
    const KEYS: Record<string, Emotion> = {
      v: 'happy', s: 'sad', a: 'angry', n: 'neutral', z: 'surprised', f: 'fearful',
    };
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') { clearDemo(); return; }
      const mapped = KEYS[e.key.toLowerCase()];
      if (mapped) triggerDemo(mapped);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [triggerDemo, clearDemo]);

  // Pusher — listen for admin remote overrides
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;
    if (!key || !cluster) return;

    const pusher = new Pusher(key, { cluster });
    const channel = pusher.subscribe('vibecheck');
    channel.bind('admin-override', (data: { emotion: Emotion; durationMs: number }) => {
      if (data?.emotion) triggerDemo(data.emotion, data.durationMs ?? 8000);
    });
    return () => {
      channel.unbind_all();
      pusher.unsubscribe('vibecheck');
      pusher.disconnect();
    };
  }, [triggerDemo]);

  // Record mood to history every 10 seconds (not every detection)
  useEffect(() => {
    recordInterval.current = setInterval(() => {
      if (emotion !== lastRecordedRef.current) {
        addMoodEntry(emotion);
        lastRecordedRef.current = emotion;
      }
    }, 10000);
    return () => { if (recordInterval.current) clearInterval(recordInterval.current); };
  }, [emotion, addMoodEntry]);

  const handleEmergencyActivate = useCallback(() => {
    setEmergencyMode(true);
    handleEmotionChange('neutral');
  }, [handleEmotionChange]);

  // Priority: emergency > demo override > detected
  const activeEmotion: Emotion = emergencyMode ? 'neutral' : (demoOverride ?? emotion);
  const moodConfig = getMoodConfig(activeEmotion);
  const themeStyle = {
    '--mood-primary': moodConfig.primaryColor,
    '--mood-secondary': moodConfig.secondaryColor,
    '--mood-accent': moodConfig.accentColor,
    '--mood-card': moodConfig.cardColor,
    '--mood-card-strong': moodConfig.cardStrongColor,
    '--mood-inset': moodConfig.insetColor,
    '--mood-border': moodConfig.borderColor,
    '--mood-text': moodConfig.textColor,
    '--mood-muted': moodConfig.mutedTextColor,
    '--mood-subtle': moodConfig.subtleTextColor,
    '--mood-accent-text': moodConfig.textAccent,
    '--mood-button-text': moodConfig.buttonTextColor,
    '--mood-nav': moodConfig.navColor,
    '--mood-shadow': moodConfig.shadowColor,
    '--mood-pattern': moodConfig.patternColor,
  } as CSSProperties;

  return (
    <div className="mood-app min-h-screen relative overflow-x-hidden" style={themeStyle}>
      {/* Dynamic animated background */}
      <motion.div
        className="fixed inset-0 -z-30"
        animate={{ background: moodConfig.gradient }}
        transition={{ duration: 1.5, ease: 'easeInOut' }}
      />
      <div className="mood-pattern-layer fixed inset-0 -z-20 pointer-events-none" />
      <div className="mood-noise-layer fixed inset-0 -z-20 pointer-events-none" />

      {/* Mood confetti */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        {Array.from({ length: 22 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute opacity-40"
            style={{
              width: i % 4 === 0 ? 10 : 5,
              height: i % 4 === 0 ? 3 : 5,
              borderRadius: i % 4 === 0 ? 2 : 999,
              background: i % 3 === 0 ? moodConfig.accentColor : i % 3 === 1 ? moodConfig.primaryColor : moodConfig.particleColor,
              left: `${(i * 6.67) % 100}%`,
              top: `${(i * 7.13) % 100}%`,
            }}
            animate={{
              y: [0, -28, 0],
              x: [0, (i % 3 - 1) * 14, 0],
              rotate: [0, i % 2 === 0 ? 18 : -18, 0],
              opacity: [0.16, 0.48, 0.16],
            }}
            transition={{ duration: 4 + (i % 3), repeat: Infinity, delay: i * 0.4, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {/* Top navigation bar */}
      <div
        className="sticky top-0 z-40 border-b"
        style={{ background: moodConfig.navColor, backdropFilter: 'blur(22px) saturate(1.2)', borderColor: moodConfig.borderColor }}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="mood-soft-button flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-sm font-bold"
            >
              <ArrowLeft size={14} />
              Back
            </button>
            <div className="h-5 w-px" style={{ background: moodConfig.borderColor }} />
            <span className="mood-display text-lg font-black">
              <span className="mood-gradient-text">VibeCheck</span>
              <span className="mood-title"> AI</span>
            </span>
          </div>

          {/* Current mood indicator */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeEmotion}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="mood-card-strong flex items-center gap-2 px-3 py-1.5 rounded-[8px] border"
              style={{ borderColor: moodConfig.borderColor, backdropFilter: 'blur(8px)' }}
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 rounded-full"
                style={{ background: moodConfig.primaryColor }}
              />
              <span className="text-lg">{moodConfig.emoji}</span>
              <span className="mood-title font-bold text-sm">{moodConfig.label}</span>
              {demoOverride ? (
                <div className="flex items-center gap-1 text-yellow-400">
                  <Zap size={11} />
                  <span className="text-xs font-bold">Demo {demoSecondsLeft}s</span>
                </div>
              ) : (
                <div className="mood-subtle flex items-center gap-1">
                  <Activity size={11} />
                  <span className="text-xs">Live</span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <motion.section
          key={`${activeEmotion}-hero`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mood-card relative overflow-hidden rounded-[8px] p-4 md:p-5 mb-5"
        >
          <div
            className="absolute inset-x-0 top-0 h-1"
            style={{ background: `linear-gradient(90deg, ${moodConfig.primaryColor}, ${moodConfig.secondaryColor}, ${moodConfig.accentColor})` }}
          />
          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start gap-4">
              <motion.div
                key={moodConfig.emoji}
                initial={{ rotate: -8, scale: 0.9 }}
                animate={{ rotate: 0, scale: 1 }}
                className="mood-icon-tile flex h-14 w-14 shrink-0 items-center justify-center rounded-[8px] text-3xl"
              >
                {moodConfig.emoji}
              </motion.div>
              <div>
                <div className="mood-subtle mb-1 flex items-center gap-1.5 text-xs font-black uppercase">
                  <Sparkles size={13} />
                  <span>Current Mood</span>
                </div>
                <h1 className="mood-display mood-title text-2xl font-black md:text-4xl">
                  {moodConfig.headline}
                </h1>
                <p className="mood-muted mt-1 max-w-2xl text-sm md:text-base">
                  {moodConfig.subline}
                </p>
              </div>
            </div>
            <div className="mood-inset flex items-center justify-between gap-4 rounded-[8px] px-4 py-3 md:min-w-52">
              <div>
                <p className="mood-subtle text-[10px] font-black uppercase">Detected</p>
                <p className="mood-title text-sm font-black">{moodConfig.label}</p>
              </div>
              <motion.div
                animate={{ scale: activeEmotion === 'happy' ? [1, 1.14, 1] : [1, 1.06, 1] }}
                transition={{ duration: activeEmotion === 'happy' ? 1.6 : 2.4, repeat: Infinity }}
                className="h-3 w-3 rounded-full"
                style={{ background: moodConfig.primaryColor, boxShadow: `0 0 18px ${moodConfig.primaryColor}` }}
              />
            </div>
          </div>
        </motion.section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

          {/* LEFT: Webcam + emotion analysis */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <WebcamDetector
              onEmotionChange={handleEmotionChange}
              moodConfig={moodConfig}
            />
          </div>

          {/* RIGHT: Feature panels */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Quote System */}
            <QuoteSystem emotion={activeEmotion} moodConfig={moodConfig} />

            {/* Music Player */}
            <MusicPlayer emotion={activeEmotion} moodConfig={moodConfig} />

            {/* Breathing Exercise */}
            <BreathingExercise
              emotion={activeEmotion}
              moodConfig={moodConfig}
              autoTrigger={emergencyMode}
            />

            {/* Joke / Meme section */}
            <JokeSection emotion={activeEmotion} moodConfig={moodConfig} />

            {/* Mood Dashboard */}
            <div className="md:col-span-2">
              <MoodDashboard currentEmotion={activeEmotion} moodConfig={moodConfig} />
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Calm button */}
      <EmergencyCalm onActivate={handleEmergencyActivate} moodConfig={moodConfig} />

      {/* Demo Mode panel */}
      <DemoPanel
        onOverride={triggerDemo}
        onClear={clearDemo}
        activeOverride={demoOverride}
        overrideSecondsLeft={demoSecondsLeft}
        detectedEmotion={emotion}
        detectionFlashKey={detectionFlashKey}
      />
    </div>
  );
}
