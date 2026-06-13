'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { useState, useRef } from 'react';
import {
  MessageCircle, Mic, BarChart2, Sparkles, Star, ChevronDown,
  Heart, Brain, Leaf, ArrowRight, Check, Play,
  TrendingUp, Users, Award, Smile, Wind, Moon, Shield
} from 'lucide-react';

const MOOD_CARDS = [
  { icon: Smile, label: 'Joyful', color: '#638ECB', bg: '#EEF4FB' },
  { icon: Wind, label: 'Calm', color: '#99CDD8', bg: '#EDF7F9' },
  { icon: Shield, label: 'Resilient', color: '#657166', bg: '#EFF1EE' },
  { icon: Moon, label: 'Peaceful', color: '#8AAEE0', bg: '#EDF2FA' },
];

const FEATURES = [
  {
    icon: MessageCircle,
    title: 'AI Chat Companion',
    desc: 'Have meaningful conversations anytime. Our AI understands context, emotions, and responds with empathy.',
    color: '#638ECB',
    bg: '#EEF4FB',
  },
  {
    icon: Mic,
    title: 'Voice Sessions',
    desc: 'Speak freely — our voice AI listens, transcribes, and responds in real time with calming guidance.',
    color: '#99CDD8',
    bg: '#EDF7F9',
  },
  {
    icon: BarChart2,
    title: 'Mood Tracking',
    desc: 'Visualize your emotional journey. Track patterns, identify triggers, and celebrate progress.',
    color: '#395886',
    bg: '#EBF0F8',
  },
  {
    icon: Sparkles,
    title: 'Personalized Insights',
    desc: 'AI-powered analysis of your wellness data surfaces actionable insights tailored just for you.',
    color: '#657166',
    bg: '#EFF1EE',
  },
  {
    icon: Heart,
    title: 'Wellness Toolkit',
    desc: 'Breathing exercises, grounding techniques, meditation timers, and gratitude journals — all in one place.',
    color: '#F3C9B2',
    bg: '#FDF5F2',
  },
  {
    icon: Moon,
    title: 'Sleep & Habits',
    desc: 'Build healthy routines with goal tracking, streaks, and gentle reminders that respect your pace.',
    color: '#8AAEE0',
    bg: '#EDF2FA',
  },
];

const TESTIMONIALS = [
  {
    name: 'Sarah M.',
    role: 'Graduate Student',
    text: 'MindCare AI has been a lifeline during my thesis. The mood tracking helped me see patterns I never noticed before.',
    rating: 5,
    initials: 'SM',
  },
  {
    name: 'James R.',
    role: 'Software Engineer',
    text: 'The breathing exercises and AI chat are my go-to for work stress. It feels like talking to a friend who actually gets it.',
    rating: 5,
    initials: 'JR',
  },
  {
    name: 'Priya K.',
    role: 'New Mom',
    text: 'The journal insights showed me I was more anxious on weekends — a pattern I could actually work with. Game changer.',
    rating: 5,
    initials: 'PK',
  },
];

const FAQS = [
  {
    q: 'Is my data private and secure?',
    a: 'Absolutely. All your conversations and journal entries are encrypted end-to-end. We never sell your data, and you can delete everything at any time.',
  },
  {
    q: 'Is MindCare AI a replacement for therapy?',
    a: "No — and we're clear about that. MindCare AI is a wellness companion for daily support. We always recommend working with licensed professionals for clinical concerns.",
  },
  {
    q: 'How does the AI understand my emotions?',
    a: 'Our AI is trained on wellness conversations and uses natural language understanding to detect emotional context, adjust its tone, and offer personalized responses.',
  },
  {
    q: 'Can I use it offline?',
    a: 'Core features like journals and mood check-ins work offline. AI chat and voice sessions require an internet connection.',
  },
  {
    q: 'What happens during a crisis?',
    a: 'If our system detects distress signals, it gently surfaces crisis resources and professional helpline information. Your safety is always the priority.',
  },
];

const STATS = [
  { value: '150K+', label: 'Active Users', icon: Users },
  { value: '4.9', label: 'App Rating', icon: Award },
  { value: '92%', label: 'Feel Better', icon: TrendingUp },
];

function FloatingMoodCard({ card, delay, x, y }: { card: typeof MOOD_CARDS[0]; delay: number; x: number; y: number }) {
  return (
    <motion.div
      className="absolute glass rounded-2xl px-4 py-3 flex items-center gap-2 shadow-soft"
      style={{ left: `${x}%`, top: `${y}%` }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
      transition={{
        opacity: { delay, duration: 0.6 },
        scale: { delay, duration: 0.6 },
        y: { delay, duration: 4, repeat: Infinity, ease: 'easeInOut' },
      }}
    >
      <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: card.bg }}>
        <card.icon className="w-3.5 h-3.5" style={{ color: card.color }} />
      </div>
      <span className="text-sm font-semibold text-wellness-deep">{card.label}</span>
    </motion.div>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass rounded-2xl overflow-hidden cursor-pointer" onClick={() => setOpen(!open)}>
      <div className="flex items-center justify-between p-5">
        <span className="font-semibold text-wellness-deep">{q}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }}>
          <ChevronDown className="w-5 h-5 text-wellness-calm" />
        </motion.div>
      </div>
      <motion.div
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        style={{ overflow: 'hidden' }}
      >
        <p className="px-5 pb-5 text-muted-foreground leading-relaxed">{a}</p>
      </motion.div>
    </div>
  );
}

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <div className="min-h-screen bg-wellness-bg overflow-hidden">
      {/* Nav */}
      <motion.nav
        className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between glass rounded-2xl px-6 py-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl gradient-wellness flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-wellness-deep text-lg" style={{ fontFamily: 'Playfair Display, serif' }}>
              MindCare AI
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            {['Features', 'How It Works', 'Testimonials', 'Pricing'].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`}
                className="text-sm font-medium text-muted-foreground hover:text-wellness-deep transition-colors">
                {item}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-semibold text-wellness-deep hover:text-wellness-calm transition-colors">
              Sign In
            </Link>
            <Link href="/signup"
              className="gradient-wellness text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition-all hover:shadow-glow">
              Get Started Free
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-wellness-calm/10 blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-serenity/20 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-wellness-mist/20 blur-[80px]" />
        </div>

        <motion.div style={{ y: heroY }} className="relative max-w-6xl mx-auto w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.div
                className="inline-flex items-center gap-2 bg-wellness-surface/80 border border-wellness-mist rounded-full px-4 py-2 mb-6"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              >
                <Sparkles className="w-4 h-4 text-wellness-calm" />
                <span className="text-sm font-medium text-wellness-deep">Powered by advanced AI</span>
              </motion.div>

              <motion.h1
                className="text-5xl lg:text-6xl font-bold leading-tight mb-6"
                style={{ fontFamily: 'Playfair Display, serif' }}
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
              >
                Your AI Companion For{' '}
                <span className="text-gradient">Better Mental Wellness</span>
              </motion.h1>

              <motion.p
                className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-lg"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
              >
                Thoughtful AI chat, voice conversations, mood tracking, and personalized wellness insights — all in one calm, private space built just for you.
              </motion.p>

              <motion.div
                className="flex flex-col sm:flex-row gap-4 mb-10"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
              >
                <Link href="/signup"
                  className="gradient-wellness text-white font-semibold px-8 py-4 rounded-2xl hover:opacity-90 transition-all hover:shadow-glow flex items-center justify-center gap-2 text-base">
                  Start Your Journey Free
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <a href="#features" className="glass border border-wellness-mist font-semibold px-8 py-4 rounded-2xl hover:bg-wellness-surface transition-all flex items-center justify-center gap-2 text-wellness-deep text-base">
                  <Play className="w-5 h-5" />
                  See How It Works
                </a>
              </motion.div>

              <motion.div
                className="flex items-center gap-6"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.4 }}
              >
                {['No credit card required', 'Private & encrypted', 'Cancel anytime'].map((t) => (
                  <div key={t} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-wellness-calm" />
                    <span>{t}</span>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Animated chat preview */}
            <div className="relative hidden lg:block">
              <motion.div
                className="glass-strong rounded-4xl p-6 shadow-float max-w-sm mx-auto"
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 gradient-wellness rounded-2xl flex items-center justify-center">
                    <Brain className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-wellness-deep text-sm">MindCare AI</p>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-serenity animate-pulse" />
                      <span className="text-xs text-muted-foreground">Always here for you</span>
                    </div>
                  </div>
                </div>

                {[
                  { text: "I've been feeling really anxious about work lately.", user: true, delay: 0.5 },
                  { text: "I hear you — that sounds really heavy. What's been weighing on you most?", user: false, delay: 0.8 },
                  { text: "Mostly deadlines. I can't seem to switch off.", user: true, delay: 1.1 },
                  { text: "That feeling of being 'always on' is exhausting. Let's try a quick breathing exercise together. Ready?", user: false, delay: 1.4 },
                ].map((msg, i) => (
                  <motion.div
                    key={i}
                    className={`flex mb-3 ${msg.user ? 'justify-end' : 'justify-start'}`}
                    initial={{ opacity: 0, x: msg.user ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: msg.delay }}
                  >
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.user ? 'gradient-wellness text-white rounded-br-sm' : 'bg-wellness-surface text-wellness-deep rounded-bl-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}

                <motion.div
                  className="flex gap-1 px-4 py-3 bg-wellness-surface rounded-2xl rounded-bl-sm w-fit"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  {[0, 0.2, 0.4].map((d) => (
                    <div key={d} className="w-2 h-2 rounded-full bg-wellness-calm"
                      style={{ animation: `bounce 0.8s ${d}s ease-in-out infinite` }} />
                  ))}
                </motion.div>
              </motion.div>

              <FloatingMoodCard card={MOOD_CARDS[0]} delay={1.0} x={-15} y={10} />
              <FloatingMoodCard card={MOOD_CARDS[1]} delay={1.2} x={85} y={20} />
              <FloatingMoodCard card={MOOD_CARDS[2]} delay={1.4} x={-10} y={75} />
              <FloatingMoodCard card={MOOD_CARDS[3]} delay={1.6} x={80} y={70} />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="glass rounded-3xl p-8 grid grid-cols-3 gap-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="text-center">
                <Icon className="w-6 h-6 text-wellness-calm mx-auto mb-2" />
                <div className="text-3xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>{value}</div>
                <div className="text-sm text-muted-foreground mt-1">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="text-sm font-semibold text-wellness-calm uppercase tracking-wider">Everything You Need</span>
            <h2 className="text-4xl font-bold text-wellness-deep mt-2" style={{ fontFamily: 'Playfair Display, serif' }}>A complete wellness companion</h2>
            <p className="text-muted-foreground mt-3 max-w-lg mx-auto">From daily check-ins to deep reflection, MindCare AI meets you wherever you are on your journey.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                className="glass rounded-3xl p-6 hover:shadow-medium transition-all group cursor-pointer"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
              >
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110" style={{ backgroundColor: f.bg }}>
                  <f.icon className="w-6 h-6" style={{ color: f.color }} />
                </div>
                <h3 className="font-bold text-wellness-deep text-lg mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="px-6 py-20 bg-wellness-surface/50">
        <div className="max-w-5xl mx-auto">
          <motion.div className="text-center mb-14" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Stories of change</h2>
            <p className="text-muted-foreground mt-3">Real people, real results.</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                className="glass rounded-3xl p-6"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-wellness-calm text-wellness-calm" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full gradient-wellness flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">{t.initials}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-wellness-deep text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="px-6 py-20">
        <div className="max-w-2xl mx-auto">
          <motion.div className="text-center mb-12" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Questions answered</h2>
          </motion.div>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <motion.div key={faq.q} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <FAQItem {...faq} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20">
        <div className="max-w-3xl mx-auto">
          <motion.div
            className="gradient-wellness rounded-4xl p-12 text-center text-white relative overflow-hidden"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/5 blur-2xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white/5 blur-2xl" />
            </div>
            <div className="w-14 h-14 bg-white/15 rounded-3xl flex items-center justify-center mx-auto mb-5 animate-float">
              <Leaf className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-4xl font-bold mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>Your wellbeing can't wait</h2>
            <p className="text-white/80 mb-8 text-lg max-w-lg mx-auto">
              Join 150,000+ people who've taken their first step toward a calmer, healthier mind.
            </p>
            <Link href="/signup"
              className="bg-white text-wellness-deep font-bold px-10 py-4 rounded-2xl hover:bg-wellness-surface transition-all inline-flex items-center gap-2 text-base">
              Start For Free Today
              <ArrowRight className="w-5 h-5" />
            </Link>
            <p className="text-white/60 text-sm mt-4">No credit card · Cancel anytime · Your data stays yours</p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-10 border-t border-wellness-mist/40">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl gradient-wellness flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>MindCare AI</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2025 MindCare AI. Not a substitute for professional mental health care.</p>
          <div className="flex items-center gap-4">
            {[
              { label: 'Privacy', href: '#' },
              { label: 'Terms', href: '#' },
              { label: 'Help', href: '#faq' },
              { label: 'Crisis Support', href: '/login' },
            ].map((l) => (
              <a key={l.label} href={l.href} className="text-sm text-muted-foreground hover:text-wellness-deep transition-colors">{l.label}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
