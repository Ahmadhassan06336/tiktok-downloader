const proxied = /(^|\.)(cdninstagram\.com|fbcdn\.net)$/;

async function instagram(url, res) {
  const token = process.env.APIFY_TOKEN;
  if (!token) return res.status(500).json({ error: 'Instagram is not set up yet: APIFY_TOKEN is missing.' });
  try {
    const r = await fetch('https://snapinsta--instagram-downloader-api.apify.actor/api/download', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    const d = await r.json();
    if (!r.ok || !d.media?.length)
      return res.status(404).json({ error: d.error?.message || 'Media not found. Check that the post is public.' });
    const items = d.media.map((m, i) => {
      const video = String(m.fileType).startsWith('video') || /\.mp4(\?|$)/.test(m.url);
      return {
        label: `Download ${video ? 'video' : 'photo'}${d.media.length > 1 ? ' ' + (i + 1) : ''}`,
        url: m.url,
        type: video ? 'mp4' : 'jpg',
        direct: !proxied.test(new URL(m.url).hostname)
      };
    });
    res.json({ title: 'Instagram media', cover: d.media[0].thumbnail || '', items });
  } catch {
    res.status(502).json({ error: 'The server is busy. Please try again shortly.' });
  }
}

export default async function handler(req, res) {
  const url = String(req.query.url || '').trim();
  if (/^https:\/\/(www\.)?instagram\.com\//i.test(url)) return instagram(url, res);
  if (!/^https:\/\/([a-z]+\.)?tiktok\.com\//i.test(url))
    return res.status(400).json({ error: 'Please paste a valid TikTok or Instagram link.' });
  try {
    const r = await fetch('https://www.tikwm.com/api/', {
      method: 'POST',
      body: new URLSearchParams({ url, hd: '1' })
    });
    const { data } = await r.json();
    if (!data || !(data.hdplay || data.play))
      return res.status(404).json({ error: 'Video not found. Check that the video is public.' });
    const full = u => (u ? new URL(u, 'https://www.tikwm.com').href : '');
    res.json({
      title: data.title || 'TikTok video',
      cover: full(data.cover),
      hd: full(data.hdplay),
      sd: full(data.play),
      music: full(data.music)
    });
  } catch {
    res.status(502).json({ error: 'The server is busy. Please try again shortly.' });
  }
}
