export default async function handler(req, res) {
  const url = String(req.query.url || '').trim();
  if (!/^https:\/\/([a-z]+\.)?tiktok\.com\//i.test(url))
    return res.status(400).json({ error: 'Sahi TikTok link paste karein.' });
  try {
    const r = await fetch('https://www.tikwm.com/api/', {
      method: 'POST',
      body: new URLSearchParams({ url, hd: '1' })
    });
    const { data } = await r.json();
    if (!data || !(data.hdplay || data.play))
      return res.status(404).json({ error: 'Video nahi mili. Check karein ke video public hai.' });
    const full = u => (u ? new URL(u, 'https://www.tikwm.com').href : '');
    res.json({
      title: data.title || 'TikTok video',
      cover: full(data.cover),
      hd: full(data.hdplay),
      sd: full(data.play),
      music: full(data.music)
    });
  } catch {
    res.status(502).json({ error: 'Server busy hai, thori dair baad try karein.' });
  }
}
