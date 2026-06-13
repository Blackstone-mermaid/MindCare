'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import {
  Plus, Search, Calendar, X, BookOpen, TrendingUp,
  SmilePlus, Smile, Meh, Frown, CloudRain, Tag, Check
} from 'lucide-react';
import { format } from 'date-fns';

const MOOD_OPTIONS = [
  { icon: SmilePlus, label: 'Great', color: '#99CDD8', bg: '#EDF7F9' },
  { icon: Smile,    label: 'Good',  color: '#638ECB', bg: '#EEF4FB' },
  { icon: Meh,      label: 'Okay',  color: '#8AAEE0', bg: '#EDF2FA' },
  { icon: Frown,    label: 'Low',   color: '#B1C9EF', bg: '#F0F5FC' },
  { icon: CloudRain,label: 'Struggling', color: '#F3C9B2', bg: '#FEF8F3' },
];

type Entry = {
  id: string;
  title: string;
  content: string;
  mood: typeof MOOD_OPTIONS[0];
  tags: string[];
  date: Date;
};

const INITIAL_ENTRIES: Entry[] = [
  {
    id: '1',
    title: 'Finding calm in the chaos',
    content: 'Today was hectic but I managed to find 10 minutes of quiet before bed. It made a real difference. I noticed my breathing slowing down and my mind becoming clearer.',
    mood: MOOD_OPTIONS[1],
    tags: ['mindfulness', 'sleep'],
    date: new Date(2025, 5, 1),
  },
  {
    id: '2',
    title: 'Feeling proud today',
    content: 'I completed the breathing exercise for the 7th day in a row. Small wins matter. This streak is teaching me that consistency is more about showing up than performing perfectly.',
    mood: MOOD_OPTIONS[0],
    tags: ['achievement', 'breathing'],
    date: new Date(2025, 4, 31),
  },
  {
    id: '3',
    title: 'Hard day at work',
    content: "The presentation didn't go as well as I hoped. I'm trying to remember that one bad day doesn't define my competence. Talked to the AI companion and it helped me reframe.",
    mood: MOOD_OPTIONS[2],
    tags: ['work', 'stress'],
    date: new Date(2025, 4, 29),
  },
];

export default function JournalPage() {
  const [entries, setEntries] = useState<Entry[]>(INITIAL_ENTRIES);
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newMood, setNewMood] = useState(MOOD_OPTIONS[1]);
  const [tagInput, setTagInput] = useState('');
  const [newTags, setNewTags] = useState<string[]>([]);
  const [selected, setSelected] = useState<Entry | null>(null);

  const filtered = entries.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.content.toLowerCase().includes(search.toLowerCase())
  );

  const saveEntry = () => {
    if (!newContent.trim()) return;
    setEntries((prev) => [{
      id: Date.now().toString(),
      title: newTitle || 'Untitled entry',
      content: newContent,
      mood: newMood,
      tags: newTags,
      date: new Date(),
    }, ...prev]);
    setShowNew(false);
    setNewTitle(''); setNewContent(''); setNewTags([]); setNewMood(MOOD_OPTIONS[1]);
  };

  return (
    <AppLayout>
      <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <motion.div className="flex items-center justify-between" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div>
            <h1 className="text-2xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Journal</h1>
            <p className="text-muted-foreground text-sm mt-0.5">{entries.length} entries</p>
          </div>
          <motion.button
            onClick={() => setShowNew(true)}
            className="gradient-wellness text-white px-4 py-2.5 rounded-2xl font-semibold text-sm flex items-center gap-2 shadow-glow"
            whileTap={{ scale: 0.97 }}
          >
            <Plus className="w-4 h-4" /> New Entry
          </motion.button>
        </motion.div>

        {/* Insight card */}
        <motion.div className="glass rounded-3xl p-4 flex items-center gap-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <div className="w-10 h-10 bg-wellness-sky/20 rounded-2xl flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-wellness-calm" />
          </div>
          <div>
            <p className="text-sm font-semibold text-wellness-deep">AI Insight</p>
            <p className="text-xs text-muted-foreground">Your recent entries show a trend toward more positive framing. Journaling is working.</p>
          </div>
        </motion.div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your journal..."
            className="w-full glass rounded-2xl pl-10 pr-4 py-3 text-sm text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40"
          />
        </div>

        {/* New entry form */}
        <AnimatePresence>
          {showNew && (
            <motion.div
              className="glass rounded-3xl p-5 space-y-4"
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>New Entry</h2>
                <button onClick={() => setShowNew(false)}
                  className="w-8 h-8 rounded-full bg-wellness-bg flex items-center justify-center hover:bg-wellness-mist/50 transition-colors">
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Give your entry a title (optional)"
                className="w-full bg-wellness-bg/60 rounded-xl px-4 py-2.5 text-sm text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40" />

              <textarea value={newContent} onChange={(e) => setNewContent(e.target.value)}
                placeholder="What's on your mind? Write freely..."
                rows={5}
                className="w-full bg-wellness-bg/60 rounded-xl px-4 py-3 text-sm text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40 resize-none leading-relaxed" />

              {/* Mood selector */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">How are you feeling?</p>
                <div className="flex gap-2">
                  {MOOD_OPTIONS.map((m) => (
                    <button key={m.label} onClick={() => setNewMood(m)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-110 ${newMood.label === m.label ? 'ring-2 ring-wellness-calm scale-110' : ''}`}
                      style={{ background: m.bg }}>
                      <m.icon className="w-5 h-5" style={{ color: m.color }} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">Tags</p>
                <div className="flex flex-wrap gap-2 mb-2">
                  {newTags.map((t) => (
                    <span key={t} className="text-xs bg-wellness-sky/20 text-wellness-deep px-2.5 py-1 rounded-lg flex items-center gap-1">
                      <Tag className="w-3 h-3" />{t}
                      <button onClick={() => setNewTags((tags) => tags.filter((x) => x !== t))}><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
                <input value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && tagInput.trim()) {
                      setNewTags((t) => [...t, tagInput.trim()]); setTagInput('');
                    }
                  }}
                  placeholder="Add tag + Enter"
                  className="bg-wellness-bg/60 rounded-xl px-3 py-2 text-xs text-wellness-deep placeholder-muted-foreground outline-none focus:ring-1 focus:ring-wellness-calm/40 w-40" />
              </div>

              <button onClick={saveEntry}
                className="gradient-wellness text-white px-6 py-3 rounded-2xl font-semibold w-full flex items-center justify-center gap-2">
                <Check className="w-4 h-4" /> Save Entry
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Entry list */}
        <div className="space-y-3">
          {filtered.map((entry, i) => (
            <motion.div
              key={entry.id}
              className="glass rounded-3xl p-5 cursor-pointer hover:shadow-medium transition-all"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -2 }}
              onClick={() => setSelected(entry)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: entry.mood.bg }}>
                      <entry.mood.icon className="w-3.5 h-3.5" style={{ color: entry.mood.color }} />
                    </div>
                    <h3 className="font-bold text-wellness-deep text-sm truncate">{entry.title}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{entry.content}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {format(entry.date, 'MMM d, yyyy')}
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {entry.tags.map((t) => (
                        <span key={t} className="text-xs bg-wellness-sky/20 text-wellness-calm px-2 py-0.5 rounded-md">#{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <BookOpen className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* View entry modal */}
        <AnimatePresence>
          {selected && (
            <motion.div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}>
              <motion.div className="bg-wellness-surface rounded-4xl p-6 max-w-lg w-full shadow-float"
                initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: selected.mood.bg }}>
                        <selected.mood.icon className="w-4 h-4" style={{ color: selected.mood.color }} />
                      </div>
                      <h2 className="font-bold text-wellness-deep text-lg" style={{ fontFamily: 'Playfair Display, serif' }}>{selected.title}</h2>
                    </div>
                    <p className="text-xs text-muted-foreground">{format(selected.date, 'EEEE, MMMM d, yyyy')}</p>
                  </div>
                  <button onClick={() => setSelected(null)}
                    className="w-8 h-8 rounded-full bg-wellness-bg flex items-center justify-center hover:bg-wellness-mist/50 transition-colors">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
                <p className="text-sm text-wellness-deep leading-relaxed whitespace-pre-wrap mb-4">{selected.content}</p>
                <div className="flex gap-2 flex-wrap">
                  {selected.tags.map((t) => (
                    <span key={t} className="text-xs bg-wellness-sky/20 text-wellness-calm px-2.5 py-1 rounded-lg">#{t}</span>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
