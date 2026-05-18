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
        await navigator.share({ title: 'MoodSync Quote', text: quote });
      } catch {}
    } else {
      handleCopy();
    }
  };

  return (
    <div
      className="rounded-2xl p-5 border h-full flex flex-col"
      style={{ borderColor: moodConfig.borderColor, background: moodConfig.glassColor, backdropFilter: 'blur(12px)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: `${moodConfig.primaryColor}25` }}
          >
            <Quote size={15} style={{ color: moodConfig.textAccent }} />
          </div>
          <h3 className="font-semibold text-white text-sm">Mood Quote</h3>
        </div>
        <span
          className="px-2 py-0.5 rounded-full text-xs font-medium"
          style={{ background: `${moodConfig.primaryColor}20`, color: moodConfig.textAccent }}
        >
          {moodConfig.emoji} {moodConfig.label}
        </span>
      </div>

      {/* Main mood quote */}
      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={quote}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className={`text-base md:text-lg font-medium leading-relaxed mb-4 ${isRefreshing ? 'opacity-0' : ''}`}
            style={{ color: 'rgba(255,255,255,0.9)' }}
          >
            {quote}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={fetchNewQuote}
          disabled={isRefreshing}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white border border-white/10 hover:border-white/20 transition-all"
        >
          <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
          New Quote
        </button>
        <button
          onClick={handleCopy}
          className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white border border-white/10 hover:border-white/20 transition-all"
        >
          {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
        </button>
        <button
          onClick={handleShare}
          className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white border border-white/10 hover:border-white/20 transition-all"
        >
          <Share2 size={13} />
        </button>
      </div>

      {/* Daily quote section */}
      <div
        className="rounded-xl p-3 border"
        style={{ borderColor: `${moodConfig.primaryColor}20`, background: `${moodConfig.primaryColor}08` }}
      >
        <div className="flex items-center gap-1.5 mb-2">
          <Sparkles size={11} style={{ color: moodConfig.textAccent }} />
          <span className="text-xs font-semibold" style={{ color: moodConfig.textAccent }}>Daily Quote</span>
        </div>
        <p className="text-xs text-white/60 leading-relaxed">{dailyQuote}</p>
      </div>
    </div>
  );
}
