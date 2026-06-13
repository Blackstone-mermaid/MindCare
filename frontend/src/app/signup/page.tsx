'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import { Brain, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { authApi, setTokens } from '@/lib/api';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}
function AppleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-wellness-deep">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.7 9.05 7.4c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4zm-3.17-17.6c.06 2.14-1.62 3.84-3.67 3.72C9.9 4.26 11.8 2.01 13.88 2.68z"/>
    </svg>
  );
}

export default function SignupPage() {
  const [showPass, setShowPass] = useState(false);
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  async function handleRegister() {
    if (!name || !email || !password) { setError('All fields are required.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); setError('');
    try {
      const data = await authApi.register(name, email, password);
      setTokens(data.access_token, data.refresh_token);
      localStorage.setItem('mindcare_user', JSON.stringify({ name: data.user.name, email: data.user.email }));
      window.location.href = '/onboarding';
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-wellness-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-wellness-calm/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-serenity/15 blur-3xl pointer-events-none" />

      <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <div className="text-center mb-8">
          <div className="w-14 h-14 gradient-wellness rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-glow animate-float">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>Begin your journey</h1>
          <p className="text-muted-foreground mt-1 text-sm">Free forever · No credit card needed</p>
        </div>

        <div className="glass-strong rounded-4xl p-8 shadow-float">
          <div className="space-y-3 mb-6">
            <button className="w-full flex items-center justify-center gap-3 bg-wellness-bg/60 hover:bg-wellness-bg border border-wellness-mist/40 rounded-2xl py-3 font-semibold text-sm text-wellness-deep transition-all hover:shadow-soft">
              <GoogleIcon /> Continue with Google
            </button>
            <button className="w-full flex items-center justify-center gap-3 bg-wellness-bg/60 hover:bg-wellness-bg border border-wellness-mist/40 rounded-2xl py-3 font-semibold text-sm text-wellness-deep transition-all hover:shadow-soft">
              <AppleIcon /> Continue with Apple
            </button>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-wellness-mist/50" />
            <span className="text-xs text-muted-foreground font-medium">or</span>
            <div className="flex-1 h-px bg-wellness-mist/50" />
          </div>

          <div className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl px-4 py-2.5">{error}</div>
            )}
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Your Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex"
                className="w-full bg-wellness-bg/60 border border-wellness-mist/40 rounded-2xl px-4 py-3 text-sm text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40 transition-all" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                className="w-full bg-wellness-bg/60 border border-wellness-mist/40 rounded-2xl px-4 py-3 text-sm text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40 transition-all" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a secure password"
                  className="w-full bg-wellness-bg/60 border border-wellness-mist/40 rounded-2xl px-4 py-3 pr-12 text-sm text-wellness-deep placeholder-muted-foreground outline-none focus:ring-2 focus:ring-wellness-calm/40 transition-all" />
                <button onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-wellness-deep">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <motion.button
              onClick={handleRegister}
              disabled={loading}
              className="w-full gradient-wellness text-white font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-glow hover:opacity-90 transition-opacity disabled:opacity-60 mt-2"
              whileTap={{ scale: 0.98 }}>
              {loading ? 'Creating account...' : 'Create My Account'} {!loading && <ArrowRight className="w-4 h-4" />}
            </motion.button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-4">
            By signing up you agree to our{' '}
            <a href="#" className="text-wellness-calm hover:underline">Terms</a> &{' '}
            <a href="#" className="text-wellness-calm hover:underline">Privacy Policy</a>
          </p>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-wellness-calm hover:text-wellness-deep font-semibold transition-colors">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
