'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Activity } from 'lucide-react';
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

interface MainAppProps {
  onBack: () => void;
}

export default function MainApp({ onBack }: MainAppProps) {
  const [emotion, setEmotion] = useState<Emotion>('neutral');
  const [prevEmotion, setPrevEmotion] = useState<Emotion>('neutral');
  const [emergencyMode, setEmergencyMode] = useState(false);
  const { addMoodEntry } = useMoodHistory();

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastRecordedRef = useRef<Emotion | null>(null);
  const recordInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleEmotionChange = useCallback((newEmotion: Emotion) => {
    setEmotion(prev => {
      if (prev !== newEmotion) setPrevEmotion(prev);
      return newEmotion;
    });
  }, []);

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

  const moodConfig = getMoodConfig(emergencyMode ? 'neutral' : emotion);
  const activeEmotion = emergencyMode ? 'neutral' : emotion;

  return (
    <div className="min-h-screen relative overflow-x-hidden" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* Dynamic animated background */}
      <motion.div
        className="fixed inset-0 -z-10"
        animate={{ background: moodConfig.gradient }}
        transition={{ duration: 1.5, ease: 'easeInOut' }}
      />

      {/* Background particles */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        {Array.from({ length: 15 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full opacity-30"
            style={{
              background: moodConfig.particleColor,
              left: `${(i * 6.67) % 100}%`,
              top: `${(i * 7.13) % 100}%`,
            }}
            animate={{
              y: [0, -25, 0],
              x: [0, (i % 3 - 1) * 10, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{ duration: 4 + (i % 3), repeat: Infinity, delay: i * 0.4, ease: 'easeInOut' }}
          />
        ))}
      </div>

      {/* Top navigation bar */}
      <div
        className="sticky top-0 z-40 border-b"
        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(20px)', borderColor: moodConfig.borderColor }}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/10 transition-all border border-white/10"
            >
              <ArrowLeft size={14} />
              Back
            </button>
            <div className="h-5 w-px bg-white/10" />
            <span className="font-black text-lg tracking-tighter">
              <span style={{ color: moodConfig.textAccent }}>Mood</span>
              <span className="text-white">Sync</span>
            </span>
          </div>

          {/* Current mood indicator */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeEmotion}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border"
              style={{ background: moodConfig.glassColor, borderColor: moodConfig.borderColor, backdropFilter: 'blur(8px)' }}
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2 h-2 rounded-full"
                style={{ background: moodConfig.primaryColor }}
              />
              <span className="text-lg">{moodConfig.emoji}</span>
              <span className="text-white font-semibold text-sm">{moodConfig.label}</span>
              <div className="flex items-center gap-1 text-white/40">
                <Activity size={11} />
                <span className="text-xs">Live</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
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
      <EmergencyCalm onActivate={handleEmergencyActivate} />
    </div>
  );
}
