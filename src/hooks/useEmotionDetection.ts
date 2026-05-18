'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Emotion, EmotionScore } from '@/types';

const DETECTION_INTERVAL = 1200;
// Rolling window: last N raw emotion labels used for temporal majority vote
const EMOTION_BUFFER_SIZE = 5;
// Non-neutral emotions are multiplied by this before the sort so they beat neutral more easily
const NON_NEUTRAL_BOOST = 1.8;

type FaceApiModule = typeof import('face-api.js');

export const useEmotionDetection = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [detectedEmotion, setDetectedEmotion] = useState<Emotion>('neutral');
  const [emotionScores, setEmotionScores] = useState<EmotionScore[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);

  const faceApiRef = useRef<FaceApiModule | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Circular buffer of recent raw top-emotions for temporal smoothing
  const emotionBuffer = useRef<Emotion[]>([]);

  const loadModels = useCallback(async () => {
    if (isLoaded || isLoading) return;
    setIsLoading(true);
    setLoadError(null);
    setLoadProgress(10);

    try {
      const faceapi = await import('face-api.js');
      faceApiRef.current = faceapi;
      setLoadProgress(30);

      const MODEL_URL = '/models';
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      setLoadProgress(65);
      // Model file is named face_expression_model-* on the CDN (not face_expression_recognition_model-*)
      await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
      setLoadProgress(100);

      setIsLoaded(true);
    } catch (err) {
      console.error('Model load error:', err);
      setLoadError(
        'Could not load AI models. Make sure model files are in /public/models/. Run setup-models.ps1 to download them.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [isLoaded, isLoading]);

  const detectOnce = useCallback(async () => {
    const faceapi = faceApiRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!faceapi || !video || !canvas || video.readyState < 2) return;

    try {
      const detection = await faceapi
        .detectSingleFace(
          video,
          // inputSize 224: smaller input tolerates low-res/noisy cameras better.
          // scoreThreshold 0.2: accept faces the model is less certain about.
          new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.2 })
        )
        .withFaceExpressions();

      if (!detection) {
        setFaceDetected(false);
        return;
      }
      setFaceDetected(true);

      const expressions = detection.expressions as unknown as Record<string, number>;

      // Boost non-neutral emotions so they beat neutral even at lower raw confidence.
      // This compensates for poor lighting / low-quality webcams that compress everything
      // toward "neutral" in the probability distribution.
      const scored: EmotionScore[] = Object.entries(expressions)
        .filter(([k]) => k !== 'disgusted')
        .map(([emotion, confidence]) => ({
          emotion: emotion as Emotion,
          // Apply boost only for display sorting; keep raw value for the bars
          confidence,
          boosted: emotion === 'neutral' ? confidence : confidence * NON_NEUTRAL_BOOST,
        }))
        .sort((a, b) => (b as any).boosted - (a as any).boosted)
        .map(({ emotion, confidence }) => ({ emotion, confidence }));

      setEmotionScores(scored);

      // Temporal smoothing: push the frame-level winner into a rolling buffer,
      // then report the majority emotion across the last EMOTION_BUFFER_SIZE frames.
      if (scored.length > 0) {
        const buf = emotionBuffer.current;
        buf.push(scored[0].emotion);
        if (buf.length > EMOTION_BUFFER_SIZE) buf.shift();

        const counts: Partial<Record<Emotion, number>> = {};
        for (const e of buf) counts[e] = (counts[e] ?? 0) + 1;
        const majority = (Object.entries(counts) as [Emotion, number][])
          .sort((a, b) => b[1] - a[1])[0][0];

        setDetectedEmotion(majority);
      }

      // Draw face box overlay
      const dims = { width: video.videoWidth, height: video.videoHeight };
      faceapi.matchDimensions(canvas, dims);
      const resized = faceapi.resizeResults(detection, dims);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const topEmotion = scored[0];
        new faceapi.draw.DrawBox(resized.detection.box, {
          label: topEmotion ? `${topEmotion.emotion} ${Math.round(topEmotion.confidence * 100)}%` : '',
          boxColor: '#8B5CF6',
          lineWidth: 2,
        }).draw(canvas);
      }
    } catch {
      // Silent fail — detection will retry on next interval
    }
  }, []);

  const startDetection = useCallback(
    (video: HTMLVideoElement, canvas: HTMLCanvasElement) => {
      videoRef.current = video;
      canvasRef.current = canvas;
      setIsDetecting(true);
      intervalRef.current = setInterval(detectOnce, DETECTION_INTERVAL);
    },
    [detectOnce]
  );

  const stopDetection = useCallback(() => {
    setIsDetecting(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return {
    isLoaded,
    isLoading,
    loadProgress,
    loadError,
    detectedEmotion,
    emotionScores,
    isDetecting,
    faceDetected,
    loadModels,
    startDetection,
    stopDetection,
    setDetectedEmotion,
  };
};
