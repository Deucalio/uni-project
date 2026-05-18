'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CameraOff, Loader2, AlertTriangle, ScanFace } from 'lucide-react';
import { Emotion, EmotionScore, MoodConfig } from '@/types';
import { useEmotionDetection } from '@/hooks/useEmotionDetection';

interface WebcamDetectorProps {
  onEmotionChange: (emotion: Emotion) => void;
  moodConfig: MoodConfig;
}

const emotionBarColors: Record<Emotion, string> = {
  happy: '#F59E0B',
  sad: '#3B82F6',
  angry: '#EF4444',
  neutral: '#6B7280',
  surprised: '#8B5CF6',
  fearful: '#6366F1',
};

export default function WebcamDetector({ onEmotionChange, moodConfig }: WebcamDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);

  const {
    isLoaded, isLoading, loadProgress, loadError,
    detectedEmotion, emotionScores, faceDetected,
    loadModels, startDetection, stopDetection,
  } = useEmotionDetection();

  // Propagate emotion changes
  useEffect(() => {
    onEmotionChange(detectedEmotion);
  }, [detectedEmotion, onEmotionChange]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      });
      setHasPermission(true);
      setStreamError(null);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraOn(true);
          if (isLoaded && videoRef.current && canvasRef.current) {
            startDetection(videoRef.current, canvasRef.current);
          }
        };
      }
    } catch (err: any) {
      setHasPermission(false);
      setStreamError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access in your browser.'
          : 'Could not access camera. Please check your device.'
      );
    }
  }, [isLoaded, startDetection]);

  // Auto-start detection when models loaded & camera is on
  useEffect(() => {
    if (isLoaded && cameraOn && videoRef.current && canvasRef.current) {
      startDetection(videoRef.current, canvasRef.current);
    }
  }, [isLoaded, cameraOn, startDetection]);

  const stopCamera = useCallback(() => {
    stopDetection();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraOn(false);
  }, [stopDetection]);

  // Load models on mount
  useEffect(() => { loadModels(); }, [loadModels]);

  useEffect(() => () => { stopCamera(); }, []);

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Camera feed card */}
      <div
        className="mood-card relative rounded-[8px] overflow-hidden"
      >
        <div className="aspect-video relative" style={{ background: moodConfig.cardStrongColor }}>
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            autoPlay
            muted
            playsInline
            style={{ display: cameraOn ? 'block' : 'none' }}
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            style={{ display: cameraOn ? 'block' : 'none' }}
          />

          {/* Overlay when camera is off */}
          <AnimatePresence>
            {!cameraOn && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center p-6"
              >
                {streamError || loadError ? (
                  <>
                    <AlertTriangle className="text-red-400" size={40} />
                    <p className="text-red-300 text-sm max-w-xs">{streamError || loadError}</p>
                  </>
                ) : isLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={40} style={{ color: moodConfig.primaryColor }} />
                    <div className="w-48">
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: moodConfig.insetColor }}>
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: `linear-gradient(90deg, ${moodConfig.primaryColor}, ${moodConfig.accentColor})` }}
                          animate={{ width: `${loadProgress}%` }}
                        />
                      </div>
                      <p className="mood-muted text-xs mt-2">Loading AI models... {loadProgress}%</p>
                    </div>
                  </>
                ) : (
                  <>
                    <ScanFace size={48} style={{ color: moodConfig.textAccent }} />
                    <p className="mood-muted text-sm">Camera is off</p>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Face detected indicator */}
          {cameraOn && (
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <motion.div
                animate={{ scale: faceDetected ? [1, 1.3, 1] : 1 }}
                transition={{ duration: 1, repeat: faceDetected ? Infinity : 0 }}
                className={`w-2.5 h-2.5 rounded-full ${faceDetected ? 'bg-emerald-400' : 'bg-red-400'}`}
              />
              <span className="text-xs text-white/70">{faceDetected ? 'Face detected' : 'No face'}</span>
            </div>
          )}

          {/* Detected emotion badge */}
          <AnimatePresence mode="wait">
            {cameraOn && faceDetected && (
              <motion.div
                key={detectedEmotion}
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute bottom-3 left-3 px-3 py-1.5 rounded-[8px] backdrop-blur-md bg-black/50 border border-white/20"
              >
                <span className="text-sm font-semibold text-white flex items-center gap-2">
                  <span className="text-lg">{moodConfig.emoji}</span>
                  {moodConfig.label}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Camera controls */}
        <div className="p-3 flex gap-2">
          {!cameraOn ? (
            <button
              onClick={startCamera}
              disabled={isLoading}
              className="mood-primary-action flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] font-black text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Camera size={16} />
              {isLoading ? 'Loading Models...' : 'Start Camera'}
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] font-black text-sm text-white bg-red-500/20 border border-red-500/40 hover:bg-red-500/30 transition-all"
            >
              <CameraOff size={16} />
              Stop Camera
            </button>
          )}
        </div>
      </div>

      {/* Emotion confidence bars */}
      <div
        className="mood-card rounded-[8px] p-4"
      >
        <h3 className="mood-subtle text-xs font-black uppercase mb-3">
          Emotion Analysis
        </h3>
        <div className="flex flex-col gap-2">
          {emotionScores.length > 0 ? (
            emotionScores.slice(0, 6).map(({ emotion, confidence }) => (
              <div key={emotion} className="flex items-center gap-2">
                <span className="mood-muted w-20 text-xs font-bold capitalize">{emotion}</span>
                <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: moodConfig.insetColor }}>
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${confidence * 100}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    style={{ backgroundColor: emotionBarColors[emotion] || '#8B5CF6' }}
                  />
                </div>
                <span className="mood-subtle w-10 text-xs text-right">
                  {Math.round(confidence * 100)}%
                </span>
              </div>
            ))
          ) : (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2 animate-pulse">
                <div className="w-20 h-2.5 rounded" style={{ background: moodConfig.insetColor }} />
                <div className="flex-1 h-2 rounded-full" style={{ background: moodConfig.insetColor }} />
                <div className="w-10 h-2.5 rounded" style={{ background: moodConfig.insetColor }} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
