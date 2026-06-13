/**
 * MindCare AI — API Client
 * Wraps all backend calls with auth token injection and error handling.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

// ── Token helpers ─────────────────────────────────────────────────────────────

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('mc_access_token');
}

export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('mc_refresh_token');
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem('mc_access_token', access);
  localStorage.setItem('mc_refresh_token', refresh);
}

export function clearTokens() {
  localStorage.removeItem('mc_access_token');
  localStorage.removeItem('mc_refresh_token');
  localStorage.removeItem('mindcare_user');
}

// ── Core fetch wrapper ────────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // Auto-refresh on 401
  if (res.status === 401 && retry) {
    const refreshed = await tryRefresh();
    if (refreshed) return apiFetch<T>(path, options, false);
    clearTokens();
    window.location.href = '/login';
    throw new Error('Session expired');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

async function tryRefresh(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens(data.access_token, data.refresh_token);
    return true;
  } catch {
    return false;
  }
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface UserOut {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: UserOut;
}

export interface MoodOut {
  id: number;
  mood_level: number;
  mood_label: string;
  note?: string;
  emotions: string[];
  created_at: string;
}

export interface MoodStatsOut {
  avg_this_week: number;
  best_day: string;
  most_common_emotion: string;
  weekly_data: { day: string; mood: number; date: string }[];
  monthly_data: { week: string; mood: number }[];
  emotion_distribution: { name: string; value: number }[];
  calendar_data: { day: number; mood: number; date: string }[];
}

export interface JournalOut {
  id: number;
  title: string;
  content: string;
  mood_level?: number;
  mood_label?: string;
  tags: string[];
  detected_emotions: string[];
  ai_insight?: string;
  created_at: string;
}

export interface GoalOut {
  id: number;
  label: string;
  icon_name: string;
  color: string;
  frequency: string;
  streak: number;
  best_streak: number;
  completion_rate: number;
  completed_today: boolean;
  is_active: boolean;
  created_at: string;
}

export interface GoalSummaryOut {
  completed_today: number;
  total_goals: number;
  total_streak: number;
  best_streak: number;
  goals: GoalOut[];
}

export interface ChatResponseOut {
  session_id: number;
  user_message: ChatMessageOut;
  assistant_message: ChatMessageOut;
  crisis_detected: boolean;
  crisis_resources?: Record<string, string>;
}

export interface ChatMessageOut {
  id: number;
  role: string;
  content: string;
  detected_emotion?: string;
  crisis_detected: boolean;
  created_at: string;
}

export interface DashboardOut {
  user_name: string;
  wellness_score: number;
  wellness_delta: number;
  checkin_streak: number;
  total_checkins: number;
  today_mood?: MoodOut;
  weekly_mood_data: { day: string; mood: number; date: string }[];
  insights: string[];
}

export interface NotificationOut {
  id: number;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface PreferencesOut {
  age_range?: string;
  primary_goal?: string;
  stress_level?: number;
  coping_methods: string[];
  wellness_goals: string[];
  ai_tone: string;
  checkin_frequency: string;
  notif_checkin: boolean;
  notif_goals: boolean;
  notif_insights: boolean;
  notif_motivation: boolean;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (name: string, email: string, password: string) =>
    apiFetch<TokenResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    apiFetch<TokenResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    apiFetch<void>('/auth/logout', { method: 'POST' }),

  me: () => apiFetch<UserOut>('/auth/me'),
};

// ── Users ─────────────────────────────────────────────────────────────────────

export const usersApi = {
  updateProfile: (data: { name?: string; email?: string }) =>
    apiFetch<UserOut>('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),

  getPreferences: () => apiFetch<PreferencesOut>('/users/me/preferences'),

  updatePreferences: (data: Partial<PreferencesOut>) =>
    apiFetch<PreferencesOut>('/users/me/preferences', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteAccount: () => apiFetch<void>('/users/me', { method: 'DELETE' }),
};

// ── Mood ──────────────────────────────────────────────────────────────────────

export const moodApi = {
  log: (mood_level: number, mood_label: string, note?: string) =>
    apiFetch<MoodOut>('/mood', {
      method: 'POST',
      body: JSON.stringify({ mood_level, mood_label, note }),
    }),

  list: (limit = 30) => apiFetch<MoodOut[]>(`/mood?limit=${limit}`),

  today: () => apiFetch<MoodOut | null>('/mood/today'),

  stats: () => apiFetch<MoodStatsOut>('/mood/stats'),
};

// ── Journal ───────────────────────────────────────────────────────────────────

export const journalApi = {
  create: (data: {
    title?: string;
    content: string;
    mood_level?: number;
    mood_label?: string;
    tags?: string[];
  }) =>
    apiFetch<JournalOut>('/journal', { method: 'POST', body: JSON.stringify(data) }),

  list: (limit = 20, search?: string) =>
    apiFetch<JournalOut[]>(`/journal?limit=${limit}${search ? `&search=${encodeURIComponent(search)}` : ''}`),

  get: (id: number) => apiFetch<JournalOut>(`/journal/${id}`),

  delete: (id: number) => apiFetch<void>(`/journal/${id}`, { method: 'DELETE' }),
};

// ── Goals ─────────────────────────────────────────────────────────────────────

export const goalsApi = {
  list: () => apiFetch<GoalSummaryOut>('/goals'),

  create: (data: { label: string; icon_name?: string; color?: string; frequency?: string }) =>
    apiFetch<GoalOut>('/goals', { method: 'POST', body: JSON.stringify(data) }),

  toggleComplete: (id: number) =>
    apiFetch<GoalOut>(`/goals/${id}/complete`, { method: 'POST' }),

  delete: (id: number) => apiFetch<void>(`/goals/${id}`, { method: 'DELETE' }),
};

// ── Chat ──────────────────────────────────────────────────────────────────────

export const chatApi = {
  sendMessage: (content: string, session_id?: number) =>
    apiFetch<ChatResponseOut>('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ content, session_id }),
    }),

  listSessions: () => apiFetch<{ id: number; title: string; created_at: string; message_count: number }[]>('/chat/sessions'),

  getMessages: (sessionId: number) =>
    apiFetch<ChatMessageOut[]>(`/chat/sessions/${sessionId}/messages`),

  deleteSession: (sessionId: number) =>
    apiFetch<void>(`/chat/sessions/${sessionId}`, { method: 'DELETE' }),
};

// ── Dashboard ─────────────────────────────────────────────────────────────────

export const dashboardApi = {
  get: () => apiFetch<DashboardOut>('/dashboard'),
};

// ── Wellness ──────────────────────────────────────────────────────────────────

export const wellnessApi = {
  score: () => apiFetch<{ score: number; computed_at: string }>('/wellness/score'),
  insights: () => apiFetch<{ insights: string[]; generated_at: string }>('/insights'),
};

// ── Notifications ─────────────────────────────────────────────────────────────

export const notificationsApi = {
  list: () => apiFetch<NotificationOut[]>('/notifications'),
  markRead: (id: number) =>
    apiFetch<NotificationOut>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () =>
    apiFetch<void>('/notifications/read-all', { method: 'PATCH' }),
  dismiss: (id: number) =>
    apiFetch<void>(`/notifications/${id}`, { method: 'DELETE' }),
};
