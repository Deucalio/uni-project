'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smile, RefreshCw, ThumbsUp } from 'lucide-react';
import { Emotion, MoodConfig } from '@/types';
import { getRandomJoke, getJokeByCategory, Joke } from '@/lib/jokes';

interface JokeSectionProps {
  emotion: Emotion;
  moodConfig: MoodConfig;
}

const memes = [
  { emoji: '🤖', text: 'AI said my code was "creative". Means it has bugs.', category: 'coding' },
  { emoji: '💻', text: 'Me: This code works!\nPM: Can you add one feature?\nMe: I have no idea how this works.', category: 'coding' },
  { emoji: '😴', text: 'Sleep is for those who haven\'t pushed to production at 2am.', category: 'student' },
  { emoji: '🧠', text: 'My brain during class: empty\nMy brain at 3am: let\'s solve everything.', category: 'student' },
  { emoji: '☕', text: 'Roses are red,\nviolets are blue,\nunexpected EOF\nin line 2.', category: 'coding' },
  { emoji: '📱', text: '"I\'ll just check one notification"\n— said no student ever, for only one minute.', category: 'student' },
  { emoji: '🔥', text: 'It\'s not a bug, it\'s an undocumented feature™', category: 'coding' },
  { emoji: '🎯', text: 'Stack Overflow: the real university.', category: 'coding' },
];

export default function JokeSection({ emotion, moodConfig }: JokeSectionProps) {
  const [joke, setJoke] = useState<Joke>(() => getRandomJoke());
  const [meme, setMeme] = useState(() => memes[Math.floor(Math.random() * memes.length)]);
  const [view, setView] = useState<'joke' | 'meme'>('joke');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liked, setLiked] = useState(false);

  const refresh = useCallback(() => {
    setIsRefreshing(true);
    setLiked(false);
    setTimeout(() => {
      if (view === 'joke') {
        setJoke(getRandomJoke());
      } else {
        setMeme(memes[Math.floor(Math.random() * memes.length)]);
      }
      setIsRefreshing(false);
    }, 400);
  }, [view]);

  return (
    <div
      className="rounded-2xl p-5 border flex flex-col"
      style={{ borderColor: moodConfig.borderColor, background: moodConfig.glassColor, backdropFilter: 'blur(12px)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${moodConfig.primaryColor}25` }}>
            <Smile size={15} style={{ color: moodConfig.textAccent }} />
          </div>
          <h3 className="font-semibold text-white text-sm">Mood Therapy 😄</h3>
        </div>
        <div className="flex gap-1">
          {(['joke', 'meme'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all capitalize ${
                view === v ? 'text-white' : 'text-white/40'
              }`}
              style={view === v ? { background: `${moodConfig.primaryColor}30`, border: `1px solid ${moodConfig.borderColor}` } : { border: '1px solid transparent' }}
            >
              {v === 'joke' ? '🎤 Joke' : '🖼️ Meme'}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {view === 'joke' ? (
            <motion.div
              key={`joke-${joke.setup}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col gap-3"
            >
              <div
                className="rounded-xl p-4 border"
                style={{ background: `${moodConfig.primaryColor}10`, borderColor: moodConfig.borderColor }}
              >
                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">Setup</p>
                <p className="text-white font-medium">{joke.setup}</p>
              </div>
              <div
                className="rounded-xl p-4 border"
                style={{ background: `${moodConfig.accentColor}18`, borderColor: `${moodConfig.accentColor}40` }}
              >
                <p className="text-xs mb-1 uppercase tracking-wider" style={{ color: moodConfig.textAccent }}>Punchline 🥁</p>
                <p className="text-white font-bold">{joke.punchline}</p>
              </div>
              <span
                className="self-start px-2.5 py-0.5 rounded-full text-xs capitalize"
                style={{ background: `${moodConfig.primaryColor}20`, color: moodConfig.textAccent }}
              >
                #{joke.category}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key={`meme-${meme.text}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="rounded-xl p-5 text-center border"
              style={{ background: `${moodConfig.primaryColor}10`, borderColor: moodConfig.borderColor }}
            >
              <div className="text-5xl mb-3">{meme.emoji}</div>
              <p className="text-white/90 text-sm leading-relaxed whitespace-pre-line">{meme.text}</p>
              <span
                className="inline-block mt-3 px-2.5 py-0.5 rounded-full text-xs capitalize"
                style={{ background: `${moodConfig.primaryColor}20`, color: moodConfig.textAccent }}
              >
                #{meme.category}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-4">
        <button
          onClick={refresh}
          disabled={isRefreshing}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold text-white/70 hover:text-white border border-white/10 hover:border-white/20 transition-all"
        >
          <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
          Generate New
        </button>
        <motion.button
          onClick={() => setLiked(!liked)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all"
          style={liked ? { background: `${moodConfig.primaryColor}30`, borderColor: moodConfig.borderColor, color: moodConfig.textAccent } : { borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)' }}
        >
          <ThumbsUp size={13} />
          {liked ? '😂 Haha!' : 'Funny?'}
        </motion.button>
      </div>
    </div>
  );
}
