'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smile, RefreshCw, ThumbsUp, Image as ImageIcon, Mic2 } from 'lucide-react';
import { Emotion, MoodConfig } from '@/types';
import { getRandomJoke, Joke } from '@/lib/jokes';

interface JokeSectionProps {
  emotion: Emotion;
  moodConfig: MoodConfig;
}

const memes = [
  { emoji: '\u{1F916}', text: 'AI called my code "creative". Translation: good luck debugging.', category: 'coding' },
  { emoji: '\u{1F4BB}', text: 'Me: this works.\nNew feature request: arrives.\nMe: I have never seen this project before.', category: 'coding' },
  { emoji: '\u{1F634}', text: 'Sleep is for people who did not remember the deadline at midnight.', category: 'student' },
  { emoji: '\u{1F9E0}', text: 'Brain in class: loading...\nBrain at 3am: here is a full business plan.', category: 'student' },
  { emoji: '\u{2615}', text: 'Roses are red,\nviolets are blue,\nunexpected EOF\nin line 2.', category: 'coding' },
  { emoji: '\u{1F4F1}', text: '"I will check one notification" - famous last words before a study break.', category: 'student' },
  { emoji: '\u{1F525}', text: "It is not a bug, it is a feature wearing sunglasses.", category: 'coding' },
  { emoji: '\u{1F3AF}', text: 'Stack Overflow: the transfer student who somehow knows every answer.', category: 'coding' },
];

export default function JokeSection({ emotion, moodConfig }: JokeSectionProps) {
  const [joke, setJoke] = useState<Joke>(() => getRandomJoke());
  const [meme, setMeme] = useState(() => memes[Math.floor(Math.random() * memes.length)]);
  const [view, setView] = useState<'joke' | 'meme'>('joke');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [liked, setLiked] = useState(false);
  const title = emotion === 'happy' ? 'Joy Boost' : 'Mood Therapy';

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
    <div className="mood-card rounded-[8px] p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4 gap-3">
        <div className="flex items-center gap-2">
          <div className="mood-icon-tile w-8 h-8 rounded-[8px] flex items-center justify-center">
            <Smile size={15} style={{ color: moodConfig.textAccent }} />
          </div>
          <h3 className="mood-title font-black text-sm">{title}</h3>
        </div>
        <div className="flex gap-1">
          {(['joke', 'meme'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-[8px] text-xs font-bold capitalize ${
                view === v ? 'mood-chip' : 'mood-soft-button'
              }`}
            >
              {v === 'joke' ? <Mic2 size={11} /> : <ImageIcon size={11} />}
              {v}
            </button>
          ))}
        </div>
      </div>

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
              <div className="mood-inset rounded-[8px] p-4">
                <p className="mood-subtle text-xs font-black uppercase mb-1">Setup</p>
                <p className="mood-title font-bold">{joke.setup}</p>
              </div>
              <div
                className="rounded-[8px] p-4 border"
                style={{ background: `${moodConfig.accentColor}18`, borderColor: `${moodConfig.accentColor}55` }}
              >
                <p className="mood-accent text-xs mb-1 uppercase font-black">Punchline</p>
                <p className="mood-title font-black">{joke.punchline}</p>
              </div>
              <span className="mood-chip self-start px-2.5 py-0.5 rounded-[8px] text-xs capitalize font-bold">
                #{joke.category}
              </span>
            </motion.div>
          ) : (
            <motion.div
              key={`meme-${meme.text}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mood-inset rounded-[8px] p-5 text-center"
            >
              <div className="text-5xl mb-3">{meme.emoji}</div>
              <p className="mood-title text-sm leading-relaxed whitespace-pre-line font-bold">{meme.text}</p>
              <span className="mood-chip inline-block mt-3 px-2.5 py-0.5 rounded-[8px] text-xs capitalize font-bold">
                #{meme.category}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={refresh}
          disabled={isRefreshing}
          className="mood-soft-button flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[8px] text-xs font-bold disabled:opacity-60"
        >
          <RefreshCw size={13} className={isRefreshing ? 'animate-spin' : ''} />
          Generate New
        </button>
        <motion.button
          onClick={() => setLiked(!liked)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`flex items-center gap-1.5 px-3 py-2.5 rounded-[8px] text-xs font-bold ${
            liked ? 'mood-chip' : 'mood-soft-button'
          }`}
        >
          <ThumbsUp size={13} />
          {liked ? 'Haha' : 'Funny?'}
        </motion.button>
      </div>
    </div>
  );
}
