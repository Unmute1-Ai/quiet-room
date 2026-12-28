# Quiet Room talk server

Turns on the Talk room's live voice (U1Voice, OpenAI Realtime over WebRTC).

The page can't hold your OpenAI API key, so this tiny server does. When someone taps
**Start talking**, the page asks this server for a key that expires in 10 minutes and is
locked to U1Voice's model, voice and instructions. The page then talks to OpenAI directly.

No dependencies. Node 20+.

## Settings (environment variables)
| Variable | Default | |
|---|---|---|
| `OPENAI_API_KEY` | — | **Required.** Without it the server answers 503 and the page says voice isn't on. |
| `ALLOWED_ORIGINS` | `https://unmute1-ai.github.io,http://localhost:8080` | Sites allowed to ask for keys. |
| `REALTIME_MODEL` | `gpt-realtime` | |
| `REALTIME_VOICE` | `marin` | Try `cedar` for a deeper voice. |
| `TRANSCRIBE_MODEL` | `gpt-4o-mini-transcribe` | Live captions of what you say. |
| `SESSIONS_PER_HOUR` | `12` | Per IP, per server instance. |

## Run it
```
node server.mjs        # POST http://localhost:8787/session
node --test            # 10 tests
```

## Deploy on Vercel
Deploy this folder as its own project and set `OPENAI_API_KEY` in the project's settings.
The endpoint is `https://<your-project>.vercel.app/api/session`.
Any other Node host works too with `node server.mjs` (endpoint `/session`).

## Switch it on in the app
In `../index.html` set the endpoint:
```html
<meta name="quietroom:talk-server" content="https://<your-project>.vercel.app/api/session">
```
Bump `VERSION` in `../sw.js`, commit and push.

## Costs and privacy
Every conversation is billed to the OpenAI account that owns the key. Sessions end after 20 minutes.
Audio and captions go to OpenAI to make replies; OpenAI's API data policy applies (by default
it may keep API data up to 30 days for abuse monitoring). The Quiet Room itself stores nothing.
