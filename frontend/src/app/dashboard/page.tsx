'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import {
  MessageCircle, Mic, BookOpen, Wind, TrendingUp, TrendingDown,
  Minus, Flame, Sparkles, ChevronRight, Sun, Moon, Coffee,
  Smile, SmilePlus, Meh, Frown, CloudRain
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';

const MOOD_DATA = [
  { day: 'Mon', mood: 3.5 }, { day: 'Tue', mood: 4 }, { day: 'Wed', mood: 3 },
  { day: 'Thu', mood: 4.5 }, { day: 'Fri', mood: 3.8 }, { day: 'Sat', mood: 4.2 }, { day: 'Sun', mood: 4.7 },
];

const MOODS = [
  { icon: SmilePlus, label: 'Great', value: 5, color: '#99CDD8', bg: '#EDF7F9' },
  { icon: Smile, label: 'Good', value: 4, color: '#638ECB', bg: '#EEF4FB' },
  { icon: Meh, label: 'Okay', value: 3, color: '#8AAEE0', bg: '#EDF2FA' },
  { icon: Frown, label: 'Low', value: 2, color: '#B1C9EF', bg: '#F0F5FC' },
  { icon: CloudRain, label: 'Struggling', value: 1, color: '#FDEBD3', bg: '#FEF8F3' },
];

const INSIGHTS = [
  { icon: TrendingDown, color: '#638ECB', text: 'Stress decreased 23% this week' },
  { icon: TrendingUp, color: '#99CDD8', text: 'Sleep quality improved by 15%' },
  { icon: Flame, color: '#F3C9B2', text: 'Journaling streak: 7 consecutive days' },
  { icon: Minus, color: '#B1C9EF', text: 'Mood consistent — no major dips' },
];

const QUICK_ACTIONS = [
  { label: 'Start Chat', icon: MessageCircle, href: '/chat', gradient: 'gradient-wellness', text: 'text-white' },
  { label: 'Voice Session', icon: Mic, href: '/voice', gradient: 'gradient-calm', text: 'text-white' },
  { label: 'Journal Entry', icon: BookOpen, href: '/journal', bg: 'bg-sand', text: 'text-wellness-deep' },
  { label: 'Breathe', icon: Wind, href: '/toolkit', bg: 'bg-sage/60', text: 'text-forest' },
];

const GREETING_ICONS: Record<string, React.ElementType> = {
  morning: Sun, afternoon: Coffee, evening: Moon,
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good Morning', key: 'morning' };
  if (h < 17) return { text: 'Good Afternoon', key: 'afternoon' };
  return { text: 'Good Evening', key: 'evening' };
}

export default function DashboardPage() {
  const greeting = getGreeting();
  const GreetingIcon = GREETING_ICONS[greeting.key];
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div className="flex items-center justify-between" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
              <GreetingIcon className="w-4 h-4" />
              <span>{greeting.text}</span>
            </div>
            <h1 className="text-2xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>
              Welcome back, Alex
            </h1>
          </div>
          <div className="glass rounded-2xl px-4 py-2 flex items-center gap-2">
            <Flame className="w-5 h-5 text-wellness-calm" />
            <span className="font-bold text-wellness-deep">7</span>
            <span className="text-sm text-muted-foreground">day streak</span>
          </div>
        </motion.div>

        {/* Wellness score + quick stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Wellness Score', value: '82', unit: '/100', color: '#638ECB', bg: 'from-wellness-sky/20 to-wellness-calm/10' },
            { label: 'This Week', value: '+8', unit: '%', color: '#99CDD8', bg: 'from-serenity/20 to-serenity/5' },
            { label: 'Check-ins', value: '21', unit: ' days', color: '#F3C9B2', bg: 'from-peach/30 to-peach/10' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              className={`glass rounded-3xl p-4 bg-gradient-to-br ${stat.bg}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <p className="text-xs text-muted-foreground font-medium mb-2">{stat.label}</p>
              <p className="text-2xl font-bold" style={{ color: stat.color, fontFamily: 'Playfair Display, serif' }}>
                {stat.value}<span className="text-sm font-normal opacity-60">{stat.unit}</span>
              </p>
            </motion.div>
          ))}
        </div>

        {/* Daily check-in */}
        <motion.div className="glass rounded-3xl p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-wellness-calm" />
            <h2 className="font-bold text-wellness-deep">How are you feeling today?</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {MOODS.map((mood, i) => (
              <motion.button
                key={mood.label}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-wellness-mist/30 transition-all flex-shrink-0 min-w-[80px] border-2 border-transparent hover:border-wellness-calm/30"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.06 }}
              >
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: mood.bg }}>
                  <mood.icon className="w-5 h-5" style={{ color: mood.color }} />
                </div>
                <span className="text-xs font-medium text-muted-foreground">{mood.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Mood chart */}
          <motion.div className="glass rounded-3xl p-6" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-wellness-deep">This Week's Mood</h2>
              <Link href="/mood" className="text-xs text-wellness-calm hover:text-wellness-deep flex items-center gap-1">
                View all <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={MOOD_DATA}>
                <defs>
                  <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#638ECB" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#638ECB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9AAFCC' }} axisLine={false} tickLine={false} />
                <YAxis domain={[1, 5]} hide />
                <Tooltip contentStyle={{ background: '#F0F3FA', border: 'none', borderRadius: 12, fontSize: 12 }} formatter={(v: number) => [v.toFixed(1), 'Mood']} />
                <Area type="monotone" dataKey="mood" stroke="#638ECB" strokeWidth={2.5} fill="url(#moodGrad)" dot={{ fill: '#638ECB', r: 4, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Insights */}
          <motion.div className="glass rounded-3xl p-6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 }}>
            <h2 className="font-bold text-wellness-deep mb-4">Personalized Insights</h2>
            <div className="space-y-3">
              {INSIGHTS.map((ins, i) => (
                <motion.div
                  key={i}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-wellness-bg/60"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.07 }}
                >
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-wellness-surface">
                    <ins.icon className="w-4 h-4" style={{ color: ins.color }} />
                  </div>
                  <span className="text-sm text-wellness-deep font-medium">{ins.text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quick actions */}
        <motion.div className="glass rounded-3xl p-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <h2 className="font-bold text-wellness-deep mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {QUICK_ACTIONS.map((action, i) => (
              <Link key={action.label} href={action.href}>
                <motion.div
                  className={`rounded-2xl p-4 flex flex-col items-center gap-2 cursor-pointer transition-all hover:shadow-medium ${action.gradient || action.bg}`}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.06 }}
                >
                  <action.icon className={`w-6 h-6 ${action.text}`} />
                  <span className={`text-sm font-semibold ${action.text}`}>{action.label}</span>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
