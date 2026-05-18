'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX, Music, Zap } from 'lucide-react';
import { Emotion, MoodConfig } from '@/types';
import { AmbientAudioEngine, trackInfo } from '@/lib/audioEngine';

type TrackType = 'calm' | 'rain' | 'upbeat' | 'focus';

interface MusicPlayerProps {
  emotion: Emotion;
  moodConfig: MoodConfig;
}

const tracks: TrackType[] = ['calm', 'rain', 'upbeat', 'focus'];
const trackEmoji: Record<TrackType, string> = {
  calm: '\u{1F319}',
  rain: '\u{1F327}',
  upbeat: '\u{2600}',
  focus: '\u{1F3AF}',
};

export default function MusicPlayer({ emotion, moodConfig }: MusicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [currentTrack, setCurrentTrack] = useState<TrackType>('calm');
  const [autoMode, setAutoMode] = useState(true);
  const engineRef = useRef<AmbientAudioEngine | null>(null);

  useEffect(() => {
    engineRef.current = new AmbientAudioEngine();
    return () => { engineRef.current?.stop(); };
  }, []);

  useEffect(() => {
    if (autoMode) {
      const moodTrack = moodConfig.musicTrack as TrackType;
      setCurrentTrack(moodTrack);
      if (isPlaying && engineRef.current) {
        engineRef.current.play(moodTrack, volume);
      }
    }
  }, [emotion, autoMode, moodConfig.musicTrack]);

  const handlePlayPause = useCallback(async () => {
    if (!engineRef.current) return;
    if (isPlaying) {
      engineRef.current.stop();
      setIsPlaying(false);
    } else {
      await engineRef.current.play(currentTrack, volume);
      setIsPlaying(true);
    }
  }, [isPlaying, currentTrack, volume]);

  const handleTrackChange = useCallback(async (track: TrackType) => {
    setCurrentTrack(track);
    setAutoMode(false);
    if (isPlaying && engineRef.current) {
      await engineRef.current.play(track, volume);
    }
  }, [isPlaying, volume]);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    engineRef.current?.setVolume(v);
  }, []);

  const info = trackInfo[currentTrack];

  return (
    <div className="mood-card rounded-[8px] p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="mood-icon-tile w-8 h-8 rounded-[8px] flex items-center justify-center">
            <Music size={15} style={{ color: moodConfig.textAccent }} />
          </div>
          <h3 className="mood-title font-black text-sm">Ambient Player</h3>
        </div>
        <button
          onClick={() => setAutoMode(!autoMode)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-xs font-black ${
            autoMode ? 'mood-chip' : 'mood-soft-button'
          }`}
        >
          <Zap size={11} />
          Auto
        </button>
      </div>

      <div className="mood-inset relative rounded-[8px] p-4 mb-4 overflow-hidden">
        <AnimatePresence>
          {isPlaying && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-end gap-0.5 h-8">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1 rounded-full"
                  style={{ background: moodConfig.primaryColor }}
                  animate={{ height: ['20%', `${30 + Math.random() * 70}%`, '20%'] }}
                  transition={{ duration: 0.4 + i * 0.1, repeat: Infinity, ease: 'easeInOut' }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-3 pr-12">
          <span className="text-2xl">{trackEmoji[currentTrack]}</span>
          <div>
            <p className="mood-title font-black text-sm">{info.name}</p>
            <p className="mood-muted text-xs">{info.description}</p>
            {autoMode && (
              <p className="mood-accent text-xs font-bold mt-0.5">
                Auto-matched to {moodConfig.label}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5 mb-4">
        {tracks.map(track => (
          <button
            key={track}
            onClick={() => handleTrackChange(track)}
            className={`py-1.5 rounded-[8px] text-xs font-bold transition-all ${
              currentTrack === track ? 'mood-chip' : 'mood-soft-button'
            }`}
          >
            <div className="text-base">{trackEmoji[track]}</div>
            <div className="text-[10px] mt-0.5 capitalize">{track}</div>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handlePlayPause}
          className="mood-primary-action w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all hover:scale-105"
          aria-label={isPlaying ? 'Pause ambient audio' : 'Play ambient audio'}
        >
          {isPlaying ? <Pause size={16} fill="white" /> : <Play size={16} fill="white" />}
        </button>

        <div className="flex items-center gap-2 flex-1">
          {volume === 0 ? (
            <VolumeX size={14} className="mood-subtle shrink-0" />
          ) : (
            <Volume2 size={14} className="mood-subtle shrink-0" />
          )}
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={handleVolumeChange}
            className="flex-1 h-1.5 appearance-none rounded-full outline-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, ${moodConfig.primaryColor} 0%, ${moodConfig.primaryColor} ${volume * 100}%, ${moodConfig.insetColor} ${volume * 100}%, ${moodConfig.insetColor} 100%)`,
            }}
          />
          <span className="mood-subtle text-xs w-7 text-right">{Math.round(volume * 100)}%</span>
        </div>
      </div>

      <p className="mood-subtle text-xs mt-3 text-center">
        Generative ambient audio - works offline
      </p>
    </div>
  );
}
