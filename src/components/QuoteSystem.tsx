'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, RefreshCw, Copy, Share2, Check, Sparkles } from 'lucide-react';
import { Emotion, MoodConfig } from '@/types';
import { getQuoteForMood, getDailyQuote } from '@/lib/quotes';

interface QuoteSystemProps {
  emotion: Emotion;
  moodConfig: MoodConfig;
}

export default function QuoteSystem({ emotion, moodConfig }: QuoteSystemProps) {
  const [quote, setQuote] = useState('');
  const [dailyQuote, setDailyQuote] = useState('');
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    setDailyQuote(getDailyQuote());
  }, []);

  const fetchNewQuote = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setQuote(getQuoteForMood(emotion));
      setIsRefreshing(false);
    }, 400);
  }, [emotion]);

  useEffect(() => {
    setQuote(getQuoteForMood(emotion));
  }, [emotion]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(quote);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'VibeCheck AI Quote', text: quote });
      } catch {}
    } else {
      handleCopy();
    }
  };

  return (
    <div className="mood-card rounded-[8px] p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 gap-3">
        <div className="flex items-center gap-2">
          <div className="mood-icon-tile w-8 h-8 rounded-[8px] flex items-center justify-center">
            <Quote size={15} style={{ color: moodConfig.textAccent }} />
          </div>
          <h3 className="mood-title font-black text-sm">Mood Quote</h3>
        </div>
        <span className="mood-chip px-2 py-0.5 rounded-[8px] text-xs font-bold">
          {moodConfig.emoji} {moodConfig.label}
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={quote}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className={`mood-display mood-title text-xl md:text-2xl font-bold leading-relaxed mb-4 ${isRefreshing ? 'opacity-0' : ''}`}
          >
            {quote}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          onClick={fetchNewQuote}
          disabled={isRefreshing}
          className="mood-soft-button flex-1 flex items-center justify-center gap-2 py-2 rounded-[8px] text-xs font-bold disabled:opacity-60"
        >
          <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
          New Quote
        </button>
        <button
          onClick={handleCopy}
          className="mood-soft-button flex items-center justify-center gap-2 px-3 py-2 rounded-[8px] text-xs font-bold"
          aria-label="Copy quote"
        >
          {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
        </button>
        <button
          onClick={handleShare}
          className="mood-soft-button flex items-center justify-center gap-2 px-3 py-2 rounded-[8px] text-xs font-bold"
          aria-label="Share quote"
        >
          <Share2 size={13} />
        </button>
      </div>

      <div className="mood-inset rounded-[8px] p-3">
        <div className="flex items-center gap-1.5 mb-2">
          <Sparkles size={11} style={{ color: moodConfig.textAccent }} />
          <span className="mood-accent text-xs font-black">Daily Quote</span>
        </div>
        <p className="mood-muted text-xs leading-relaxed">{dailyQuote}</p>
      </div>
    </div>
  );
}
