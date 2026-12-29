import { Readable } from 'node:stream';

const allowed = /(^|\.)(tikwm\.com|tiktokcdn\.com|tiktokcdn-us\.com|tiktokv\.com)$/;

export default async function handler(req, res) {
  try {
    const u = new URL(req.query.u);
    if (u.protocol !== 'https:' || !allowed.test(u.hostname)) return res.status(400).end('Invalid link');
    const r = await fetch(u);
    if (!r.ok) return res.status(502).end('Download failed');
    const mp3 = req.query.type === 'mp3';
    res.setHeader('Content-Type', mp3 ? 'audio/mpeg' : 'video/mp4');
    res.setHeader('Content-Disposition', `attachment; filename="tiktok-${Date.now()}.${mp3 ? 'mp3' : 'mp4'}"`);
    Readable.fromWeb(r.body).pipe(res);
  } catch {
    res.status(400).end('Invalid link');
  }
}
