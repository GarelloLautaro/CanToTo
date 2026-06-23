const lyricsCache: Record<string, string> = {};

async function fromLyricsOvh(artist: string, title: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.lyrics ?? null;
  } catch {
    return null;
  }
}

async function fromAnthropic(artist: string, title: string): Promise<string | null> {
  const apiKey = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `Escribí la letra de la canción "${title}" de ${artist}. Solo la letra, sin encabezados ni explicaciones.`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return (data.content?.[0]?.text as string) ?? null;
  } catch {
    return null;
  }
}

export async function fetchLyrics(artist: string, title: string): Promise<string | null> {
  const key = `${artist}__${title}`;
  if (lyricsCache[key]) return lyricsCache[key];

  const lyrics = (await fromLyricsOvh(artist, title)) ?? (await fromAnthropic(artist, title));

  if (lyrics) lyricsCache[key] = lyrics;
  return lyrics;
}
