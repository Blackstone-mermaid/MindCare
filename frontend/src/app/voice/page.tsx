'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Mic, MicOff, Volume2, RotateCcw } from 'lucide-react';

type State = 'idle' | 'listening' | 'processing' | 'speaking';

const STATE_CONFIG = {
  idle: { label: 'Tap to start', color: '#638ECB', pulse: false },
  listening: { label: 'Listening...', color: '#99CDD8', pulse: true },
  processing: { label: 'Understanding you...', color: '#8AAEE0', pulse: false },
  speaking: { label: 'Responding...', color: '#395886', pulse: false },
};

const TRANSCRIPT_HISTORY = [
  { role: 'ai', text: "Hello! I'm here to listen. How are you feeling today?" },
  { role: 'user', text: "I've been feeling really overwhelmed lately." },
  { role: 'ai', text: "I hear you. Overwhelm can feel so heavy. Let's breathe through this together. What's been taking up the most space in your mind?" },
];

function WaveformBar({ delay }: { delay: number }) {
  return (
    <motion.div
      className="w-1 bg-wellness-calm rounded-full"
      animate={{ height: ['12px', '32px', '16px', '40px', '12px'] }}
      transition={{ duration: 1.2, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

export default function VoicePage() {
  const [state, setState] = useState<State>('idle');

  const handleMic = () => {
    if (state === 'idle') {
      setState('listening');
      setTimeout(() => setState('processing'), 3000);
      setTimeout(() => setState('speaking'), 5000);
      setTimeout(() => setState('idle'), 9000);
    } else {
      setState('idle');
    }
  };

  const cfg = STATE_CONFIG[state];

  return (
    <AppLayout>
      <div className="min-h-screen p-6 lg:p-8 flex flex-col items-center">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <motion.div className="text-center mb-12" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-bold text-wellness-deep mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
              Voice Session
            </h1>
            <p className="text-muted-foreground">Speak freely — your AI companion is listening with care.</p>
          </motion.div>

          {/* Orb */}
          <div className="flex justify-center mb-10">
            <div className="relative w-56 h-56 flex items-center justify-center">
              {/* Outer glow rings */}
              {cfg.pulse && [1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full border border-wellness-calm/20"
                  animate={{
                    scale: [1, 2.5],
                    opacity: [0.6, 0],
                  }}
                  transition={{
                    duration: 2.5,
                    delay: i * 0.8,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  style={{ width: 80, height: 80 }}
                />
              ))}

              {/* Core orb */}
              <motion.button
                onClick={handleMic}
                className="relative w-32 h-32 rounded-full gradient-wellness flex items-center justify-center shadow-float cursor-pointer z-10"
                animate={state === 'speaking' ? {
                  scale: [1, 1.06, 1],
                  boxShadow: ['0 0 60px rgba(99,142,203,0.4)', '0 0 100px rgba(99,142,203,0.7)', '0 0 60px rgba(99,142,203,0.4)'],
                } : state === 'idle' ? {
                  scale: 1,
                  boxShadow: '0 0 40px rgba(99,142,203,0.3)',
                } : {
                  scale: [1, 1.04, 1],
                }}
                transition={{ duration: 2, repeat: state !== 'idle' ? Infinity : 0, ease: 'easeInOut' }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <AnimatePresence mode="wait">
                  {state === 'idle' && (
                    <motion.div key="idle" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                      <Mic className="w-10 h-10 text-white" />
                    </motion.div>
                  )}
                  {state === 'listening' && (
                    <motion.div key="listening" className="flex gap-1 items-center" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      {[0, 0.1, 0.2, 0.3, 0.4].map((d) => (
                        <WaveformBar key={d} delay={d} />
                      ))}
                    </motion.div>
                  )}
                  {state === 'processing' && (
                    <motion.div key="processing" initial={{ scale: 0 }} animate={{ scale: 1, rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}>
                      <RotateCcw className="w-10 h-10 text-white" />
                    </motion.div>
                  )}
                  {state === 'speaking' && (
                    <motion.div key="speaking" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <Volume2 className="w-10 h-10 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          {/* State label */}
          <motion.p
            key={state}
            className="text-center text-lg font-semibold text-wellness-deep mb-2"
            initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
          >
            {cfg.label}
          </motion.p>
          <p className="text-center text-sm text-muted-foreground mb-10">
            {state === 'idle' ? 'Your voice session is private and secure' :
             state === 'listening' ? 'Tap again to stop' :
             state === 'processing' ? 'Processing your words with care...' :
             'Playing calming response...'}
          </p>

          {/* Waveform strip */}
          {state === 'listening' && (
            <motion.div
              className="glass rounded-2xl p-4 flex items-center justify-center gap-1 mb-8 h-16"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            >
              {Array.from({ length: 30 }).map((_, i) => (
                <WaveformBar key={i} delay={i * 0.04} />
              ))}
            </motion.div>
          )}

          {/* Transcript */}
          <div className="glass rounded-3xl p-5">
            <h3 className="font-semibold text-wellness-deep mb-4 text-sm uppercase tracking-wider">Session History</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-thin">
              {TRANSCRIPT_HISTORY.map((item, i) => (
                <motion.div
                  key={i}
                  className={`flex gap-3 ${item.role === 'user' ? 'flex-row-reverse' : ''}`}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }}
                >
                  <div className={`text-xs px-3 py-2 rounded-2xl max-w-[80%] leading-relaxed ${
                    item.role === 'user'
                      ? 'gradient-wellness text-white rounded-br-sm'
                      : 'bg-wellness-surface text-wellness-deep rounded-bl-sm'
                  }`}>
                    {item.text}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
