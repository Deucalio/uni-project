import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VibeCheck AI – AI Mood-Based Wellness App',
  description:
    'Real-time facial emotion detection that dynamically adapts your wellness environment. Detect your mood, get personalized quotes, ambient music, breathing exercises and more.',
  keywords: ['mood detection', 'emotion AI', 'wellness app', 'facial recognition', 'mental health'],
  authors: [{ name: 'VibeCheck AI' }],
};

export const viewport: Viewport = {
  themeColor: '#FFB000',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased bg-black text-white">{children}</body>
    </html>
  );
}
