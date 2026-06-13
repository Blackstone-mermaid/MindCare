'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { motion } from 'framer-motion';
import { Bell, Target, BarChart2, Sparkles, Heart, Check, Trash2, Award } from 'lucide-react';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';

type Notification = {
  id: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  title: string;
  message: string;
  time: Date;
  read: boolean;
};

const INITIAL_NOTIFS: Notification[] = [
  {
    id: '1', icon: Bell, color: '#638ECB', bg: '#EEF4FB',
    title: 'Daily Check-in',
    message: 'Good morning, Alex! How are you feeling today? Take a moment to log your mood.',
    time: new Date(Date.now() - 1000 * 60 * 20), read: false,
  },
  {
    id: '2', icon: Target, color: '#99CDD8', bg: '#EDF7F9',
    title: 'Goal Reminder',
    message: "Don't forget your daily walk — you're on a 3-day streak. Keep the momentum going.",
    time: new Date(Date.now() - 1000 * 60 * 90), read: false,
  },
  {
    id: '3', icon: BarChart2, color: '#395886', bg: '#EBF0F8',
    title: 'Weekly Insight',
    message: 'Your mood improved by 15% this week compared to last. Journaling seems to be helping.',
    time: new Date(Date.now() - 1000 * 60 * 60 * 5), read: true,
  },
  {
    id: '4', icon: Sparkles, color: '#657166', bg: '#EFF1EE',
    title: 'AI Suggestion',
    message: 'Based on your recent check-ins, a breathing session before bed might improve your sleep quality.',
    time: new Date(Date.now() - 1000 * 60 * 60 * 24), read: true,
  },
  {
    id: '5', icon: Award, color: '#F3C9B2', bg: '#FDF5F2',
    title: 'Wellness Milestone',
    message: "You've completed 7 consecutive daily check-ins. A new achievement badge has been added to your profile.",
    time: new Date(Date.now() - 1000 * 60 * 60 * 48), read: true,
  },
];

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState<Notification[]>(INITIAL_NOTIFS);

  const markRead   = (id: string) => setNotifs((n) => n.map((x) => x.id === id ? { ...x, read: true } : x));
  const dismiss    = (id: string) => setNotifs((n) => n.filter((x) => x.id !== id));
  const markAllRead = ()          => setNotifs((n) => n.map((x) => ({ ...x, read: true })));

  const unread = notifs.filter((n) => !n.read).length;

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-5">
        {/* Header */}
        <motion.div
          className="flex items-center justify-between"
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        >
          <div>
            <h1 className="text-2xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>
              Notifications
            </h1>
            {unread > 0 && (
              <p className="text-sm text-muted-foreground mt-0.5">{unread} unread</p>
            )}
          </div>
          {unread > 0 && (
            <button onClick={markAllRead}
              className="text-xs font-semibold text-wellness-calm hover:text-wellness-deep transition-colors flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Mark all read
            </button>
          )}
        </motion.div>

        {/* List */}
        <div className="space-y-3">
          {notifs.length === 0 && (
            <div className="glass rounded-3xl p-10 text-center">
              <div className="w-12 h-12 bg-wellness-mist/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Bell className="w-6 h-6 text-wellness-mist" />
              </div>
              <p className="text-muted-foreground font-medium">You're all caught up.</p>
              <p className="text-sm text-muted-foreground mt-1">New notifications will appear here.</p>
            </div>
          )}

          {notifs.map((notif, i) => (
            <motion.div
              key={notif.id}
              className={`glass rounded-3xl p-4 flex gap-3 cursor-pointer transition-all ${!notif.read ? 'bg-wellness-sky/10 border border-wellness-mist/40' : ''}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => markRead(notif.id)}
              whileHover={{ x: 2 }}
            >
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: notif.bg }}
              >
                <notif.icon className="w-5 h-5" style={{ color: notif.color }} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-bold ${!notif.read ? 'text-wellness-deep' : 'text-muted-foreground'}`}>
                    {notif.title}
                    {!notif.read && (
                      <span className="ml-2 inline-block w-2 h-2 rounded-full bg-wellness-calm align-middle" />
                    )}
                  </p>
                  <button
                    onClick={(e) => { e.stopPropagation(); dismiss(notif.id); }}
                    className="text-muted-foreground hover:text-red-400 transition-colors p-1 flex-shrink-0 rounded-lg hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{notif.message}</p>
                <p className="text-xs text-wellness-calm mt-1.5 font-medium">
                  {formatDistanceToNow(notif.time, { addSuffix: true })}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
