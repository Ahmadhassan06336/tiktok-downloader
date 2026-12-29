import { Readable } from 'node:stream';

const allowed = /(^|\.)(tikwm\.com|tiktokcdn\.com|tiktokcdn-us\.com|tiktokv\.com|cdninstagram\.com|fbcdn\.net)$/;

export default async function handler(req, res) {
  try {
    const u = new URL(req.query.u);
    if (u.protocol !== 'https:' || !allowed.test(u.hostname)) return res.status(400).end('Invalid link');
    const r = await fetch(u);
    if (!r.ok) return res.status(502).end('Download failed');
    const [mime, ext] = req.query.type === 'mp3' ? ['audio/mpeg', 'mp3']
      : req.query.type === 'jpg' ? ['image/jpeg', 'jpg'] : ['video/mp4', 'mp4'];
    res.setHeader('Content-Type', mime);
    res.setHeader('Content-Disposition', `attachment; filename="video-${Date.now()}.${ext}"`);
    Readable.fromWeb(r.body).pipe(res);
  } catch {
    res.status(400).end('Invalid link');
  }
}
