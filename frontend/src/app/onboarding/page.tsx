'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Brain, ArrowRight, ArrowLeft, Check,
  Activity, Moon, Sunset, BookOpen, Shield, Users, Target, Sprout,
  MessageSquare, PenLine, Wind, Music, Footprints, Library,
  Smile, Meh, AlertCircle, AlertTriangle } from 'lucide-react';
import { usersApi } from '@/lib/api';

const STEPS = [
  { id: 'name',   title: "What should we call you?",           subtitle: "We'll use this to personalize your experience." },
  { id: 'age',    title: "What's your age range?",             subtitle: "This helps us tailor content appropriately." },
  { id: 'goals',  title: "What are your wellness goals?",      subtitle: "Choose everything that resonates with you." },
  { id: 'stress', title: "How stressed do you feel right now?",subtitle: "Be honest — there's no wrong answer." },
  { id: 'coping', title: "How do you prefer to cope?",         subtitle: "We'll suggest tools that match your style." },
];

const AGE_RANGES = ['13–17', '18–24', '25–34', '35–44', '45–54', '55+'];
const GOALS = [
  { icon: Activity,     label: 'Reduce stress & anxiety'              },
  { icon: Moon,         label: 'Improve sleep quality'                },
  { icon: Sunset,       label: 'Build mindfulness habits'             },
  { icon: BookOpen,     label: 'Process emotions through journaling'  },
  { icon: Shield,       label: 'Build resilience'                     },
  { icon: Users,        label: 'Improve relationships'                },
  { icon: Target,       label: 'Stay focused & productive'            },
  { icon: Sprout,       label: 'Personal growth'                      },
];
const STRESS_LEVELS = [
  { level: 1, icon: Smile,         label: 'Minimal',   sub: 'Feeling generally at ease',      color: '#99CDD8' },
  { level: 2, icon: Meh,           label: 'Low',        sub: 'A few things on my mind',        color: '#8AAEE0' },
  { level: 3, icon: Activity,      label: 'Moderate',   sub: 'Noticeable but manageable',      color: '#638ECB' },
  { level: 4, icon: AlertCircle,   label: 'High',       sub: 'Frequently overwhelmed',         color: '#B1C9EF' },
  { level: 5, icon: AlertTriangle, label: 'Very high',  sub: 'Struggling to cope',             color: '#F3C9B2' },
];
const COPING = [
  { icon: MessageSquare, label: 'Talking it out'        },
  { icon: PenLine,       label: 'Writing & journaling'  },
  { icon: Wind,          label: 'Meditation & breathing'},
  { icon: Music,         label: 'Music & creativity'    },
  { icon: Footprints,    label: 'Physical movement'     },
  { icon: Library,       label: 'Reading & learning'    },
];

export default function OnboardingPage() {
  const [step, setStep]     = useState(0);
  const [name, setName]     = useState('');
  const [age, setAge]       = useState('');
  const [goals, setGoals]   = useState<string[]>([]);
  const [stress, setStress] = useState(0);
  const [coping, setCoping] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const progress = ((step + 1) / STEPS.length) * 100;

  const canAdvance = () => {
    if (step === 0) return name.trim().length > 0;
    if (step === 1) return age !== '';
    if (step === 2) return goals.length > 0;
    if (step === 3) return stress > 0;
    if (step === 4) return coping.length > 0;
    return true;
  };

  const toggleGoal   = (l: string) => setGoals((g)  => g.includes(l) ? g.filter((x) => x !== l) : [...g, l]);
  const toggleCoping = (l: string) => setCoping((c) => c.includes(l) ? c.filter((x) => x !== l) : [...c, l]);

  async function finish() {
    if (!canAdvance()) return;
    setSaving(true);
    try {
      await usersApi.updateProfile({ name });
      await usersApi.updatePreferences({
        age_range: age,
        wellness_goals: goals,
        stress_level: stress,
        coping_methods: coping,
        primary_goal: goals[0],
      });
      const stored = JSON.parse(localStorage.getItem('mindcare_user') || '{}');
      localStorage.setItem('mindcare_user', JSON.stringify({ ...stored, name, onboarded: true }));
    } catch { /* non-fatal */ }
    window.location.href = '/dashboard';
  }

  return (
    <div className="min-h-screen bg-wellness-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-72 h-72 rounded-full bg-wellness-calm/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-serenity/15 blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 gradient-wellness rounded-2xl flex items-center justify-center shadow-glow">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>MindCare AI</span>
        </div>

        <div className="mb-8">
          <div className="flex justify-between text-xs text-muted-foreground mb-2">
            <span>Step {step + 1} of {STEPS.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <div className="h-2 bg-wellness-mist/50 rounded-full overflow-hidden">
            <motion.div className="h-full gradient-wellness rounded-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
          </div>
          <div className="flex justify-between mt-3">
            {STEPS.map((s, i) => (
              <div key={s.id} className="w-2 h-2 rounded-full transition-all" style={{ background: i <= step ? '#638ECB' : '#B1C9EF' }} />
            ))}
          </div>
        </div>

        <div className="glass-strong rounded-4xl p-8 shadow-float min-h-[360px] flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }} className="flex-1 flex flex-col">
              <h2 className="text-2xl font-bold text-wellness-deep mb-1" style={{ fontFamily: 'Playfair Display, serif' }}>{STEPS[step].title}</h2>
              <p className="text-sm text-muted-foreground mb-6">{STEPS[step].subtitle}</p>

              {step === 0 && (
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" autoFocus
                  className="w-full bg-wellness-bg/60 border border-wellness-mist/40 rounded-2xl px-4 py-3 text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40 text-lg font-medium" />
              )}
              {step === 1 && (
                <div className="grid grid-cols-3 gap-3">
                  {AGE_RANGES.map((a) => (
                    <button key={a} onClick={() => setAge(a)}
                      className={`py-3 rounded-2xl font-semibold text-sm transition-all ${age === a ? 'gradient-wellness text-white shadow-glow' : 'bg-wellness-bg/60 text-wellness-deep hover:bg-wellness-mist/40'}`}>
                      {a}
                    </button>
                  ))}
                </div>
              )}
              {step === 2 && (
                <div className="grid grid-cols-2 gap-2">
                  {GOALS.map((g) => (
                    <button key={g.label} onClick={() => toggleGoal(g.label)}
                      className={`flex items-center gap-2 p-3 rounded-2xl text-left text-sm font-medium transition-all border-2 ${goals.includes(g.label) ? 'bg-wellness-sky/20 text-wellness-deep border-wellness-calm/50' : 'bg-wellness-bg/60 text-muted-foreground hover:bg-wellness-mist/30 border-transparent'}`}>
                      <g.icon className="w-4 h-4 flex-shrink-0" style={{ color: goals.includes(g.label) ? '#638ECB' : undefined }} />
                      <span className="leading-tight">{g.label}</span>
                      {goals.includes(g.label) && <Check className="w-3 h-3 ml-auto text-wellness-calm flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
              {step === 3 && (
                <div className="space-y-3">
                  {STRESS_LEVELS.map((s) => (
                    <button key={s.level} onClick={() => setStress(s.level)}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all border-2 ${stress === s.level ? 'border-wellness-calm/60 bg-wellness-sky/20' : 'bg-wellness-bg/60 hover:bg-wellness-mist/30 border-transparent'}`}>
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${s.color}30` }}>
                        <s.icon className="w-5 h-5" style={{ color: s.color }} />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-wellness-deep text-sm">{s.label}</p>
                        <p className="text-xs text-muted-foreground">{s.sub}</p>
                      </div>
                      <div className="ml-auto flex gap-1">
                        {Array.from({ length: s.level }).map((_, i) => <div key={i} className="w-1.5 h-4 rounded-full" style={{ background: s.color }} />)}
                        {Array.from({ length: 5 - s.level }).map((_, i) => <div key={i} className="w-1.5 h-4 rounded-full bg-wellness-mist/40" />)}
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {step === 4 && (
                <div className="grid grid-cols-2 gap-2">
                  {COPING.map((c) => (
                    <button key={c.label} onClick={() => toggleCoping(c.label)}
                      className={`flex items-center gap-2 p-3 rounded-2xl text-sm font-medium transition-all border-2 ${coping.includes(c.label) ? 'bg-wellness-sky/20 text-wellness-deep border-wellness-calm/50' : 'bg-wellness-bg/60 text-muted-foreground hover:bg-wellness-mist/30 border-transparent'}`}>
                      <c.icon className="w-4 h-4 flex-shrink-0" style={{ color: coping.includes(c.label) ? '#638ECB' : undefined }} />
                      <span>{c.label}</span>
                      {coping.includes(c.label) && <Check className="w-3 h-3 ml-auto text-wellness-calm" />}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <button onClick={() => setStep((s) => s - 1)}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-wellness-bg/60 text-muted-foreground hover:text-wellness-deep font-semibold text-sm transition-all">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <motion.button onClick={() => canAdvance() && setStep((s) => s + 1)} disabled={!canAdvance()}
                className="flex-1 gradient-wellness text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-40 shadow-glow hover:opacity-90 transition-opacity"
                whileTap={{ scale: 0.98 }}>
                Continue <ArrowRight className="w-4 h-4" />
              </motion.button>
            ) : (
              <motion.button onClick={finish} disabled={!canAdvance() || saving}
                className="flex-1 gradient-wellness text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-40 shadow-glow hover:opacity-90 transition-opacity"
                whileTap={{ scale: 0.98 }}>
                {saving ? 'Saving...' : 'Start My Journey'} {!saving && <ArrowRight className="w-4 h-4" />}
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
