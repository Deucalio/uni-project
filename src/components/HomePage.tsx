'use client';

import { motion } from 'framer-motion';
import { Brain, Sparkles, Heart, Music, Smile, ChevronRight } from 'lucide-react';

interface HomePageProps {
  onStart: () => void;
}

const features = [
  { icon: Brain, label: 'AI Emotion Detection', desc: 'Real-time facial analysis' },
  { icon: Heart, label: 'Mood-Adaptive UI', desc: 'Interface that feels you' },
  { icon: Music, label: 'Ambient Soundscapes', desc: 'Generative healing audio' },
  { icon: Smile, label: 'Wellness Tools', desc: 'Breathing, quotes & more' },
];

const Particle = ({ delay, x, y }: { delay: number; x: string; y: string }) => (
  <motion.div
    className="absolute w-1 h-1 rounded-full bg-violet-400 opacity-60"
    style={{ left: x, top: y }}
    animate={{ y: [0, -30, 0], opacity: [0.6, 1, 0.6] }}
    transition={{ duration: 3 + delay, repeat: Infinity, delay, ease: 'easeInOut' }}
  />
);

export default function HomePage({ onStart }: HomePageProps) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-black">
      {/* Animated gradient background */}
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            'radial-gradient(ellipse at 20% 50%, rgba(139,92,246,0.3) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(236,72,153,0.2) 0%, transparent 60%), #000',
            'radial-gradient(ellipse at 60% 80%, rgba(59,130,246,0.3) 0%, transparent 60%), radial-gradient(ellipse at 30% 30%, rgba(139,92,246,0.25) 0%, transparent 60%), #000',
            'radial-gradient(ellipse at 20% 50%, rgba(139,92,246,0.3) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(236,72,153,0.2) 0%, transparent 60%), #000',
          ],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Floating particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <Particle
          key={i}
          delay={i * 0.3}
          x={`${5 + (i * 4.7) % 90}%`}
          y={`${10 + (i * 7.3) % 80}%`}
        />
      ))}

      {/* Grid lines overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            'linear-gradient(rgba(139,92,246,1) 1px, transparent 1px), linear-gradient(90deg, rgba(139,92,246,1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-5xl mx-auto">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 flex items-center gap-2 px-4 py-1.5 rounded-full border border-violet-500/40 bg-violet-500/10 text-violet-300 text-sm font-medium"
        >
          <Sparkles size={14} />
          <span>AI-Powered Emotional Wellness</span>
        </motion.div>

        {/* Logo/Title */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, type: 'spring' }}
          className="mb-4"
        >
          <h1 className="text-7xl md:text-9xl font-black tracking-tighter">
            <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
              Mood
            </span>
            <span className="text-white">Sync</span>
          </h1>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="text-xl md:text-2xl text-slate-400 mb-3 font-light"
        >
          Your AI-powered emotional wellness companion
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-slate-500 mb-12 max-w-lg"
        >
          Detects your facial emotions in real-time and dynamically adapts your entire environment
          — music, colors, quotes, and wellness tools — to match your mood.
        </motion.p>

        {/* CTA Button */}
        <motion.button
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          onClick={onStart}
          className="group relative mb-16 px-10 py-5 rounded-2xl font-bold text-lg text-white overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
            boxShadow: '0 0 40px rgba(124,58,237,0.5), 0 0 80px rgba(124,58,237,0.2)',
          }}
        >
          <motion.div
            className="absolute inset-0 bg-white"
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 0.08 }}
          />
          <span className="relative flex items-center gap-3">
            Start Mood Detection
            <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </span>
        </motion.button>

        {/* Feature cards */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.7 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl"
        >
          {features.map(({ icon: Icon, label, desc }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + i * 0.1 }}
              className="flex flex-col items-center p-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm"
            >
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center mb-3">
                <Icon size={20} className="text-violet-400" />
              </div>
              <p className="text-white text-sm font-semibold">{label}</p>
              <p className="text-slate-500 text-xs mt-1">{desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Webcam notice */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="mt-8 text-slate-600 text-xs"
        >
          Requires webcam permission · All processing happens locally · No data is sent to any server
        </motion.p>
      </div>
    </div>
  );
}
