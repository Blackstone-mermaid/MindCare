'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Brain, LayoutDashboard, MessageCircle, Mic, BookOpen,
  BarChart2, Heart, Target, Bell, User, LogOut,
  Menu, X, ChevronRight,
  SmilePlus, Smile, Meh, Frown, CloudRain,
  AlertTriangle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { authApi, clearTokens } from '@/lib/api';

const NAV_ITEMS = [
  { href: '/dashboard',     label: 'Dashboard',       icon: LayoutDashboard },
  { href: '/chat',          label: 'AI Chat',          icon: MessageCircle   },
  { href: '/voice',         label: 'Voice Session',    icon: Mic             },
  { href: '/journal',       label: 'Journal',          icon: BookOpen        },
  { href: '/mood',          label: 'Mood Tracking',    icon: BarChart2       },
  { href: '/toolkit',       label: 'Wellness Toolkit', icon: Heart           },
  { href: '/goals',         label: 'Goals & Habits',   icon: Target          },
];

const BOTTOM_ITEMS = [
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/profile',       label: 'Profile',       icon: User },
];

const MOOD_OPTIONS = [
  { icon: SmilePlus, color: '#99CDD8' },
  { icon: Smile,     color: '#638ECB' },
  { icon: Meh,       color: '#8AAEE0' },
  { icon: Frown,     color: '#B1C9EF' },
  { icon: CloudRain, color: '#F3C9B2' },
];

/* ── Logout confirmation modal ─────────────────────────────────── */
function LogoutModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-wellness-surface rounded-4xl p-8 max-w-sm w-full shadow-float text-center"
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        transition={{ type: 'spring', damping: 28 }}
      >
        {/* Icon */}
        <div className="w-14 h-14 bg-red-50 rounded-3xl flex items-center justify-center mx-auto mb-5">
          <LogOut className="w-7 h-7 text-red-400" />
        </div>

        <h2 className="text-xl font-bold text-wellness-deep mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
          Sign out?
        </h2>
        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
          Your progress is saved. You can sign back in anytime to continue your wellness journey.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 bg-wellness-bg hover:bg-wellness-mist/40 text-wellness-deep font-semibold py-3 rounded-2xl transition-all text-sm"
          >
            Stay
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-red-50 hover:bg-red-100 text-red-500 font-semibold py-3 rounded-2xl transition-all text-sm flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Sidebar nav link ─────────────────────────────────────────── */
function NavLink({ href, label, icon: Icon, active, onClick }: {
  href: string; label: string; icon: React.ElementType; active: boolean; onClick?: () => void;
}) {
  return (
    <Link href={href} onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all text-sm font-medium',
        active
          ? 'gradient-wellness text-white shadow-glow'
          : 'text-muted-foreground hover:bg-wellness-mist/30 hover:text-wellness-deep'
      )}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <span>{label}</span>
      {active && <ChevronRight className="w-4 h-4 ml-auto opacity-70" />}
    </Link>
  );
}

/* ── Main layout ──────────────────────────────────────────────── */
export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname   = usePathname();
  const router     = useRouter();
  const [mobileOpen,    setMobileOpen]    = useState(false);
  const [showLogout,    setShowLogout]    = useState(false);
  const [selectedMood,  setSelectedMood]  = useState<number | null>(null);

  async function handleSignOut() {
    try { await authApi.logout(); } catch { /* ignore */ }
    clearTokens();
    setShowLogout(false);
    setMobileOpen(false);
    router.push('/login');
  }

  return (
    <div className="min-h-screen bg-wellness-bg flex">

      {/* ── Logout modal ──────────────────────────────────────── */}
      <AnimatePresence>
        {showLogout && (
          <LogoutModal onConfirm={handleSignOut} onCancel={() => setShowLogout(false)} />
        )}
      </AnimatePresence>

      {/* ── Desktop Sidebar ───────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 fixed top-0 left-0 bottom-0 z-40 p-4">
        <div className="glass-strong rounded-3xl flex flex-col h-full p-4 shadow-soft">

          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 px-2 py-3 mb-6 hover:opacity-80 transition-opacity">
            <div className="w-9 h-9 gradient-wellness rounded-2xl flex items-center justify-center shadow-glow">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-wellness-deep text-lg" style={{ fontFamily: 'Playfair Display, serif' }}>
              MindCare
            </span>
          </Link>

          {/* Main nav */}
          <nav className="flex-1 space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-3">Main</p>
            {NAV_ITEMS.map(({ href, label, icon }) => (
              <NavLink key={href} href={href} label={label} icon={icon} active={pathname === href} />
            ))}
          </nav>

          {/* Mood quick-log */}
          <div className="my-4 bg-wellness-bg/60 rounded-2xl p-3">
            <p className="text-xs font-semibold text-muted-foreground mb-2">Today's mood</p>
            <div className="flex justify-between gap-1">
              {MOOD_OPTIONS.map(({ icon: Icon, color }, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedMood(i)}
                  title={['Great','Good','Okay','Low','Struggling'][i]}
                  className={cn(
                    'w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:scale-125',
                    selectedMood === i ? 'ring-2 ring-offset-1 scale-125' : ''
                  )}
                  style={{
                    background: `${color}30`,
                  }}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color }} />
                </button>
              ))}
            </div>
          </div>

          {/* Account section */}
          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-3">Account</p>
            {BOTTOM_ITEMS.map(({ href, label, icon }) => (
              <NavLink key={href} href={href} label={label} icon={icon} active={pathname === href} />
            ))}
            <button
              onClick={() => setShowLogout(true)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all text-sm font-medium text-muted-foreground hover:bg-red-50 hover:text-red-400 w-full"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ── Mobile header ─────────────────────────────────────── */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 p-4">
        <div className="glass rounded-2xl flex items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 gradient-wellness rounded-xl flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>MindCare</span>
          </Link>
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-xl hover:bg-wellness-mist/30 transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5 text-wellness-deep" />
          </button>
        </div>
      </div>

      {/* ── Mobile drawer ─────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="fixed top-0 left-0 bottom-0 w-72 z-50 lg:hidden p-4"
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30 }}
            >
              <div className="glass-strong rounded-3xl h-full p-4 shadow-float flex flex-col">
                {/* Drawer header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 gradient-wellness rounded-2xl flex items-center justify-center">
                      <Brain className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-bold text-wellness-deep text-lg" style={{ fontFamily: 'Playfair Display, serif' }}>MindCare</span>
                  </div>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="w-8 h-8 rounded-full bg-wellness-bg flex items-center justify-center hover:bg-wellness-mist/50 transition-colors"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>

                {/* Drawer nav */}
                <nav className="space-y-1 flex-1 overflow-y-auto">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">Main</p>
                  {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all',
                        pathname === href ? 'gradient-wellness text-white' : 'text-muted-foreground hover:bg-wellness-mist/30 hover:text-wellness-deep'
                      )}>
                      <Icon className="w-5 h-5" />
                      {label}
                    </Link>
                  ))}
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mt-4 mb-2">Account</p>
                  {BOTTOM_ITEMS.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all',
                        pathname === href ? 'gradient-wellness text-white' : 'text-muted-foreground hover:bg-wellness-mist/30 hover:text-wellness-deep'
                      )}>
                      <Icon className="w-5 h-5" />
                      {label}
                    </Link>
                  ))}
                </nav>

                {/* Sign out in drawer */}
                <button
                  onClick={() => { setMobileOpen(false); setShowLogout(true); }}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all text-sm font-medium text-muted-foreground hover:bg-red-50 hover:text-red-400 w-full mt-2"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Main content ──────────────────────────────────────── */}
      <main className="flex-1 lg:ml-64 pt-20 lg:pt-0 min-h-screen">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
