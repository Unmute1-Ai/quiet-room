// Vercel serverless function: deploy the talk-server folder, endpoint is /api/session.
import { handle } from '../session.mjs';

export default async function (req, res) {
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const r = await handle({ method: req.method, origin: req.headers.origin, ip });
  for (const [k, v] of Object.entries(r.headers)) res.setHeader(k, v);
  res.status(r.status).send(r.body);
}
