'use client';

import { useState, useCallback, useEffect } from 'react';
import { Emotion, MoodHistoryEntry, WeeklySummaryEntry } from '@/types';
import { getMoodConfig } from '@/lib/moodConfig';

const STORAGE_KEY = 'vibecheck_mood_history';
const MAX_ENTRIES = 200;

const formatDate = (d: Date) => d.toISOString().split('T')[0];
const getShortLabel = (dateStr: string) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
};

export const useMoodHistory = () => {
  const [history, setHistory] = useState<MoodHistoryEntry[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setHistory(JSON.parse(stored));
    } catch {}
  }, []);

  const addMoodEntry = useCallback((emotion: Emotion) => {
    const entry: MoodHistoryEntry = {
      emotion,
      timestamp: Date.now(),
      date: formatDate(new Date()),
    };
    setHistory(prev => {
      const updated = [entry, ...prev].slice(0, MAX_ENTRIES);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch {}
      return updated;
    });
  }, []);

  const getMostFrequent = useCallback((): Emotion | null => {
    if (history.length === 0) return null;
    const counts: Partial<Record<Emotion, number>> = {};
    history.forEach(e => { counts[e.emotion] = (counts[e.emotion] || 0) + 1; });
    return (Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0] as Emotion) ?? null;
  }, [history]);

  const getWeeklySummary = useCallback((): WeeklySummaryEntry[] => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return formatDate(d);
    });

    return days.map(date => {
      const entries = history.filter(e => e.date === date);
      const dominantEmotion =
        entries.length > 0
          ? (Object.entries(
              entries.reduce((acc, e) => {
                acc[e.emotion] = (acc[e.emotion] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)
            ).sort((a, b) => b[1] - a[1])[0]?.[0] as Emotion) ?? null
          : null;
      return { date, emotion: dominantEmotion, count: entries.length, label: getShortLabel(date) };
    });
  }, [history]);

  const getTodayMoodCount = useCallback(() => {
    const today = formatDate(new Date());
    const todayEntries = history.filter(e => e.date === today);
    const counts: Partial<Record<Emotion, number>> = {};
    todayEntries.forEach(e => { counts[e.emotion] = (counts[e.emotion] || 0) + 1; });
    return counts;
  }, [history]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }, []);

  return { history, addMoodEntry, getMostFrequent, getWeeklySummary, getTodayMoodCount, clearHistory };
};
