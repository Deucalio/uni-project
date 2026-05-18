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
  cardColor: string;
  cardStrongColor: string;
  insetColor: string;
  navColor: string;
  borderColor: string;
  textColor: string;
  mutedTextColor: string;
  subtleTextColor: string;
  textAccent: string;
  buttonTextColor: string;
  shadowColor: string;
  patternColor: string;
  animationSpeed: 'slow' | 'normal' | 'fast';
  particleColor: string;
  label: string;
  emoji: string;
  headline: string;
  subline: string;
  musicTrack: 'calm' | 'rain' | 'upbeat' | 'focus';
}

export interface WeeklySummaryEntry {
  date: string;
  emotion: Emotion | null;
  count: number;
  label: string;
}
