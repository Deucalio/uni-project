'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X, Heart } from 'lucide-react';

interface EmergencyCalmProps {
  onActivate: () => void;
}

const messages = [
  "You are safe. You are stronger than this moment feels.",
  "Take a slow breath. This feeling will pass.",
  "You've handled hard things before. You can handle this too.",
  "Your feelings are valid. Give yourself grace right now.",
  "One breath at a time. You are not alone.",
];

export default function EmergencyCalm({ onActivate }: EmergencyCalmProps) {
  const [activated, setActivated] = useState(false);
  const [message] = useState(() => messages[Math.floor(Math.random() * messages.length)]);

  const handleClick = () => {
    setActivated(true);
    onActivate();
  };

  return (
    <>
      {/* Fixed floating button */}
      <AnimatePresence>
        {!activated && (
          <motion.button
            initial={{ opacity: 0, scale: 0, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ type: 'spring', delay: 1 }}
            onClick={handleClick}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-white shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, #DC2626, #7C3AED)',
              boxShadow: '0 0 30px rgba(220, 38, 38, 0.4), 0 8px 32px rgba(0,0,0,0.4)',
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

      {/* Overlay modal */}
      <AnimatePresence>
        {activated && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(16px)' }}
          >
            <motion.div
              initial={{ scale: 0.8, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="relative max-w-md w-full rounded-3xl p-8 text-center border border-violet-500/30"
              style={{
                background: 'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(6,182,212,0.1))',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 0 80px rgba(124,58,237,0.3)',
              }}
            >
              <button
                onClick={() => setActivated(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-all"
              >
                <X size={16} />
              </button>

              {/* Pulsing heart */}
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-6"
                style={{ background: 'linear-gradient(135deg, rgba(220,38,38,0.3), rgba(124,58,237,0.3))' }}
              >
                <Heart size={28} className="text-red-400" fill="currentColor" />
              </motion.div>

              <h2 className="text-2xl font-bold text-white mb-3">It's okay. You're safe.</h2>
              <p className="text-slate-300 leading-relaxed mb-6 text-base">{message}</p>

              <div className="grid grid-cols-1 gap-3 mb-6 text-left">
                {[
                  { icon: '🫁', label: 'Breathing started', desc: 'Follow the circle rhythm' },
                  { icon: '🎵', label: 'Calm music playing', desc: 'Let the sound guide you' },
                  { icon: '💙', label: 'UI switched to calm mode', desc: 'A gentler environment for you' },
                ].map(item => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10"
                  >
                    <span className="text-xl">{item.icon}</span>
                    <div>
                      <p className="text-white text-sm font-semibold">{item.label}</p>
                      <p className="text-white/50 text-xs">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              <p className="text-violet-300 font-semibold text-sm mb-4">
                You are braver than you believe. ✨
              </p>

              <button
                onClick={() => setActivated(false)}
                className="px-8 py-3 rounded-xl font-semibold text-white text-sm transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #06B6D4)' }}
              >
                I feel a bit better 💙
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
