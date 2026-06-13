'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Plus, Flame, Check, Moon, Footprints, BookOpen, Brain, Droplets, X, Target } from 'lucide-react';

type Goal = {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  streak: number;
  completedToday: boolean;
  completionRate: number;
  target: string;
};

const INITIAL_GOALS: Goal[] = [
  { id: '1', label: 'Sleep before 11 PM',       icon: Moon,      color: '#638ECB', streak: 5, completedToday: true,  completionRate: 71, target: 'Daily' },
  { id: '2', label: 'Walk 30 minutes',           icon: Footprints,color: '#99CDD8', streak: 3, completedToday: false, completionRate: 57, target: 'Daily' },
  { id: '3', label: 'Journal daily',             icon: BookOpen,  color: '#F3C9B2', streak: 7, completedToday: true,  completionRate: 85, target: 'Daily' },
  { id: '4', label: 'Meditate 10 minutes',       icon: Brain,     color: '#CFD6C4', streak: 2, completedToday: false, completionRate: 43, target: 'Daily' },
  { id: '5', label: 'Drink 8 glasses of water',  icon: Droplets,  color: '#8AAEE0', streak: 4, completedToday: true,  completionRate: 64, target: 'Daily' },
];

function ProgressRing({ progress, color, size = 60 }: { progress: number; color: string; size?: number }) {
  const r    = size / 2 - 6;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#D5DEEF" strokeWidth={5} />
      <motion.circle
        cx={size/2} cy={size/2} r={r} fill="none" stroke={color}
        strokeWidth={5} strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ * (1 - progress / 100) }}
        transition={{ duration: 1, ease: 'easeOut' }}
      />
    </svg>
  );
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [showAdd, setShowAdd] = useState(false);
  const [newGoal, setNewGoal] = useState('');

  const toggleComplete = (id: string) => {
    setGoals((g) => g.map((goal) =>
      goal.id === id
        ? { ...goal, completedToday: !goal.completedToday, streak: !goal.completedToday ? goal.streak + 1 : Math.max(0, goal.streak - 1) }
        : goal
    ));
  };

  const totalStreak    = goals.reduce((a, g) => a + g.streak, 0);
  const completedToday = goals.filter((g) => g.completedToday).length;

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Goals & Habits</h1>
          <p className="text-muted-foreground mt-1">Small consistent steps create lasting change.</p>
        </motion.div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Today',        value: `${completedToday}/${goals.length}`, sub: 'completed',    color: '#638ECB' },
            { label: 'Total Streak', value: totalStreak,                         sub: 'days total',   color: '#99CDD8' },
            { label: 'Best',         value: '7',                                 sub: 'day streak',   color: '#F3C9B2' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              className="glass rounded-2xl p-4 text-center"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
              <p className="text-2xl font-bold" style={{ color: s.color, fontFamily: 'Playfair Display, serif' }}>{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.sub}</p>
            </motion.div>
          ))}
        </div>

        {/* Goals list */}
        <div className="space-y-3">
          {goals.map((goal, i) => (
            <motion.div
              key={goal.id}
              className={`glass rounded-3xl p-4 flex items-center gap-4 transition-all ${goal.completedToday ? 'bg-wellness-sky/10' : ''}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ x: 2 }}
            >
              {/* Progress ring */}
              <div className="relative flex-shrink-0">
                <ProgressRing progress={goal.completionRate} color={goal.color} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <goal.icon className="w-4 h-4" style={{ color: goal.color }} />
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${goal.completedToday ? 'text-wellness-deep' : 'text-muted-foreground'}`}>
                  {goal.label}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <div className="flex items-center gap-1">
                    <Flame className="w-3 h-3 text-wellness-calm" />
                    <span className="text-xs text-muted-foreground">{goal.streak}-day streak</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                  <span className="text-xs text-muted-foreground">{goal.completionRate}% rate</span>
                </div>
                <div className="mt-2 h-1 bg-wellness-mist/40 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: goal.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.completionRate}%` }}
                    transition={{ duration: 0.8, delay: i * 0.07 }}
                  />
                </div>
              </div>

              {/* Complete toggle */}
              <motion.button
                onClick={() => toggleComplete(goal.id)}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${
                  goal.completedToday ? 'gradient-wellness shadow-glow' : 'border-2 border-wellness-mist hover:border-wellness-calm'
                }`}
                whileTap={{ scale: 0.9 }}
              >
                {goal.completedToday && <Check className="w-4 h-4 text-white" />}
              </motion.button>
            </motion.div>
          ))}
        </div>

        {/* Add goal */}
        {showAdd ? (
          <motion.div className="glass rounded-3xl p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <input
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="What habit do you want to build?"
              className="w-full bg-wellness-bg rounded-xl px-4 py-3 text-sm text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40 mb-3"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (newGoal.trim()) {
                    setGoals((g) => [...g, {
                      id: Date.now().toString(), label: newGoal.trim(), icon: Target,
                      color: '#638ECB', streak: 0, completedToday: false, completionRate: 0, target: 'Daily',
                    }]);
                    setNewGoal(''); setShowAdd(false);
                  }
                }}
                className="flex-1 gradient-wellness text-white py-2.5 rounded-xl font-semibold text-sm"
              >
                Add Goal
              </button>
              <button
                onClick={() => setShowAdd(false)}
                className="w-10 h-10 rounded-xl bg-wellness-bg flex items-center justify-center text-muted-foreground hover:text-wellness-deep transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.button
            onClick={() => setShowAdd(true)}
            className="w-full glass rounded-3xl p-4 flex items-center gap-3 text-muted-foreground hover:text-wellness-deep hover:bg-wellness-mist/20 transition-all border-2 border-dashed border-wellness-mist/60"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium text-sm">Add a new goal</span>
          </motion.button>
        )}
      </div>
    </AppLayout>
  );
}
