'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { SmilePlus, Smile, Meh, Frown, CloudRain, TrendingUp, Calendar, Activity } from 'lucide-react';
import { useState } from 'react';

const WEEKLY_DATA = [
  { day: 'Mon', mood: 3.5 }, { day: 'Tue', mood: 4.2 }, { day: 'Wed', mood: 2.8 },
  { day: 'Thu', mood: 4.5 }, { day: 'Fri', mood: 3.9 }, { day: 'Sat', mood: 4.3 }, { day: 'Sun', mood: 4.8 },
];

const MONTHLY_DATA = [
  { week: 'W1', mood: 3.2 }, { week: 'W2', mood: 3.8 },
  { week: 'W3', mood: 4.1 }, { week: 'W4', mood: 4.4 },
];

const EMOTION_DATA = [
  { name: 'Calm',    value: 35, color: '#638ECB' },
  { name: 'Happy',   value: 28, color: '#99CDD8' },
  { name: 'Anxious', value: 18, color: '#F3C9B2' },
  { name: 'Tired',   value: 12, color: '#CFD6C4' },
  { name: 'Sad',     value:  7, color: '#B1C9EF' },
];

const MOOD_COLORS: Record<number, string> = { 5: '#638ECB', 4: '#99CDD8', 3: '#B1C9EF', 2: '#FDEBD3', 1: '#F3C9B2' };
const MOOD_ICONS = [CloudRain, Frown, Meh, Smile, SmilePlus];

const INITIAL_CALENDAR = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  mood: (i % 5) + 1,
}));

const SUMMARY_CARDS = [
  {
    label: 'Avg This Week',
    value: '4.0',
    sub: 'out of 5',
    icon: Activity,
    color: '#638ECB',
    bg: 'from-wellness-sky/20 to-wellness-calm/5',
  },
  {
    label: 'Best Day',
    value: 'Thursday',
    sub: 'highest mood',
    icon: TrendingUp,
    color: '#99CDD8',
    bg: 'from-serenity/20 to-serenity/5',
  },
  {
    label: 'Most Common',
    value: 'Calm',
    sub: 'this month',
    icon: Smile,
    color: '#8AAEE0',
    bg: 'from-sand/40 to-sand/10',
  },
];

export default function MoodPage() {
  const [calendarData, setCalendarData] = useState(INITIAL_CALENDAR);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  function logMood(day: number, mood: number) {
    setCalendarData((prev) => prev.map((d) => d.day === day ? { ...d, mood } : d));
    setSelectedDay(day);
  }

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>
            Mood Tracking
          </h1>
          <p className="text-muted-foreground mt-1">Your emotional journey, visualized with care.</p>
        </motion.div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          {SUMMARY_CARDS.map((s, i) => (
            <motion.div
              key={s.label}
              className={`glass rounded-3xl p-4 bg-gradient-to-br ${s.bg}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <p className="text-xs text-muted-foreground mb-2">{s.label}</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/60">
                  <s.icon className="w-4 h-4" style={{ color: s.color }} />
                </div>
                <div>
                  <p className="font-bold text-wellness-deep text-sm leading-tight">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.sub}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Weekly area chart */}
        <motion.div
          className="glass rounded-3xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="font-bold text-wellness-deep mb-1" style={{ fontFamily: 'Playfair Display, serif' }}>Weekly Trend</h2>
          <p className="text-xs text-muted-foreground mb-4">Past 7 days</p>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={WEEKLY_DATA}>
              <defs>
                <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#638ECB" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#638ECB" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9AAFCC' }} axisLine={false} tickLine={false} />
              <YAxis domain={[1, 5]} ticks={[1,2,3,4,5]} tick={{ fontSize: 10, fill: '#9AAFCC' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#F0F3FA', border: 'none', borderRadius: 12, fontSize: 12 }} formatter={(v: number) => [v.toFixed(1), 'Mood']} />
              <Area type="monotone" dataKey="mood" stroke="#638ECB" strokeWidth={3}
                fill="url(#wg)" dot={{ fill: '#638ECB', r: 5, strokeWidth: 0 }}
                activeDot={{ r: 7, fill: '#395886' }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Monthly bars */}
          <motion.div
            className="glass rounded-3xl p-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="font-bold text-wellness-deep mb-1" style={{ fontFamily: 'Playfair Display, serif' }}>Monthly Overview</h2>
            <p className="text-xs text-muted-foreground mb-4">Weekly averages this month</p>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={MONTHLY_DATA} barSize={32}>
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#9AAFCC' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 5]} hide />
                <Tooltip contentStyle={{ background: '#F0F3FA', border: 'none', borderRadius: 12, fontSize: 12 }} formatter={(v: number) => [v.toFixed(1), 'Avg Mood']} />
                <Bar dataKey="mood" radius={[8, 8, 0, 0]}>
                  {MONTHLY_DATA.map((_, i) => (
                    <Cell key={i} fill={i === 3 ? '#395886' : '#8AAEE0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Emotion donut */}
          <motion.div
            className="glass rounded-3xl p-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
          >
            <h2 className="font-bold text-wellness-deep mb-1" style={{ fontFamily: 'Playfair Display, serif' }}>Emotion Distribution</h2>
            <p className="text-xs text-muted-foreground mb-2">This month</p>
            <div className="flex items-center">
              <ResponsiveContainer width="60%" height={140}>
                <PieChart>
                  <Pie data={EMOTION_DATA} innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value" strokeWidth={0}>
                    {EMOTION_DATA.map((e, i) => (
                      <Cell key={i} fill={e.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 flex-1">
                {EMOTION_DATA.map((e) => (
                  <div key={e.name} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: e.color }} />
                    <span className="text-xs text-muted-foreground flex-1">{e.name}</span>
                    <span className="text-xs font-semibold text-wellness-deep">{e.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Mood calendar */}
        <motion.div
          className="glass rounded-3xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-wellness-calm" />
            <h2 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Mood Calendar — June 2025</h2>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {['S','M','T','W','T','F','S'].map((d, i) => (
              <div key={i} className="text-center text-xs text-muted-foreground font-semibold pb-1">{d}</div>
            ))}
            {calendarData.map(({ day, mood }) => {
              const MoodIcon = MOOD_ICONS[mood - 1];
              return (
                <motion.div
                  key={day}
                  className="aspect-square rounded-xl flex flex-col items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                  style={{ background: `${MOOD_COLORS[mood]}30` }}
                  whileHover={{ scale: 1.1 }}
                  onClick={() => logMood(day, mood === 5 ? 1 : mood + 1)}
                  title={`Day ${day} — click to update mood`}
                >
                  <span className="text-[10px] font-semibold text-wellness-deep leading-none">{day}</span>
                  <MoodIcon className="w-2.5 h-2.5 mt-0.5" style={{ color: MOOD_COLORS[mood] }} />
                </motion.div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 flex-wrap">
            {Object.entries(MOOD_COLORS).reverse().map(([k, color]) => {
              const Icon = MOOD_ICONS[parseInt(k) - 1];
              return (
                <div key={k} className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-md flex items-center justify-center" style={{ background: `${color}40` }}>
                    <Icon className="w-2.5 h-2.5" style={{ color }} />
                  </div>
                  <span className="text-xs text-muted-foreground">{['Struggling','Low','Okay','Good','Great'][parseInt(k)-1]}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
