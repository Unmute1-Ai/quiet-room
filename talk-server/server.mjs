// Standalone Node server (Render, Fly, Railway, a VPS, or your own machine).
// POST /session -> { key, expires_at, model }. Run: node server.mjs
import { createServer } from 'node:http';
import { handle } from './session.mjs';

const port = Number(process.env.PORT || 8787);

createServer(async (req, res) => {
  if (req.url !== '/session') { res.writeHead(404).end(); return; }
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress;
  const r = await handle({ method: req.method, origin: req.headers.origin, ip });
  res.writeHead(r.status, r.headers).end(r.body);
}).listen(port, () => console.log(`Quiet Room talk server on :${port}/session`));
