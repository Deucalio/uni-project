'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Emotion, EmotionScore } from '@/types';

const DETECTION_INTERVAL = 1500;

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
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.4 }))
        .withFaceExpressions();

      if (!detection) {
        setFaceDetected(false);
        return;
      }
      setFaceDetected(true);

      const expressions = detection.expressions as unknown as Record<string, number>;
      const scored: EmotionScore[] = Object.entries(expressions)
        .filter(([k]) => k !== 'disgusted')
        .map(([emotion, confidence]) => ({ emotion: emotion as Emotion, confidence }))
        .sort((a, b) => b.confidence - a.confidence);

      setEmotionScores(scored);
      if (scored.length > 0) setDetectedEmotion(scored[0].emotion);

      // Draw face box overlay
      const dims = { width: video.videoWidth, height: video.videoHeight };
      faceapi.matchDimensions(canvas, dims);
      const resized = faceapi.resizeResults(detection, dims);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const drawOptions = new faceapi.draw.DrawBox(resized.detection.box, {
          label: scored[0] ? `${scored[0].emotion} ${Math.round(scored[0].confidence * 100)}%` : '',
          boxColor: '#8B5CF6',
          lineWidth: 2,
        });
        drawOptions.draw(canvas);
      }
    } catch (err) {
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
