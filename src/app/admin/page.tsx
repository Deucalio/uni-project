'use client';

import { useState, useEffect, useCallback } from 'react';
import { Emotion } from '@/types';

const EMOTIONS: { key: string; emotion: Emotion; emoji: string; label: string; color: string }[] = [
  { key: 'V', emotion: 'happy',     emoji: '😊', label: 'Happy',     color: '#16A34A' },
  { key: 'S', emotion: 'sad',       emoji: '😢', label: 'Sad',       color: '#3B82F6' },
  { key: 'A', emotion: 'angry',     emoji: '😤', label: 'Stressed',  color: '#DC2626' },
  { key: 'N', emotion: 'neutral',   emoji: '😐', label: 'Neutral',   color: '#6B7280' },
  { key: 'Z', emotion: 'surprised', emoji: '😲', label: 'Surprised', color: '#7C3AED' },
  { key: 'F', emotion: 'fearful',   emoji: '😨', label: 'Anxious',   color: '#1E40AF' },
];

export default function AdminPage() {
  const [secret, setSecret] = useState('');
  const [authed, setAuthed] = useState(false);
  const [lastSent, setLastSent] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'error'>('idle');
  const [duration, setDuration] = useState(8000);

  const trigger = useCallback(async (emotion: Emotion) => {
    setStatus('sending');
    setLastSent(emotion);
    try {
      const res = await fetch('/api/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emotion, secret, durationMs: duration }),
      });
      setStatus(res.ok ? 'ok' : 'error');
    } catch {
      setStatus('error');
    }
    setTimeout(() => setStatus('idle'), 1500);
  }, [secret, duration]);

  // Same keyboard shortcuts as the user-facing app
  useEffect(() => {
    if (!authed) return;
    const MAP: Record<string, Emotion> = {
      v: 'happy', s: 'sad', a: 'angry', n: 'neutral', z: 'surprised', f: 'fearful',
    };
    const handler = (e: KeyboardEvent) => {
      const mapped = MAP[e.key.toLowerCase()];
      if (mapped) trigger(mapped);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [authed, trigger]);

  if (!authed) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace' }}>
        <div style={{ background: '#1e293b', padding: '2rem', borderRadius: 12, border: '1px solid #334155', width: 320 }}>
          <h1 style={{ color: '#f1f5f9', fontSize: 20, marginBottom: 8 }}>VibeCheck Admin</h1>
          <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 20 }}>Enter your admin secret to continue.</p>
          <input
            type="password"
            value={secret}
            onChange={e => setSecret(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && secret) setAuthed(true); }}
            placeholder="Admin secret..."
            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #475569', background: '#0f172a', color: '#f1f5f9', fontSize: 14, boxSizing: 'border-box', marginBottom: 12 }}
            autoFocus
          />
          <button
            onClick={() => { if (secret) setAuthed(true); }}
            style={{ width: '100%', padding: '10px', borderRadius: 8, background: '#3b82f6', color: '#fff', border: 'none', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
          >
            Enter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', padding: '2rem', fontFamily: 'monospace' }}>
      <div style={{ maxWidth: 520, margin: '0 auto' }}>
        <h1 style={{ color: '#f1f5f9', fontSize: 22, marginBottom: 4 }}>VibeCheck Admin</h1>
        <p style={{ color: '#64748b', fontSize: 13, marginBottom: 28 }}>
          Click a button or press the key shortcut to override emotion on all connected browsers.
        </p>

        {/* Duration slider */}
        <div style={{ marginBottom: 24, background: '#1e293b', borderRadius: 10, padding: '14px 16px', border: '1px solid #334155' }}>
          <label style={{ color: '#94a3b8', fontSize: 12, display: 'block', marginBottom: 8 }}>
            Override duration: <strong style={{ color: '#f1f5f9' }}>{duration / 1000}s</strong>
          </label>
          <input
            type="range" min={3000} max={30000} step={1000}
            value={duration}
            onChange={e => setDuration(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        {/* Emotion buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
          {EMOTIONS.map(({ key, emotion, emoji, label, color }) => (
            <button
              key={emotion}
              onClick={() => trigger(emotion)}
              style={{
                padding: '18px 14px',
                borderRadius: 10,
                border: `2px solid ${lastSent === emotion && status === 'ok' ? color : '#334155'}`,
                background: lastSent === emotion && status === 'ok' ? `${color}22` : '#1e293b',
                color: '#f1f5f9',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 6 }}>{emoji}</div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{label}</div>
              <div style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>Key: <strong style={{ color: color }}>{key}</strong></div>
            </button>
          ))}
        </div>

        {/* Status */}
        <div style={{
          padding: '12px 16px', borderRadius: 8,
          background: status === 'ok' ? '#14532d' : status === 'error' ? '#450a0a' : '#1e293b',
          border: `1px solid ${status === 'ok' ? '#16a34a' : status === 'error' ? '#dc2626' : '#334155'}`,
          color: status === 'ok' ? '#4ade80' : status === 'error' ? '#f87171' : '#64748b',
          fontSize: 13,
        }}>
          {status === 'idle' && 'Ready — press a key or click a button above.'}
          {status === 'sending' && `Sending "${lastSent}" override...`}
          {status === 'ok' && `✓ "${lastSent}" sent to all visitors.`}
          {status === 'error' && '✗ Failed. Check your secret or network.'}
        </div>

        <p style={{ color: '#334155', fontSize: 11, marginTop: 16 }}>
          Keyboard shortcuts: V=Happy  S=Sad  A=Angry  N=Neutral  Z=Surprised  F=Anxious
        </p>
      </div>
    </div>
  );
}
