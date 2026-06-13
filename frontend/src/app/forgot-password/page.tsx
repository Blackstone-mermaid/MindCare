'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import { Brain, ArrowRight, ArrowLeft, Mail, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen bg-wellness-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-wellness-calm/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-serenity/15 blur-3xl pointer-events-none" />

      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 gradient-wellness rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-glow animate-float">
            <Brain className="w-8 h-8 text-white" />
          </div>
        </div>

        <div className="glass-strong rounded-4xl p-8 shadow-float">
          {!sent ? (
            <>
              <h1 className="text-2xl font-bold text-wellness-deep mb-1" style={{ fontFamily: 'Playfair Display, serif' }}>
                Reset your password
              </h1>
              <p className="text-sm text-muted-foreground mb-6">
                Enter your email and we'll send you a calm, simple reset link.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-wellness-bg/60 border border-wellness-mist/40 rounded-2xl pl-10 pr-4 py-3 text-sm text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40 transition-all"
                    />
                  </div>
                </div>
                <motion.button
                  onClick={() => email.trim() && setSent(true)}
                  disabled={!email.trim()}
                  className="w-full gradient-wellness text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-glow hover:opacity-90 transition-opacity disabled:opacity-40"
                  whileTap={{ scale: 0.98 }}
                >
                  Send Reset Link
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </div>
            </>
          ) : (
            <motion.div className="text-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="w-16 h-16 bg-serenity/20 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-9 h-9 text-serenity" />
              </div>
              <h2 className="text-xl font-bold text-wellness-deep mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
                Check your inbox
              </h2>
              <p className="text-sm text-muted-foreground mb-6">
                We sent a reset link to <strong className="text-wellness-deep">{email}</strong>. It'll arrive in a minute or two.
              </p>
              <Link href="/login"
                className="gradient-wellness text-white font-bold px-6 py-3 rounded-2xl inline-flex items-center gap-2 shadow-glow hover:opacity-90 transition-opacity">
                Back to Sign In
              </Link>
            </motion.div>
          )}
        </div>

        <div className="text-center mt-6">
          <Link href="/login" className="text-sm text-muted-foreground hover:text-wellness-deep transition-colors flex items-center justify-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Back to login
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
