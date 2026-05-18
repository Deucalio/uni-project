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

  // Auto-switch track based on mood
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
    <div
      className="rounded-2xl p-5 border"
      style={{ borderColor: moodConfig.borderColor, background: moodConfig.glassColor, backdropFilter: 'blur(12px)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${moodConfig.primaryColor}25` }}
          >
            <Music size={15} style={{ color: moodConfig.textAccent }} />
          </div>
          <h3 className="font-semibold text-white text-sm">Ambient Player</h3>
        </div>
        <button
          onClick={() => setAutoMode(!autoMode)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
            autoMode
              ? 'text-white border border-violet-500/50 bg-violet-500/20'
              : 'text-white/40 border border-white/10'
          }`}
        >
          <Zap size={11} />
          Auto
        </button>
      </div>

      {/* Now playing */}
      <div
        className="relative rounded-xl p-4 mb-4 overflow-hidden"
        style={{ background: `${moodConfig.primaryColor}15`, border: `1px solid ${moodConfig.borderColor}` }}
      >
        {/* Animated equalizer bars */}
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

        <div className="flex items-center gap-3">
          <span className="text-2xl">{info.emoji}</span>
          <div>
            <p className="text-white font-semibold text-sm">{info.name}</p>
            <p className="text-white/50 text-xs">{info.description}</p>
            {autoMode && (
              <p className="text-xs mt-0.5" style={{ color: moodConfig.textAccent }}>
                Auto-matched to {moodConfig.label}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Track selector */}
      <div className="grid grid-cols-4 gap-1.5 mb-4">
        {tracks.map(track => (
          <button
            key={track}
            onClick={() => handleTrackChange(track)}
            className={`py-1.5 rounded-lg text-xs font-medium transition-all ${
              currentTrack === track
                ? 'text-white'
                : 'text-white/40 hover:text-white/70'
            }`}
            style={
              currentTrack === track
                ? { background: `${moodConfig.primaryColor}30`, border: `1px solid ${moodConfig.borderColor}` }
                : { border: '1px solid rgba(255,255,255,0.08)' }
            }
          >
            <div className="text-base">{trackInfo[track].emoji}</div>
            <div className="text-[10px] mt-0.5 capitalize">{track}</div>
          </button>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={handlePlayPause}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold transition-all hover:scale-105"
          style={{ background: `linear-gradient(135deg, ${moodConfig.primaryColor}, ${moodConfig.accentColor})` }}
        >
          {isPlaying ? <Pause size={16} fill="white" /> : <Play size={16} fill="white" />}
        </button>

        <div className="flex items-center gap-2 flex-1">
          {volume === 0 ? (
            <VolumeX size={14} className="text-white/40 shrink-0" />
          ) : (
            <Volume2 size={14} className="text-white/40 shrink-0" />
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
              background: `linear-gradient(to right, ${moodConfig.primaryColor} 0%, ${moodConfig.primaryColor} ${volume * 100}%, rgba(255,255,255,0.1) ${volume * 100}%, rgba(255,255,255,0.1) 100%)`,
            }}
          />
          <span className="text-xs text-white/30 w-7 text-right">{Math.round(volume * 100)}%</span>
        </div>
      </div>

      <p className="text-xs text-white/25 mt-3 text-center">
        Generative ambient audio · Works offline · No files needed
      </p>
    </div>
  );
}
