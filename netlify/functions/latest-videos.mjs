// Returns the newest full video and newest Short from the YouTube channel.
// YouTube keeps full videos in the UULF playlist and Shorts in UUSH.
const CHANNEL = 'fVMJpzsxxiR-oKuxmZAVWw';

const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&');

function parseNewest(xml) {
  const entry = xml.match(/<entry>([\s\S]*?)<\/entry>/)?.[1];
  const id = entry?.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
  const title = entry?.match(/<title>([\s\S]*?)<\/title>/)?.[1];
  return id && title ? { id, title: decode(title) } : null;
}

async function newest(prefix) {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${prefix}${CHANNEL}`, { signal: AbortSignal.timeout(5000) });
    return res.ok ? parseNewest(await res.text()) : null;
  } catch { return null; }
}

export default async () => {
  const [video, short] = await Promise.all([newest('UULF'), newest('UUSH')]);
  const ok = video && short;
  return Response.json({ video, short }, {
    headers: {
      'Cache-Control': 'public, max-age=0, must-revalidate',
      // Keep good answers for 30 minutes, and retry soon after a failure.
      'Netlify-CDN-Cache-Control': ok ? 'public, s-maxage=1800, stale-while-revalidate=86400' : 'public, s-maxage=60',
    },
  });
};

export const config = { path: '/api/latest-videos' };
