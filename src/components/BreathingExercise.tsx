'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, Play, Square } from 'lucide-react';
import { Emotion, MoodConfig } from '@/types';

interface BreathingExerciseProps {
  emotion: Emotion;
  moodConfig: MoodConfig;
  autoTrigger?: boolean;
}

type BreathPhase = 'idle' | 'inhale' | 'hold' | 'exhale' | 'rest';

const PATTERN = {
  inhale: 4000,
  hold: 2000,
  exhale: 6000,
  rest: 1000,
};

const phaseText: Record<BreathPhase, string> = {
  idle: 'Ready',
  inhale: 'Breathe In',
  hold: 'Hold',
  exhale: 'Breathe Out',
  rest: 'Rest',
};

export default function BreathingExercise({ emotion, moodConfig, autoTrigger }: BreathingExerciseProps) {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>('idle');
  const [cycles, setCycles] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [targetSeconds] = useState(60);

  const phaseTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTime = useRef<number>(0);

  const clearTimers = useCallback(() => {
    if (phaseTimeout.current) clearTimeout(phaseTimeout.current);
    if (countdownInterval.current) clearInterval(countdownInterval.current);
  }, []);

  const runPhase = useCallback(
    (p: BreathPhase, onDone: () => void) => {
      if (!isActive && p !== 'inhale') return;
      const duration = PATTERN[p as keyof typeof PATTERN] ?? 1000;
      setPhase(p);
      setTimeLeft(Math.ceil(duration / 1000));

      countdownInterval.current = setInterval(() => {
        setTimeLeft(prev => Math.max(0, prev - 1));
      }, 1000);

      phaseTimeout.current = setTimeout(() => {
        if (countdownInterval.current) clearInterval(countdownInterval.current);
        onDone();
      }, duration);
    },
    [isActive]
  );

  const runCycle = useCallback(() => {
    const now = Date.now();
    setTotalSeconds(Math.floor((now - startTime.current) / 1000));
    if (Date.now() - startTime.current >= targetSeconds * 1000) {
      setIsActive(false);
      setPhase('idle');
      setCycles(prev => prev + 1);
      return;
    }
    runPhase('inhale', () =>
      runPhase('hold', () =>
        runPhase('exhale', () =>
          runPhase('rest', () => {
            setCycles(prev => prev + 1);
            runCycle();
          })
        )
      )
    );
  }, [runPhase, targetSeconds]);

  const start = useCallback(() => {
    setIsActive(true);
    setCycles(0);
    setTotalSeconds(0);
    startTime.current = Date.now();
  }, []);

  useEffect(() => {
    if (isActive) runCycle();
    return clearTimers;
  }, [isActive]);

  const stop = useCallback(() => {
    clearTimers();
    setIsActive(false);
    setPhase('idle');
  }, [clearTimers]);

  useEffect(() => {
    if (autoTrigger && (emotion === 'angry' || emotion === 'fearful') && !isActive) {
      setTimeout(start, 500);
    }
  }, [autoTrigger, emotion]);

  const circleScale = {
    idle: 1,
    inhale: 1.6,
    hold: 1.6,
    exhale: 1,
    rest: 1,
  }[phase];

  const phaseDuration = {
    idle: 0,
    inhale: PATTERN.inhale / 1000,
    hold: PATTERN.hold / 1000,
    exhale: PATTERN.exhale / 1000,
    rest: PATTERN.rest / 1000,
  }[phase];

  return (
    <div className="mood-card rounded-[8px] p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="mood-icon-tile w-8 h-8 rounded-[8px] flex items-center justify-center">
            <Wind size={15} style={{ color: moodConfig.textAccent }} />
          </div>
          <h3 className="mood-title font-black text-sm">Breathing Exercise</h3>
        </div>
        {isActive && (
          <span className="mood-muted text-xs font-bold">
            {Math.round(((Date.now() - startTime.current) / targetSeconds / 1000) * 100)}% done
          </span>
        )}
      </div>

      <div className="flex flex-col items-center justify-center py-6">
        <div className="relative flex items-center justify-center w-36 h-36 mb-6">
          {isActive && (
            <>
              <motion.div
                className="absolute inset-0 rounded-full"
                animate={{ scale: circleScale + 0.15, opacity: [0.18, 0.38, 0.18] }}
                transition={{ duration: phaseDuration, ease: phase === 'inhale' ? 'easeIn' : phase === 'exhale' ? 'easeOut' : 'linear' }}
                style={{ background: `${moodConfig.primaryColor}22`, border: `1px solid ${moodConfig.borderColor}` }}
              />
              <motion.div
                className="absolute inset-0 rounded-full"
                animate={{ scale: circleScale + 0.05 }}
                transition={{ duration: phaseDuration, ease: phase === 'inhale' ? 'easeIn' : phase === 'exhale' ? 'easeOut' : 'linear' }}
                style={{ background: `${moodConfig.accentColor}22` }}
              />
            </>
          )}

          <motion.div
            className="w-28 h-28 rounded-full flex items-center justify-center"
            animate={{ scale: circleScale }}
            transition={{
              duration: phaseDuration,
              ease: phase === 'inhale' ? 'easeIn' : phase === 'exhale' ? 'easeOut' : 'linear',
            }}
            style={{
              background: `linear-gradient(135deg, ${moodConfig.primaryColor}72, ${moodConfig.accentColor}72)`,
              border: `2px solid ${moodConfig.borderColor}`,
              boxShadow: isActive ? `0 0 32px ${moodConfig.primaryColor}55` : `0 12px 30px ${moodConfig.primaryColor}22`,
            }}
          >
            <div className="text-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={phase}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-white font-black text-sm"
                >
                  {phaseText[phase]}
                </motion.p>
              </AnimatePresence>
              {isActive && (
                <p className="text-white/80 text-2xl font-black mt-1">{timeLeft}</p>
              )}
            </div>
          </motion.div>
        </div>

        <div className="flex gap-3 mb-5">
          {(['inhale', 'hold', 'exhale'] as BreathPhase[]).map(p => (
            <div
              key={p}
              className={`px-2.5 py-1 rounded-[8px] text-xs font-bold transition-all ${phase === p ? 'mood-chip' : 'mood-subtle'}`}
              style={phase === p ? undefined : { border: '1px solid transparent' }}
            >
              {p === 'inhale' ? '4s In' : p === 'hold' ? '2s Hold' : '6s Out'}
            </div>
          ))}
        </div>

        {cycles > 0 && (
          <div className="flex gap-4 mb-4">
            <div className="text-center">
              <p className="mood-stat-number mood-title text-2xl font-black">{cycles}</p>
              <p className="mood-subtle text-xs">cycles</p>
            </div>
            <div className="text-center">
              <p className="mood-stat-number text-2xl font-black" style={{ color: moodConfig.textAccent }}>{totalSeconds}s</p>
              <p className="mood-subtle text-xs">elapsed</p>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          {!isActive ? (
            <button
              onClick={start}
              className="mood-primary-action flex items-center gap-2 px-6 py-2.5 rounded-[8px] text-sm font-black transition-all hover:scale-105"
            >
              <Play size={14} fill="white" />
              Start Breathing
            </button>
          ) : (
            <button
              onClick={stop}
              className="flex items-center gap-2 px-4 py-2.5 rounded-[8px] text-sm font-black text-white bg-red-500/20 border border-red-500/30 hover:bg-red-500/30 transition-all"
            >
              <Square size={14} />
              Stop
            </button>
          )}
        </div>
      </div>

      {(emotion === 'angry' || emotion === 'fearful') && !isActive && (
        <div className="mood-inset rounded-[8px] p-3 text-center text-xs">
          <p className="mood-accent font-bold">
            Breathing can help lower {emotion === 'angry' ? 'stress' : 'anxiety'}. Try one slow round.
          </p>
        </div>
      )}
    </div>
  );
}
