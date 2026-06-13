'use client';

import { AppLayout } from '@/components/layout/app-layout';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Brain, RefreshCw, Smile } from 'lucide-react';
import { chatApi, type ChatMessageOut } from '@/lib/api';
import { CrisisModal } from '@/components/crisis-modal';

const SUGGESTED_PROMPTS = [
  "I feel anxious about tomorrow",
  "I can't focus today",
  "I'm stressed about exams",
  "Help me with a breathing exercise",
  "I'm feeling really low",
  "I need motivation",
];

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <div className="w-8 h-8 gradient-wellness rounded-full flex items-center justify-center flex-shrink-0">
        <Brain className="w-4 h-4 text-white" />
      </div>
      <div className="bg-wellness-surface rounded-2xl rounded-bl-sm px-4 py-3">
        <div className="flex gap-1 items-center h-4">
          {[0, 0.2, 0.4].map((d) => (
            <motion.div key={d} className="w-2 h-2 rounded-full bg-wellness-calm"
              animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, delay: d, repeat: Infinity }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessageOut[]>([
    {
      id: 0,
      role: 'assistant',
      content: "Hello! I'm your MindCare AI companion. I'm here to listen, support, and help you navigate whatever you're going through. How are you feeling right now?",
      detected_emotion: undefined,
      crisis_detected: false,
      created_at: new Date().toISOString(),
    },
  ]);
  const [input, setInput]           = useState('');
  const [isTyping, setIsTyping]     = useState(false);
  const [sessionId, setSessionId]   = useState<number | undefined>();
  const [crisisOpen, setCrisisOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  async function sendMessage(text?: string) {
    const content = text || input.trim();
    if (!content || isTyping) return;

    const userMsg: ChatMessageOut = {
      id: Date.now(),
      role: 'user',
      content,
      crisis_detected: false,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await chatApi.sendMessage(content, sessionId);
      setSessionId(res.session_id);
      setMessages((prev) => [...prev, res.assistant_message]);
      if (res.crisis_detected) setCrisisOpen(true);
    } catch {
      setMessages((prev) => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: "I'm here for you. I had trouble connecting — please try again in a moment.",
        crisis_detected: false,
        created_at: new Date().toISOString(),
      }]);
    } finally {
      setIsTyping(false);
    }
  }

  function resetSession() {
    setMessages([{
      id: 0, role: 'assistant',
      content: "Hello again! I'm here whenever you need me. How are you feeling?",
      crisis_detected: false, created_at: new Date().toISOString(),
    }]);
    setSessionId(undefined);
  }

  return (
    <AppLayout>
      <CrisisModal open={crisisOpen} onClose={() => setCrisisOpen(false)} />
      <div className="flex flex-col h-screen lg:h-[100vh]">
        <div className="glass border-b border-wellness-mist/30 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-wellness rounded-2xl flex items-center justify-center shadow-glow">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-wellness-deep" style={{ fontFamily: 'Playfair Display, serif' }}>MindCare AI</h1>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-serenity animate-pulse" />
                <span className="text-xs text-muted-foreground">Here for you, always</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-wellness-surface text-wellness-calm px-3 py-1 rounded-full font-medium flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> AI powered
            </span>
            <button onClick={resetSession}
              className="p-2 rounded-xl hover:bg-wellness-mist/30 text-muted-foreground hover:text-wellness-deep transition-all">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-2 scrollbar-thin">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div key={msg.id}
                className={`flex items-end gap-2 mb-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 gradient-wellness rounded-full flex items-center justify-center flex-shrink-0">
                    <Brain className="w-4 h-4 text-white" />
                  </div>
                )}
                {msg.role === 'user' && (
                  <div className="w-8 h-8 bg-wellness-mist rounded-full flex items-center justify-center flex-shrink-0">
                    <Smile className="w-4 h-4 text-wellness-deep" />
                  </div>
                )}
                <div className={`max-w-[75%] lg:max-w-[60%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user' ? 'gradient-wellness text-white rounded-br-sm' : 'bg-wellness-surface text-wellness-deep rounded-bl-sm shadow-soft'
                }`}>
                  {msg.content}
                  <div className={`text-xs mt-1 opacity-50 ${msg.role === 'user' ? 'text-right' : ''}`}>
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isTyping && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {messages.length <= 2 && (
          <div className="px-6 pb-2">
            <div className="flex gap-2 overflow-x-auto no-scrollbar">
              {SUGGESTED_PROMPTS.map((p) => (
                <button key={p} onClick={() => sendMessage(p)}
                  className="flex-shrink-0 text-xs bg-wellness-surface text-wellness-deep px-3 py-2 rounded-xl hover:bg-wellness-mist/40 transition-all border border-wellness-mist/40 font-medium">
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="p-4 lg:p-6">
          <div className="glass rounded-2xl flex items-end gap-3 px-4 py-3 shadow-soft">
            <textarea value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              placeholder="Share what's on your mind..."
              rows={1}
              className="flex-1 bg-transparent text-sm text-wellness-deep placeholder-muted-foreground resize-none outline-none leading-relaxed min-h-[24px] max-h-[120px]"
              style={{ fontFamily: 'Nunito, sans-serif' }} />
            <motion.button onClick={() => sendMessage()} disabled={!input.trim() || isTyping}
              className="w-10 h-10 gradient-wellness rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-40 transition-opacity shadow-glow"
              whileTap={{ scale: 0.9 }}>
              <Send className="w-4 h-4 text-white" />
            </motion.button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">
            MindCare AI is not a substitute for professional mental health support.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
