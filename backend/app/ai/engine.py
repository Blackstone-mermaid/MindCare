"""
MindCare AI — Groq-Powered AI Engine
======================================
Uses Groq API (free tier) with Llama 3.3 70B for real AI responses.
Falls back to pure-Python rule-based responses if API key not set.

Architecture:
  - Primary    : Groq API → Llama 3.3 70B (free, ~0.3s response)
  - Fallback   : Pure Python keyword + TF-IDF templates (no API needed)
  - Crisis     : Always local regex + keywords (instant, never API-dependent)
  - CBT index  : Pure Python TF-IDF (built at startup in ~1ms)

Performance:
  - Install    : ~30 MB  (groq client only)
  - Startup    : ~2 s    (no model downloads)
  - RAM        : ~100 MB
  - Response   : ~0.3 s  (Groq) or ~0 ms (fallback)
"""
from __future__ import annotations

import logging
import math
import re
import string
from collections import Counter
from typing import Optional

logger = logging.getLogger(__name__)

# ── CBT TF-IDF index ──────────────────────────────────────────────────────────
_cbt_chunks: list[dict] = []
_tfidf_matrix: list[dict] = []
_idf: dict[str, float] = {}


def _tokenize(text: str) -> list[str]:
    text = text.lower().translate(str.maketrans("", "", string.punctuation))
    return [w for w in text.split() if len(w) > 2]


def _build_tfidf_index() -> None:
    global _cbt_chunks, _tfidf_matrix, _idf
    from app.data.cbt_knowledge import CBT_KNOWLEDGE_BASE
    _cbt_chunks = CBT_KNOWLEDGE_BASE

    docs = [_tokenize(f"{c['title']} {c['content']}") for c in _cbt_chunks]
    N = len(docs)

    df: dict[str, int] = Counter()
    for doc in docs:
        for term in set(doc):
            df[term] += 1
    _idf = {t: math.log((N + 1) / (c + 1)) + 1 for t, c in df.items()}

    _tfidf_matrix = []
    for doc in docs:
        tf = Counter(doc)
        total = len(doc) or 1
        _tfidf_matrix.append({t: (c / total) * _idf.get(t, 1.0) for t, c in tf.items()})

    logger.info(f"CBT TF-IDF index: {N} chunks, {len(_idf)} terms.")


def _cosine(a: dict, b: dict) -> float:
    dot = sum(a.get(t, 0.0) * v for t, v in b.items())
    ma = math.sqrt(sum(v * v for v in a.values())) or 1.0
    mb = math.sqrt(sum(v * v for v in b.values())) or 1.0
    return dot / (ma * mb)


def retrieve_cbt(query: str, k: int = 3) -> list[dict]:
    """Retrieve top-k CBT chunks via TF-IDF cosine similarity."""
    if not _tfidf_matrix:
        from app.data.cbt_knowledge import CBT_KNOWLEDGE_BASE
        qw = set(query.lower().split())
        return sorted(CBT_KNOWLEDGE_BASE,
                      key=lambda c: len(qw & set(c["content"].lower().split())),
                      reverse=True)[:k]

    q_tokens = _tokenize(query)
    q_tf = Counter(q_tokens)
    total = len(q_tokens) or 1
    q_vec = {t: (c / total) * _idf.get(t, 1.0) for t, c in q_tf.items()}

    scores = sorted(
        [(_cosine(q_vec, dv), i) for i, dv in enumerate(_tfidf_matrix)],
        reverse=True,
    )
    return [_cbt_chunks[i] for _, i in scores[:k]]


# ── Crisis detection (always local — never API) ───────────────────────────────

_CRISIS_REGEX = [
    re.compile(r"\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|suicid[ae]l?)\b", re.I),
    re.compile(r"\b(self.?harm|cutting\s+myself|hurt\s+myself)\b", re.I),
    re.compile(r"\b(no\s+reason\s+to\s+live|not\s+worth\s+living|life\s+isn.?t\s+worth)\b", re.I),
    re.compile(r"\b(goodbye\s+forever|final\s+goodbye)\b", re.I),
    re.compile(r"\b(overdose|take\s+all.{0,10}pills)\b", re.I),
]
_CRISIS_KW = {
    "die", "death", "dead", "disappear", "hopeless", "worthless",
    "burden", "unbearable", "ending it", "no point", "can't go on",
}

CRISIS_RESOURCES = {
    "helpline": "988 Suicide & Crisis Lifeline — call or text 988 (US)",
    "text_line": "Crisis Text Line — text HOME to 741741",
    "international": "Find your local crisis line at findahelpline.com",
    "emergency": "If you are in immediate danger, call 911 or your local emergency number.",
}


def detect_crisis(text: str) -> bool:
    if any(p.search(text) for p in _CRISIS_REGEX):
        return True
    tl = text.lower()
    return sum(1 for kw in _CRISIS_KW if kw in tl) >= 3


# ── Emotion detection (local keyword scoring — fast, no API cost) ─────────────

_EMOTIONS: dict[str, dict] = {
    "anxiety":    {"phrases": ["panic attack", "can't breathe", "so anxious", "constant worry"],
                   "words": ["anxious", "anxiety", "nervous", "worried", "worry", "panic",
                             "overwhelmed", "tense", "uneasy", "dread", "scared", "restless"]},
    "sadness":    {"phrases": ["feel empty", "can't stop crying", "so sad", "no hope", "feeling hopeless"],
                   "words": ["sad", "depressed", "depression", "crying", "cry", "tears",
                             "heartbroken", "hopeless", "miserable", "grief", "devastated", "empty", "lonely"]},
    "stress":     {"phrases": ["too much pressure", "burned out", "breaking point", "can't handle", "so stressed", "really stressed"],
                   "words": ["stressful", "stressed", "stress", "pressure", "burnout", "exhausted",
                             "drained", "overloaded", "swamped", "deadline", "overwhelmed",
                             "hectic", "overwhelming"]},
    "anger":      {"phrases": ["so angry", "really angry", "losing my temper"],
                   "words": ["angry", "anger", "frustrated", "frustration", "furious",
                             "annoyed", "rage", "irritated", "mad", "outraged", "resentful"]},
    "fear":       {"phrases": ["terrified of", "afraid of", "scared of"],
                   "words": ["afraid", "terrified", "frightened", "fearful", "scared", "phobia", "horror"]},
    "joy":        {"phrases": ["really happy", "so excited", "feeling great", "amazing day"],
                   "words": ["happy", "happiness", "joyful", "excited", "great", "wonderful",
                             "fantastic", "amazing", "glad", "grateful", "content", "proud"]},
    "loneliness": {"phrases": ["feel alone", "no one cares", "completely alone", "no one understands"],
                   "words": ["lonely", "alone", "isolated", "disconnected", "nobody", "abandoned"]},
}


def detect_emotion(text: str) -> str:
    tl = text.lower()
    scores: dict[str, float] = {}
    for emotion, cfg in _EMOTIONS.items():
        score = sum(2.0 for p in cfg["phrases"] if p in tl)
        # Use prefix match (word) instead of exact boundary (word)
        # so "stressful" matches "stress", "depressed" matches "depress" etc.
        score += sum(1.0 for w in cfg["words"] if w in tl)
        if score > 0:
            scores[emotion] = score
    return max(scores, key=scores.get) if scores else "neutral"


# ── Groq client ───────────────────────────────────────────────────────────────

_groq_client = None


def _get_groq_client():
    global _groq_client
    if _groq_client is None:
        from app.core.config import settings
        if not settings.GROQ_API_KEY or settings.GROQ_API_KEY.startswith("gsk_your"):
            return None
        try:
            from groq import Groq
            _groq_client = Groq(api_key=settings.GROQ_API_KEY)
            logger.info("Groq client initialized.")
        except Exception as e:
            logger.warning(f"Groq client failed: {e}")
    return _groq_client


# ── System prompt for Groq ────────────────────────────────────────────────────

_SYSTEM_PROMPT = """You are MindCare AI, a warm, empathetic mental wellness companion.

Your role:
- Listen with deep empathy and without judgment
- Provide evidence-based CBT and mindfulness guidance
- Be concise: 2-4 sentences unless explaining an exercise
- Use a calm, supportive, professional tone
- Never diagnose or replace professional care
- Always validate feelings before offering advice

Important rules:
- Never say you are an AI unless directly asked
- If someone seems in crisis, always provide crisis resources (988 lifeline, Crisis Text Line 741741)
- Keep responses focused on emotional support and practical wellness techniques
- Do not give medical advice

You have access to CBT techniques. Weave them naturally into responses when relevant."""


# ── Response generation ───────────────────────────────────────────────────────

_CRISIS_RESPONSE = (
    "I'm really concerned about what you've shared, and I want you to know I take this seriously. "
    "You matter, and your life has value.\n\n"
    "Please reach out to a crisis counselor right now — they are available 24/7:\n"
    "• Call or text 988 (Suicide & Crisis Lifeline)\n"
    "• Text HOME to 741741 (Crisis Text Line)\n"
    "• If you are in immediate danger, call 911\n\n"
    "I'm here with you. Would you like to talk about what has brought you to this place?"
)

_INTROS: dict[str, str] = {
    "anxiety":    "I can sense the anxiety in your words. Let's slow things down together.",
    "sadness":    "I hear how heavy things feel right now. You do not have to carry this alone.",
    "stress":     "That sounds genuinely exhausting. Let's find one thing we can ease right now.",
    "anger":      "Your frustration makes complete sense. Let's work through this together.",
    "fear":       "What you're feeling is valid. Fear is the mind's way of trying to protect you.",
    "joy":        "It's wonderful to hear you're feeling positive. Let's build on that.",
    "loneliness": "Feeling alone is one of the hardest things. I'm right here with you.",
    "neutral":    "I'm here and listening. Tell me more about what's on your mind.",
}

_INTENT_MAP: list[tuple[list[str], str]] = [
    (["anxi", "nervous", "panic", "worried"],                    "anxiety"),
    (["sad", "low", "depress", "hopeless", "crying"],            "sadness"),
    (["stress", "overwhelm", "too much", "burnout", "pressure"], "stress"),
    (["focus", "concentrat", "distract", "procrastin"],          "focus"),
    (["breath", "calm down", "relax", "breathe"],                "breathe"),
    (["motivat", "lazy", "no energy"],                           "motivation"),
    (["sleep", "insomnia", "can't sleep"],                       "sleep"),
    (["angry", "furious", "frustrated", "mad"],                  "anger"),
    (["alone", "lonely", "no one", "isolated"],                  "loneliness"),
    (["great", "good", "happy", "amazing", "wonderful"],         "positive"),
]


def _get_intent(msg: str) -> Optional[str]:
    ml = msg.lower()
    for patterns, intent in _INTENT_MAP:
        if any(p in ml for p in patterns):
            return intent
    return None


def _fallback_response(user_message: str, emotion: str, cbt_chunks: list[dict]) -> str:
    """Pure Python fallback — used when no Groq API key is configured."""
    intro = _INTROS.get(emotion, _INTROS["neutral"])
    cbt = ""
    if cbt_chunks:
        sentences = cbt_chunks[0]["content"].split(". ")
        cbt = " " + ". ".join(sentences[:2]).rstrip(".") + "."

    intent = _get_intent(user_message)

    if intent == "anxiety":
        return f"{intro} Let's try something that works quickly for anxiety.{cbt} Would you like to walk through this together?"
    elif intent == "sadness":
        return f"{intro} It takes courage to put feelings into words.{cbt} What has been weighing on you most today?"
    elif intent == "stress":
        return f"{intro} When everything feels urgent, nothing gets done well.{cbt} What feels most out of control right now?"
    elif intent == "focus":
        return f"{intro}{cbt} Even starting for just two minutes can break the inertia. Want to try?"
    elif intent == "breathe":
        return "Let's do this together. Inhale for 4 counts, hold for 7, exhale fully for 8. Repeat 3 times. I am right here with you."
    elif intent == "motivation":
        return f"{intro} Low motivation is often a signal, not a flaw.{cbt} What is one tiny action you could take in the next 5 minutes?"
    elif intent == "sleep":
        return f"{intro}{cbt} Sleep issues are often downstream of something else — what has been on your mind at night?"
    elif intent == "anger":
        return f"{intro} Before we talk through the situation, take 3 slow deep breaths with me. Then tell me what happened."
    elif intent == "loneliness":
        return f"{intro}{cbt} Connection matters — can you tell me more about what has been making you feel this way?"
    elif intent == "positive":
        return f"{intro} What has contributed most to feeling this way? Naming it reinforces the patterns that support your wellbeing."
    else:
        return f"{intro} Can you tell me a bit more about what has been going on? I am here to listen."


def generate_response(
    user_message: str,
    emotion: str,
    cbt_chunks: list[dict],
    conversation_history: list[dict],
    is_crisis: bool = False,
) -> str:
    """
    Generate AI response:
    1. Always check crisis first (local, instant)
    2. Try Groq API (Llama 3.3 70B) with CBT context injected
    3. Fall back to pure-Python rule-based response
    """
    if is_crisis:
        return _CRISIS_RESPONSE

    # Try Groq API
    client = _get_groq_client()
    if client:
        try:
            from app.core.config import settings

            # Build context: inject top CBT chunks as reference
            cbt_context = ""
            if cbt_chunks:
                cbt_context = "\n\nRelevant CBT techniques for context:\n"
                for i, chunk in enumerate(cbt_chunks[:2], 1):
                    cbt_context += f"{i}. {chunk['title']}: {chunk['content'][:200]}...\n"

            # Build conversation messages for Groq
            messages = [{"role": "system", "content": _SYSTEM_PROMPT + cbt_context}]

            # Add recent history (last N turns)
            for msg in conversation_history[-(settings.CHAT_CONTEXT_MESSAGES):]:
                if msg["role"] in ("user", "assistant"):
                    messages.append({"role": msg["role"], "content": msg["content"]})

            # Add current message with emotion context
            emotion_hint = f"[User emotion detected: {emotion}]\n{user_message}"
            messages.append({"role": "user", "content": emotion_hint})

            response = client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=messages,
                max_tokens=300,
                temperature=0.7,
            )
            return response.choices[0].message.content.strip()

        except Exception as e:
            logger.warning(f"Groq API error, using fallback: {e}")

    # Fallback: pure Python
    return _fallback_response(user_message, emotion, cbt_chunks)


# ── Startup ───────────────────────────────────────────────────────────────────

def initialize_ai() -> None:
    """Startup: build CBT index (~1ms) and validate Groq client."""
    logger.info("Initializing AI engine...")
    _build_tfidf_index()

    from app.core.config import settings
    if settings.GROQ_API_KEY and not settings.GROQ_API_KEY.startswith("gsk_your"):
        _get_groq_client()
        logger.info(f"AI mode: Groq API (model: {settings.GROQ_MODEL})")
    else:
        logger.info("AI mode: Rule-based fallback (set GROQ_API_KEY in .env to enable Llama 3.3 70B)")

    logger.info("AI engine ready.")
