'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Phone, MessageCircle, User, X, Shield } from 'lucide-react';

type Props = {
  open: boolean;
  onClose: () => void;
};

const RESOURCES = [
  {
    icon: Phone,
    color: '#638ECB',
    bg: '#EEF4FB',
    title: 'Crisis Lifeline',
    desc: 'Free, confidential support 24/7',
    action: 'Call 988',
    href: 'tel:988',
  },
  {
    icon: MessageCircle,
    color: '#99CDD8',
    bg: '#EDF7F9',
    title: 'Crisis Text Line',
    desc: 'Text HOME to 741741',
    action: 'Send Text',
    href: 'sms:741741?body=HOME',
  },
  {
    icon: User,
    color: '#F3C9B2',
    bg: '#FDF5F2',
    title: 'Talk to Someone You Trust',
    desc: 'Reach out to a friend or family member',
    action: 'Open Contacts',
    href: '#',
  },
];

export function CrisisModal({ open, onClose }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/30 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-sm bg-wellness-surface rounded-4xl shadow-float overflow-hidden"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', damping: 28 }}
          >
            {/* Calm header */}
            <div className="gradient-calm p-6 text-center relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded-xl bg-white/20 hover:bg-white/30 transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-14 h-14 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-3"
              >
                <Heart className="w-8 h-8 text-white" />
              </motion.div>
              <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Playfair Display, serif' }}>
                You're not alone
              </h2>
              <p className="text-white/80 text-sm mt-1">
                It takes courage to reach out. Help is close.
              </p>
            </div>

            {/* Resources */}
            <div className="p-5 space-y-3">
              {RESOURCES.map((r) => (
                <a
                  key={r.title}
                  href={r.href}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-wellness-bg/60 transition-all group"
                >
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{ background: r.bg }}
                  >
                    <r.icon className="w-5 h-5" style={{ color: r.color }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-wellness-deep">{r.title}</p>
                    <p className="text-xs text-muted-foreground">{r.desc}</p>
                  </div>
                  <span
                    className="text-xs font-semibold px-3 py-1.5 rounded-xl transition-all group-hover:shadow-soft"
                    style={{ background: r.bg, color: r.color }}
                  >
                    {r.action}
                  </span>
                </a>
              ))}
            </div>

            {/* Footer note */}
            <div className="px-5 pb-5">
              <div className="flex items-start gap-2 bg-wellness-bg/60 rounded-2xl p-3">
                <Shield className="w-4 h-4 text-wellness-calm flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  MindCare AI is here for everyday support, but in a crisis, connecting with trained professionals is the safest path forward. You deserve real care.
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-full mt-3 text-sm text-muted-foreground hover:text-wellness-deep font-medium transition-colors"
              >
                Continue to MindCare AI
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
