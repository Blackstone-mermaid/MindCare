'use client';

import Link from 'next/link';

import { AppLayout } from '@/components/layout/app-layout';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  User, Bell, Shield, ChevronRight, Camera, Award, Flame,
  BookOpen, BarChart2, Heart, Edit2, Check,
  Zap, MessageCircle, Calendar, Star, Trophy, Target
} from 'lucide-react';

const BADGES = [
  { icon: Flame,         label: '7-Day Streak',   color: '#F3C9B2', bg: '#FDF5F2', earned: true  },
  { icon: BookOpen,      label: 'First Journal',   color: '#638ECB', bg: '#EEF4FB', earned: true  },
  { icon: Heart,         label: 'Mindful Week',    color: '#99CDD8', bg: '#EDF7F9', earned: true  },
  { icon: MessageCircle, label: '50 Chats',        color: '#8AAEE0', bg: '#EDF2FA', earned: false },
  { icon: Star,          label: '30-Day Streak',   color: '#CFD6C4', bg: '#F3F5F1', earned: false },
  { icon: Trophy,        label: 'Wellness Pro',    color: '#657166', bg: '#EFF1EE', earned: false },
];

const STATS = [
  { icon: Flame,    label: 'Day Streak',      value: '7',  color: '#F3C9B2' },
  { icon: BookOpen, label: 'Journal Entries', value: '21', color: '#638ECB' },
  { icon: BarChart2,label: 'Mood Check-ins',  value: '34', color: '#99CDD8' },
  { icon: Heart,    label: 'Sessions',        value: '12', color: '#CFD6C4' },
];

const NOTIFICATION_SETTINGS = [
  { label: 'Daily Check-in',        desc: 'Gentle reminder to log your mood',          key: 'checkin'    },
  { label: 'Goal Reminders',        desc: 'Nudges for your daily habits',              key: 'goals'      },
  { label: 'Weekly Insights',       desc: 'Your mood & wellness summary',              key: 'insights'   },
  { label: 'Motivational Messages', desc: 'Uplifting messages from your AI companion', key: 'motivation' },
];

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`relative w-11 h-6 rounded-full transition-colors ${on ? 'bg-wellness-calm' : 'bg-wellness-mist'}`}
    >
      <motion.div
        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
        animate={{ left: on ? 24 : 4 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
    </button>
  );
}

export default function ProfilePage() {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('Alex Johnson');
  const [tempName, setTempName] = useState(displayName);
  const [notifications, setNotifications] = useState<Record<string, boolean>>({
    checkin: true, goals: true, insights: true, motivation: false,
  });

  const toggleNotif = (key: string) =>
    setNotifications((n) => ({ ...n, [key]: !n[key] }));

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-5">
        {/* Profile header */}
        <motion.div
          className="glass rounded-4xl p-6 flex flex-col sm:flex-row items-center gap-5"
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        >
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 gradient-wellness rounded-3xl flex items-center justify-center shadow-glow">
              <User className="w-9 h-9 text-white" />
            </div>
            <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-soft border border-wellness-mist/40">
              <Camera className="w-3.5 h-3.5 text-wellness-calm" />
            </button>
          </div>

          <div className="flex-1 text-center sm:text-left">
            {editing ? (
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <input
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="bg-wellness-bg/60 border border-wellness-mist/40 rounded-xl px-3 py-1.5 text-wellness-deep font-bold outline-none focus:ring-2 focus:ring-wellness-calm/40"
                />
                <button
                  onClick={() => { setDisplayName(tempName); setEditing(false); }}
                  className="w-8 h-8 gradient-wellness rounded-xl flex items-center justify-center"
                >
                  <Check className="w-4 h-4 text-white" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h1 className="text-xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>
                  {displayName}
                </h1>
                <button onClick={() => { setTempName(displayName); setEditing(true); }}>
                  <Edit2 className="w-4 h-4 text-muted-foreground hover:text-wellness-deep transition-colors" />
                </button>
              </div>
            )}
            <p className="text-sm text-muted-foreground mt-0.5">Member since June 2025</p>
            <div className="flex items-center gap-1.5 mt-2 justify-center sm:justify-start">
              <div className="w-2 h-2 rounded-full bg-serenity" />
              <span className="text-xs text-muted-foreground font-medium">Active · Free Plan</span>
            </div>
          </div>

          <button className="gradient-wellness text-white text-xs font-bold px-4 py-2 rounded-xl shadow-glow hover:opacity-90 transition-opacity">
            Upgrade
          </button>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              className="glass rounded-2xl p-3 text-center"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <s.icon className="w-4 h-4 mx-auto mb-1" style={{ color: s.color }} />
              <p className="text-lg font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>{s.value}</p>
              <p className="text-[10px] text-muted-foreground leading-tight">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Badges */}
        <motion.div className="glass rounded-3xl p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-wellness-calm" />
            <h2 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Achievements</h2>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {BADGES.map((b, i) => (
              <motion.div
                key={b.label}
                className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all ${b.earned ? '' : 'opacity-35'}`}
                style={{ background: b.bg }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: b.earned ? 1 : 0.35, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.06 }}
                title={b.label}
              >
                <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-white/60">
                  <b.icon className="w-4 h-4" style={{ color: b.color }} />
                </div>
                <span className="text-[10px] text-center text-muted-foreground leading-tight font-medium">{b.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div className="glass rounded-3xl p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-wellness-calm" />
            <h2 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Notifications</h2>
          </div>
          <div className="space-y-4">
            {NOTIFICATION_SETTINGS.map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-wellness-deep">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <Toggle on={notifications[item.key]} onChange={() => toggleNotif(item.key)} />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Privacy & Settings */}
        <motion.div className="glass rounded-3xl p-5 space-y-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-5 h-5 text-wellness-calm" />
            <h2 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Privacy & Account</h2>
          </div>
          {[
            { label: 'Change Email',    desc: 'alex@example.com',                    danger: false },
            { label: 'Change Password', desc: 'Last changed 30 days ago',            danger: false },
            { label: 'Data & Privacy',  desc: 'Manage your data',                    danger: false },
            { label: 'Delete Account',  desc: 'Permanently remove your account',     danger: true  },
          ].map((item) => (
            <button key={item.label}
              className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all ${item.danger ? 'hover:bg-red-50' : 'hover:bg-wellness-mist/20'}`}>
              <div className="text-left">
                <p className={`text-sm font-medium ${item.danger ? 'text-red-400' : 'text-wellness-deep'}`}>{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          ))}
        </motion.div>

        {/* Wellness preferences */}
        <motion.div className="glass rounded-3xl p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-wellness-calm" />
            <h2 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Wellness Preferences</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Primary Goal',          value: 'Reduce stress & anxiety'    },
              { label: 'Preferred Coping Style', value: 'Breathing & meditation'    },
              { label: 'Check-in Frequency',     value: 'Daily'                      },
              { label: 'AI Tone',                value: 'Warm & supportive'          },
            ].map((pref) => (
              <div key={pref.label} className="flex items-center justify-between py-2 border-b border-wellness-mist/30 last:border-0">
                <span className="text-xs text-muted-foreground">{pref.label}</span>
                <span className="text-sm font-semibold text-wellness-deep">{pref.value}</span>
              </div>
            ))}
          </div>
          <Link href="/onboarding" className="mt-4 w-full text-center text-sm text-wellness-calm hover:text-wellness-deep font-medium transition-colors flex items-center justify-center gap-1">
            Edit Preferences <ChevronRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </AppLayout>
  );
}
