import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { handle, sessionBody, resetLimits } from './session.mjs';

const ORIGIN = 'https://unmute1-ai.github.io';
const base = { apiKey: 'sk-test', baseUrl: 'https://api.example', model: 'gpt-realtime', voice: 'marin',
  transcribeModel: 'gpt-4o-mini-transcribe', origins: [ORIGIN], perHour: 2, keySeconds: 600 };
const okFetch = async () => new Response(JSON.stringify({ value: 'ek_abc', expires_at: 123 }), { status: 200 });

beforeEach(() => resetLimits());

test('rejects unknown origins without CORS headers', async () => {
  const r = await handle({ method: 'POST', origin: 'https://evil.example', ip: '1' }, base, okFetch);
  assert.equal(r.status, 403);
  assert.equal(r.headers['Access-Control-Allow-Origin'], undefined);
});

test('rejects a missing origin', async () => {
  assert.equal((await handle({ method: 'POST', ip: '1' }, base, okFetch)).status, 403);
});

test('answers preflight for the allowed origin', async () => {
  const r = await handle({ method: 'OPTIONS', origin: ORIGIN, ip: '1' }, base, okFetch);
  assert.equal(r.status, 204);
  assert.equal(r.headers['Access-Control-Allow-Origin'], ORIGIN);
});

test('fails safely with no API key', async () => {
  const r = await handle({ method: 'POST', origin: ORIGIN, ip: '1' }, { ...base, apiKey: '' }, okFetch);
  assert.equal(r.status, 503);
  assert.deepEqual(JSON.parse(r.body), { error: 'not_configured' });
});

test('mints an ephemeral key and never returns the real key', async () => {
  let sent;
  const f = async (url, init) => { sent = { url, init }; return okFetch(); };
  const r = await handle({ method: 'POST', origin: ORIGIN, ip: '1' }, base, f);
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.body), { key: 'ek_abc', expires_at: 123, model: 'gpt-realtime' });
  assert.ok(!r.body.includes('sk-test'));
  assert.equal(sent.url, 'https://api.example/realtime/client_secrets');
  assert.equal(sent.init.headers.Authorization, 'Bearer sk-test');
  const body = JSON.parse(sent.init.body);
  assert.equal(body.session.audio.output.voice, 'marin');
  assert.match(body.session.instructions, /988/);
});

test('rate limits per IP', async () => {
  const req = { method: 'POST', origin: ORIGIN, ip: '9' };
  assert.equal((await handle(req, base, okFetch)).status, 200);
  assert.equal((await handle(req, base, okFetch)).status, 200);
  assert.equal((await handle(req, base, okFetch)).status, 429);
  assert.equal((await handle({ ...req, ip: '10' }, base, okFetch)).status, 200);
});

test('hides upstream errors from the page', async () => {
  const bad = async () => new Response(JSON.stringify({ error: { message: 'Incorrect API key sk-test' } }), { status: 401 });
  const r = await handle({ method: 'POST', origin: ORIGIN, ip: '1' }, base, bad);
  assert.equal(r.status, 502);
  assert.ok(!r.body.includes('sk-test'));
});

test('upstream unreachable is a 502', async () => {
  const down = async () => { throw new Error('ECONNREFUSED'); };
  assert.equal((await handle({ method: 'POST', origin: ORIGIN, ip: '1' }, base, down)).status, 502);
});

test('only POST mints', async () => {
  assert.equal((await handle({ method: 'GET', origin: ORIGIN, ip: '1' }, base, okFetch)).status, 405);
});

test('key lifetime is short', () => {
  assert.equal(sessionBody(base).expires_after.seconds, 600);
});
