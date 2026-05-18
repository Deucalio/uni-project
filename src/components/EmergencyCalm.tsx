'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X, Heart, Wind, Music, ShieldCheck } from 'lucide-react';
import { MoodConfig } from '@/types';

interface EmergencyCalmProps {
  onActivate: () => void;
  moodConfig: MoodConfig;
}

const messages = [
  'You are safe. You are stronger than this moment feels.',
  'Take a slow breath. This feeling will pass.',
  "You've handled hard things before. You can handle this too.",
  'Your feelings are valid. Give yourself grace right now.',
  'One breath at a time. You are not alone.',
];

export default function EmergencyCalm({ onActivate, moodConfig }: EmergencyCalmProps) {
  const [activated, setActivated] = useState(false);
  const [message] = useState(() => messages[Math.floor(Math.random() * messages.length)]);

  const handleClick = () => {
    setActivated(true);
    onActivate();
  };

  return (
    <>
      <AnimatePresence>
        {!activated && (
          <motion.button
            initial={{ opacity: 0, scale: 0, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ type: 'spring', delay: 1 }}
            onClick={handleClick}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-[8px] font-black text-white shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, #DC2626, #F97316)',
              boxShadow: '0 0 30px rgba(220, 38, 38, 0.4), 0 8px 32px rgba(0,0,0,0.35)',
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <AlertCircle size={18} />
            </motion.div>
            <span className="text-sm">I'm Overwhelmed</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activated && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ background: 'rgba(0,0,0,0.72)', backdropFilter: 'blur(18px)' }}
          >
            <motion.div
              initial={{ scale: 0.88, y: 34 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.88, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="mood-card relative max-w-md w-full rounded-[8px] p-8 text-center"
            >
              <button
                onClick={() => setActivated(false)}
                className="mood-soft-button absolute top-4 right-4 w-8 h-8 rounded-[8px] flex items-center justify-center"
                aria-label="Close calm message"
              >
                <X size={16} />
              </button>

              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-6"
                style={{ background: `linear-gradient(135deg, ${moodConfig.primaryColor}38, ${moodConfig.accentColor}38)` }}
              >
                <Heart size={28} className="text-red-400" fill="currentColor" />
              </motion.div>

              <h2 className="mood-display mood-title text-2xl font-black mb-3">It's okay. You're safe.</h2>
              <p className="mood-muted leading-relaxed mb-6 text-base">{message}</p>

              <div className="grid grid-cols-1 gap-3 mb-6 text-left">
                {[
                  { icon: Wind, label: 'Breathing started', desc: 'Follow the circle rhythm' },
                  { icon: Music, label: 'Calm music selected', desc: 'Let the sound guide you' },
                  { icon: ShieldCheck, label: 'Calm mode active', desc: 'The screen has softened' },
                ].map(({ icon: Icon, label, desc }) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mood-inset flex items-center gap-3 p-3 rounded-[8px]"
                  >
                    <div className="mood-icon-tile flex h-9 w-9 items-center justify-center rounded-[8px]">
                      <Icon size={17} />
                    </div>
                    <div>
                      <p className="mood-title text-sm font-black">{label}</p>
                      <p className="mood-muted text-xs">{desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <p className="mood-accent font-black text-sm mb-4">
                One breath is enough to begin.
              </p>

              <button
                onClick={() => setActivated(false)}
                className="mood-primary-action px-8 py-3 rounded-[8px] font-black text-sm transition-all hover:scale-105"
              >
                I feel a bit better
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
