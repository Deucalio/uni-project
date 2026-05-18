export type Emotion = 'happy' | 'sad' | 'angry' | 'neutral' | 'surprised' | 'fearful';

export interface EmotionScore {
  emotion: Emotion;
  confidence: number;
}

export interface MoodHistoryEntry {
  emotion: Emotion;
  timestamp: number;
  date: string;
}

export interface MoodConfig {
  gradient: string;
  bgClass: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glassColor: string;
  borderColor: string;
  textAccent: string;
  animationSpeed: 'slow' | 'normal' | 'fast';
  particleColor: string;
  label: string;
  emoji: string;
  musicTrack: 'calm' | 'rain' | 'upbeat' | 'focus';
}

export interface WeeklySummaryEntry {
  date: string;
  emotion: Emotion | null;
  count: number;
  label: string;
}
