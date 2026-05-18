'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart2, TrendingUp, Clock, Trash2 } from 'lucide-react';
import { Emotion, MoodConfig } from '@/types';
import { useMoodHistory } from '@/hooks/useMoodHistory';
import { getMoodConfig } from '@/lib/moodConfig';

interface MoodDashboardProps {
  currentEmotion: Emotion;
  moodConfig: MoodConfig;
}

const emotionEmoji: Record<Emotion, string> = {
  happy: '\u{1F60A}',
  sad: '\u{1F622}',
  angry: '\u{1F624}',
  neutral: '\u{1F610}',
  surprised: '\u{1F632}',
  fearful: '\u{1F628}',
};

export default function MoodDashboard({ currentEmotion, moodConfig }: MoodDashboardProps) {
  const { history, getMostFrequent, getWeeklySummary, clearHistory } = useMoodHistory();
  const weeklySummary = useMemo(() => getWeeklySummary(), [getWeeklySummary, history]);
  const mostFrequent = useMemo(() => getMostFrequent(), [getMostFrequent, history]);

  const maxCount = Math.max(...weeklySummary.map(d => d.count), 1);

  return (
    <div className="mood-card rounded-[8px] p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="mood-icon-tile w-8 h-8 rounded-[8px] flex items-center justify-center">
            <BarChart2 size={15} style={{ color: moodConfig.textAccent }} />
          </div>
          <h3 className="mood-title font-black text-sm">Mood Dashboard</h3>
        </div>
        <button
          onClick={clearHistory}
          className="flex items-center gap-1.5 px-2 py-1 rounded-[8px] text-xs text-red-400/80 hover:text-red-500 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
        >
          <Trash2 size={11} />
          Clear
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="mood-inset rounded-[8px] p-3 text-center">
          <p className="mood-stat-number mood-title text-2xl font-black">{history.length}</p>
          <p className="mood-subtle text-xs mt-0.5">Detections</p>
        </div>
        <div className="mood-inset rounded-[8px] p-3 text-center">
          <p className="text-2xl font-black">{mostFrequent ? emotionEmoji[mostFrequent] : '-'}</p>
          <p className="mood-subtle text-xs mt-0.5">Top Mood</p>
        </div>
        <div className="mood-inset rounded-[8px] p-3 text-center">
          <p className="text-2xl font-black">{emotionEmoji[currentEmotion]}</p>
          <p className="mood-subtle text-xs mt-0.5">Now</p>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center gap-1.5 mb-3">
          <TrendingUp size={12} className="mood-subtle" />
          <p className="mood-subtle text-xs font-black uppercase">7-Day Mood Timeline</p>
        </div>
        <div className="flex items-end gap-1.5 h-24">
          {weeklySummary.map((day, i) => {
            const config = day.emotion ? getMoodConfig(day.emotion) : null;
            const barHeight = day.count > 0 ? Math.max((day.count / maxCount) * 100, 8) : 4;
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                <div className="relative w-full flex items-end justify-center" style={{ height: '72px' }}>
                  {day.count > 0 ? (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${barHeight}%` }}
                      transition={{ duration: 0.5, delay: i * 0.07 }}
                      className="w-full rounded-t-[6px] relative group cursor-pointer"
                      style={{
                        background: config
                          ? `linear-gradient(180deg, ${config.primaryColor}, ${config.secondaryColor})`
                          : moodConfig.insetColor,
                        border: config ? `1px solid ${config.borderColor}` : `1px solid ${moodConfig.borderColor}`,
                      }}
                    >
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:flex flex-col items-center z-10">
                        <div className="px-2 py-1 rounded-[8px] bg-black/90 border border-white/10 text-xs text-white whitespace-nowrap">
                          {day.count}x {day.emotion || 'none'}
                        </div>
                      </div>
                      {day.emotion && (
                        <div className="absolute top-1 left-1/2 -translate-x-1/2 text-xs">
                          {emotionEmoji[day.emotion]}
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <div className="w-full rounded-t-[6px]" style={{ height: '4px', background: moodConfig.insetColor }} />
                  )}
                </div>
                <p className="mood-subtle text-[9px] text-center leading-tight">
                  {day.label.split(' ')[0]}
                  <br />
                  {day.label.split(' ').slice(1).join(' ')}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <Clock size={12} className="mood-subtle" />
          <p className="mood-subtle text-xs font-black uppercase">Recent</p>
        </div>
        {history.length === 0 ? (
          <p className="mood-subtle text-xs text-center py-2">No mood data yet. Start detection.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {history.slice(0, 10).map((entry, i) => {
              const cfg = getMoodConfig(entry.emotion);
              return (
                <motion.span
                  key={`${entry.timestamp}-${i}`}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-[8px] text-xs font-bold"
                  style={{ background: `${cfg.primaryColor}20`, border: `1px solid ${cfg.borderColor}`, color: cfg.textAccent }}
                >
                  {emotionEmoji[entry.emotion]} {cfg.label}
                </motion.span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
