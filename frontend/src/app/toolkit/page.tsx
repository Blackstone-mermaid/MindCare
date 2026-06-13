'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { Wind, Hand, BookHeart, Sparkles, Timer, ChevronRight, X, Play, Pause, RotateCcw, Check, PenLine } from 'lucide-react';

const TOOLS = [
  {
    id: 'breathing',
    icon: Wind,
    title: 'Breathing Exercise',
    desc: 'Calm your nervous system with guided 4-4-6-2 breathing',
    color: '#638ECB',
    bg: 'from-wellness-sky/20 to-wellness-calm/5',
    duration: '3 min',
  },
  {
    id: 'grounding',
    icon: Hand,
    title: 'Grounding Exercise',
    desc: '5-4-3-2-1 technique to anchor you in the present moment',
    color: '#99CDD8',
    bg: 'from-serenity/20 to-serenity/5',
    duration: '5 min',
  },
  {
    id: 'gratitude',
    icon: BookHeart,
    title: 'Gratitude Journal',
    desc: 'Three things you\'re grateful for today',
    color: '#F3C9B2',
    bg: 'from-peach/30 to-peach/5',
    duration: '2 min',
  },
  {
    id: 'affirmations',
    icon: Sparkles,
    title: 'Positive Affirmations',
    desc: 'Uplifting affirmations chosen just for you',
    color: '#657166',
    bg: 'from-sage/40 to-sage/10',
    duration: '1 min',
  },
  {
    id: 'meditation',
    icon: Timer,
    title: 'Meditation Timer',
    desc: 'Set your own calm, focused meditation session',
    color: '#395886',
    bg: 'from-wellness-deep/10 to-wellness-calm/5',
    duration: 'Custom',
  },
];

const AFFIRMATIONS = [
  "I am worthy of love and belonging.",
  "I have the strength to handle whatever comes my way.",
  "I choose peace over worry.",
  "Each breath I take relaxes and restores me.",
  "I am allowed to take up space.",
  "Progress, not perfection, is my goal.",
  "My feelings are valid and temporary.",
  "I trust the process of my own healing.",
];

const GROUNDING_STEPS = [
  { n: 5, sense: 'things you can SEE',   detail: 'Look around slowly. Notice colors, shapes, and light.' },
  { n: 4, sense: 'things you can TOUCH', detail: 'Feel textures, temperatures, and surfaces nearby.' },
  { n: 3, sense: 'things you can HEAR',  detail: 'Listen for sounds near and far.' },
  { n: 2, sense: 'things you can SMELL', detail: 'Breathe in and notice any scents around you.' },
  { n: 1, sense: 'thing you can TASTE',  detail: 'Notice any current taste in your mouth.' },
];

function BreathingModal({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale');
  const [count, setCount] = useState(4);
  const [cycle, setCycle] = useState(1);
  const PHASES = { inhale: 4, hold: 4, exhale: 6, rest: 2 };
  const NEXT: Record<string, string> = { inhale: 'hold', hold: 'exhale', exhale: 'rest', rest: 'inhale' };
  const COLORS = { inhale: '#638ECB', hold: '#99CDD8', exhale: '#8AAEE0', rest: '#B1C9EF' };
  const LABELS = { inhale: 'Breathe In', hold: 'Hold', exhale: 'Breathe Out', rest: 'Rest' };

  useEffect(() => {
    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          setPhase((p) => {
            const next = NEXT[p] as typeof phase;
            if (next === 'inhale') setCycle((c) => c + 1);
            return next;
          });
          return PHASES[NEXT[phase] as typeof phase];
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const scale = phase === 'inhale' ? 1.3 : phase === 'exhale' ? 0.85 : 1;

  return (
    <motion.div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="bg-wellness-surface rounded-4xl p-8 max-w-sm w-full shadow-float text-center relative"
        initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}>
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-wellness-bg flex items-center justify-center hover:bg-wellness-mist/50 transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
        <h3 className="text-xl font-bold text-wellness-deep mb-1 pr-8" style={{ fontFamily: 'Playfair Display, serif' }}>
          4-4-6-2 Breathing
        </h3>
        <p className="text-sm text-muted-foreground mb-8">Cycle {cycle} of 4</p>

        <div className="flex items-center justify-center mb-8">
          <div className="relative w-48 h-48 flex items-center justify-center">
            {[1.8, 1.5, 1.2, 1.0].map((s, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{ background: `${COLORS[phase]}${20 + i * 10}` }}
                animate={{ scale: phase === 'inhale' ? [1, s] : [s, 1] }}
                transition={{ duration: PHASES[phase], ease: 'easeInOut' }}
                initial={false}
              >
                <div style={{ width: 160 - i * 20, height: 160 - i * 20 }} />
              </motion.div>
            ))}
            <motion.div
              className="relative w-32 h-32 rounded-full flex flex-col items-center justify-center z-10"
              style={{ background: COLORS[phase] }}
              animate={{ scale }}
              transition={{ duration: PHASES[phase], ease: 'easeInOut' }}
            >
              <span className="text-4xl font-bold text-white">{count}</span>
              <span className="text-xs text-white/80 font-medium">{LABELS[phase]}</span>
            </motion.div>
          </div>
        </div>

        <div className="flex justify-center gap-2">
          {(['inhale', 'hold', 'exhale', 'rest'] as const).map((p) => (
            <div key={p} className="h-1.5 rounded-full transition-all"
              style={{ width: phase === p ? 32 : 12, background: phase === p ? COLORS[p] : '#B1C9EF' }} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function MeditationModal({ onClose }: { onClose: () => void }) {
  const [minutes, setMinutes] = useState(5);
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(5 * 60);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setRemaining((r) => {
          if (r <= 1) { setRunning(false); return 0; }
          return r - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  const progress = 1 - remaining / (minutes * 60);

  return (
    <motion.div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="bg-wellness-surface rounded-4xl p-8 max-w-sm w-full shadow-float text-center relative"
        initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-wellness-bg flex items-center justify-center hover:bg-wellness-mist/50 transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
        <h3 className="text-xl font-bold text-wellness-deep mb-6 pt-4" style={{ fontFamily: 'Playfair Display, serif' }}>
          Meditation Timer
        </h3>

        {!running && remaining === minutes * 60 && (
          <div className="mb-6">
            <p className="text-sm text-muted-foreground mb-3">Select duration</p>
            <div className="flex justify-center gap-2">
              {[3, 5, 10, 15, 20].map((n) => (
                <button key={n}
                  onClick={() => { setMinutes(n); setRemaining(n * 60); }}
                  className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all ${minutes === n ? 'gradient-wellness text-white' : 'bg-wellness-bg text-wellness-deep'}`}>
                  {n}m
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-center mb-6">
          <div className="relative w-40 h-40">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" stroke="#D5DEEF" strokeWidth="8" fill="none" />
              <motion.circle cx="60" cy="60" r="54" stroke="#638ECB" strokeWidth="8" fill="none"
                strokeLinecap="round"
                strokeDasharray={339.3}
                strokeDashoffset={339.3 * (1 - progress)}
                transition={{ duration: 0.5 }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>
                {m}:{s.toString().padStart(2, '0')}
              </span>
              <span className="text-xs text-muted-foreground">{running ? 'meditating' : 'ready'}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <button onClick={() => setRunning(!running)}
            className="gradient-wellness text-white px-6 py-3 rounded-2xl font-semibold flex items-center gap-2">
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button onClick={() => { setRunning(false); setRemaining(minutes * 60); }}
            className="bg-wellness-bg px-4 py-3 rounded-2xl text-muted-foreground hover:text-wellness-deep transition-colors">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function AffirmationsPanel({ onClose }: { onClose: () => void }) {
  const [affIdx, setAffIdx] = useState(0);
  return (
    <motion.div className="glass rounded-3xl p-6" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Today's Affirmation</h2>
        <button onClick={onClose}
          className="w-8 h-8 rounded-full bg-wellness-bg flex items-center justify-center hover:bg-wellness-mist/50 transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      <motion.div
        key={affIdx}
        className="bg-gradient-to-br from-sage/30 to-sage/10 rounded-2xl p-6 text-center mb-4"
        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
      >
        <Sparkles className="w-5 h-5 text-forest mx-auto mb-3 opacity-60" />
        <p className="text-lg font-semibold text-wellness-deep leading-relaxed" style={{ fontFamily: 'Playfair Display, serif' }}>
          "{AFFIRMATIONS[affIdx]}"
        </p>
      </motion.div>
      <button onClick={() => setAffIdx((a) => (a + 1) % AFFIRMATIONS.length)}
        className="gradient-wellness text-white px-6 py-3 rounded-2xl font-semibold w-full flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4" /> Next Affirmation
      </button>
    </motion.div>
  );
}

function GroundingPanel({ onClose }: { onClose: () => void }) {
  const [groundStep, setGroundStep] = useState(0);
  return (
    <motion.div className="glass rounded-3xl p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>5-4-3-2-1 Grounding</h2>
        <button onClick={onClose}
          className="w-8 h-8 rounded-full bg-wellness-bg flex items-center justify-center hover:bg-wellness-mist/50 transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      <div className="space-y-3 mb-6">
        {GROUNDING_STEPS.map((step, i) => (
          <motion.div
            key={i}
            className={`flex items-center gap-3 p-4 rounded-2xl transition-all ${i <= groundStep ? 'bg-wellness-sky/20' : 'bg-wellness-bg/60 opacity-40'}`}
            animate={{ opacity: i <= groundStep ? 1 : 0.4 }}
          >
            <div className="w-9 h-9 rounded-xl bg-wellness-surface flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-bold text-wellness-calm">{step.n}</span>
            </div>
            <div className="flex-1">
              <p className="font-semibold text-wellness-deep text-sm">{step.sense}</p>
              <p className="text-xs text-muted-foreground">{step.detail}</p>
            </div>
            {i < groundStep && <Check className="w-4 h-4 text-serenity flex-shrink-0" />}
          </motion.div>
        ))}
      </div>
      {groundStep < 4 ? (
        <button onClick={() => setGroundStep((s) => s + 1)}
          className="gradient-wellness text-white px-6 py-3 rounded-2xl font-semibold w-full flex items-center justify-center gap-2">
          Found them — Next <ChevronRight className="w-4 h-4" />
        </button>
      ) : (
        <div className="text-center">
          <div className="w-12 h-12 bg-serenity/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Check className="w-6 h-6 text-serenity" />
          </div>
          <p className="text-wellness-deep font-semibold mb-3">You are grounded. Well done.</p>
          <button onClick={onClose} className="gradient-wellness text-white px-6 py-3 rounded-2xl font-semibold">
            Close
          </button>
        </div>
      )}
    </motion.div>
  );
}

function GratitudePanel({ onClose }: { onClose: () => void }) {
  const [gratitude, setGratitude] = useState(['', '', '']);
  const PROMPTS = ["I'm grateful for...", "Something that made me smile...", "A person I appreciate..."];
  return (
    <motion.div className="glass rounded-3xl p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Gratitude Journal</h2>
        <button onClick={onClose}
          className="w-8 h-8 rounded-full bg-wellness-bg flex items-center justify-center hover:bg-wellness-mist/50 transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      <p className="text-sm text-muted-foreground mb-5">What three things are you grateful for today?</p>
      <div className="space-y-3 mb-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-wellness-sky/20 flex items-center justify-center flex-shrink-0">
              <PenLine className="w-4 h-4 text-wellness-calm" />
            </div>
            <input
              value={gratitude[i]}
              onChange={(e) => setGratitude((g) => { const n = [...g]; n[i] = e.target.value; return n; })}
              placeholder={PROMPTS[i]}
              className="flex-1 bg-wellness-bg/60 rounded-xl px-4 py-2.5 text-sm text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40"
            />
          </div>
        ))}
      </div>
      <button className="gradient-wellness text-white px-6 py-3 rounded-2xl font-semibold w-full flex items-center justify-center gap-2">
        <BookHeart className="w-4 h-4" /> Save Gratitudes
      </button>
    </motion.div>
  );
}

export default function ToolkitPage() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <AppLayout>
      <AnimatePresence>
        {active === 'breathing' && <BreathingModal onClose={() => setActive(null)} />}
        {active === 'meditation' && <MeditationModal onClose={() => setActive(null)} />}
      </AnimatePresence>

      <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Wellness Toolkit</h1>
          <p className="text-muted-foreground mt-1">Tools to help you feel grounded, calm, and present.</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOLS.map((tool, i) => (
            <motion.button
              key={tool.id}
              onClick={() => setActive(tool.id)}
              className={`glass rounded-3xl p-5 text-left bg-gradient-to-br ${tool.bg} hover:shadow-medium transition-all group`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white/60 mb-3 group-hover:scale-110 transition-transform">
                <tool.icon className="w-5 h-5" style={{ color: tool.color }} />
              </div>
              <h3 className="font-bold text-wellness-deep mb-1">{tool.title}</h3>
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{tool.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium" style={{ color: tool.color }}>{tool.duration}</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-wellness-deep group-hover:translate-x-1 transition-all" />
              </div>
            </motion.button>
          ))}
        </div>

        {/* Inline panels for non-modal tools */}
        <AnimatePresence>
          {active === 'affirmations' && <AffirmationsPanel onClose={() => setActive(null)} />}
          {active === 'grounding' && <GroundingPanel onClose={() => setActive(null)} />}
          {active === 'gratitude' && <GratitudePanel onClose={() => setActive(null)} />}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
