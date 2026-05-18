'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import HomePage from '@/components/HomePage';

// Dynamically import MainApp to avoid SSR issues with webcam/face-api
const MainApp = dynamic(() => import('@/components/MainApp'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FFF7B8, #FF8E72, #5CD7FF)' }}>
      <div className="text-center">
        <div className="w-12 h-12 rounded-full border-2 border-orange-500 border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-orange-950 text-sm font-bold">Loading VibeCheck AI...</p>
      </div>
    </div>
  ),
});

type AppView = 'home' | 'app';

export default function Page() {
  const [view, setView] = useState<AppView>('home');

  return (
    <AnimatePresence mode="wait">
      {view === 'home' ? (
        <motion.div
          key="home"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.4 }}
        >
          <HomePage onStart={() => setView('app')} />
        </motion.div>
      ) : (
        <motion.div
          key="app"
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <MainApp onBack={() => setView('home')} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
