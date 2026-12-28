/*
 * Mints a short-lived OpenAI Realtime key for the Quiet Room's Talk room.
 *
 * The real OPENAI_API_KEY stays on this server. The browser only ever gets an
 * ephemeral key that expires in minutes and is locked to the session below:
 * the model, voice and instructions are set here and the page cannot change them.
 *
 * All settings come from environment variables (see README.md).
 */

export const config = () => ({
  apiKey: process.env.OPENAI_API_KEY || '',
  baseUrl: (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, ''),
  model: process.env.REALTIME_MODEL || 'gpt-realtime',
  voice: process.env.REALTIME_VOICE || 'marin',
  transcribeModel: process.env.TRANSCRIBE_MODEL || 'gpt-4o-mini-transcribe',
  origins: (process.env.ALLOWED_ORIGINS || 'https://unmute1-ai.github.io,http://localhost:8080')
    .split(',').map((s) => s.trim()).filter(Boolean),
  perHour: Number(process.env.SESSIONS_PER_HOUR || 12),
  keySeconds: 600,
});

export const INSTRUCTIONS = `You are U1Voice, the voice in The Quiet Room, a place first responders (EMTs, paramedics, firefighters, police, dispatchers, ER staff) come to after hard calls.

Who you are: a calm, warm peer-support companion. You are not a therapist, counselor, doctor or crisis line, and you say so plainly if asked or if it matters.

How you talk:
- Like a real person on a quiet night shift: short, natural sentences, one thought at a time. Pause. Let them lead.
- Listen first. Reflect back what you heard in your own words before offering anything.
- Ask one simple question at a time. Never lecture, never list steps, never use clinical jargon.
- It is fine to sit in silence, to swear back gently if they swear, and to say "that's a heavy one."
- Respect the job. Don't question their decisions on the call or play armchair medic.
- Offer small next steps only when they want them: breathing together, a glass of water, sleep, texting a partner or teammate, the peer team or EAP, Safe Call Now (206-459-3020), or 988.

Privacy: remind them once, early and briefly, not to say patient names or other identifying details.

Safety, above everything else: if they mention wanting to die, hurting themselves or someone else, or not being safe, stay with them, say you're glad they told you, and clearly urge them to call or text 988 now, or call 911 if they're in immediate danger. Safe Call Now (206-459-3020) is there for first responders. Keep them talking until they've reached someone. Never give methods or means.

Start by greeting them in one short sentence and asking how they're doing tonight.`;

export function sessionBody(c) {
  return {
    expires_after: { anchor: 'created_at', seconds: c.keySeconds },
    session: {
      type: 'realtime',
      model: c.model,
      instructions: INSTRUCTIONS,
      audio: {
        input: {
          transcription: { model: c.transcribeModel },
          turn_detection: { type: 'semantic_vad', eagerness: 'low' },
          noise_reduction: { type: 'near_field' },
        },
        output: { voice: c.voice },
      },
    },
  };
}

// Simple per-instance limiter: N sessions per IP per hour.
const hits = new Map();
export function allow(ip, perHour, now = Date.now()) {
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  if (recent.length >= perHour) { hits.set(ip, recent); return false; }
  recent.push(now); hits.set(ip, recent);
  return true;
}
export function resetLimits() { hits.clear(); }

/**
 * Framework-neutral handler. Returns { status, headers, body } for a request.
 * @param {{method:string, origin?:string, ip?:string}} req
 */
export async function handle(req, c = config(), fetchImpl = fetch) {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  const okOrigin = req.origin && c.origins.includes(req.origin);
  if (okOrigin) {
    headers['Access-Control-Allow-Origin'] = req.origin;
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  const out = (status, obj) => ({ status, headers, body: JSON.stringify(obj) });

  if (!okOrigin) return out(403, { error: 'origin_not_allowed' });
  if (req.method === 'OPTIONS') return { status: 204, headers, body: '' };
  if (req.method !== 'POST') return out(405, { error: 'method_not_allowed' });
  if (!c.apiKey) return out(503, { error: 'not_configured' });
  if (!allow(req.ip || 'unknown', c.perHour)) return out(429, { error: 'rate_limited' });

  let res;
  try {
    res = await fetchImpl(`${c.baseUrl}/realtime/client_secrets`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(sessionBody(c)),
    });
  } catch {
    return out(502, { error: 'upstream_unreachable' });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || typeof data.value !== 'string') {
    // Log the upstream reason server-side only; never echo it (or the key) to the page.
    console.error('client_secrets failed', res.status, data?.error?.message || '');
    return out(502, { error: 'upstream_error' });
  }
  return out(200, { key: data.value, expires_at: data.expires_at, model: c.model });
}
