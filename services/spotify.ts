import type { Song } from '../constants/defaultSongs';

export const CLIENT_ID = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID ?? '';

export function extractPlaylistId(input: string): string | null {
  const uriMatch = input.match(/spotify:playlist:([A-Za-z0-9]+)/);
  if (uriMatch) return uriMatch[1];
  const urlMatch = input.match(/playlist\/([A-Za-z0-9]+)/);
  if (urlMatch) return urlMatch[1];
  if (/^[A-Za-z0-9]{22}$/.test(input.trim())) return input.trim();
  return null;
}

let userAccessToken: string | null = null;

export function setUserAccessToken(token: string) {
  userAccessToken = token;
}

export function clearUserAccessToken() {
  userAccessToken = null;
}

export function hasUserToken(): boolean {
  return userAccessToken !== null;
}

export async function fetchPlaylistTracks(playlistId: string): Promise<Song[]> {
  if (!userAccessToken) throw new Error('NOT_AUTHENTICATED');

  const songs: Song[] = [];
  let nextUrl: string | null =
    `https://api.spotify.com/v1/playlists/${playlistId}/items` +
    `?limit=50&fields=next,items(track(name,artists(name),album(name)))`;

  while (nextUrl) {
    const res = await fetch(nextUrl, {
      headers: { Authorization: `Bearer ${userAccessToken}` },
    });
    if (res.status === 401) {
      userAccessToken = null;
      throw new Error('AUTH_ERROR');
    }
    if (res.status === 403) throw new Error('PLAYLIST_PRIVATE');
    if (res.status === 404) throw new Error('NOT_FOUND');
    if (!res.ok) throw new Error('FETCH_ERROR');

    const data: {
      next?: string | null;
      items?: Array<{
        track?: {
          name?: string;
          artists?: Array<{ name?: string }>;
          album?: { name?: string };
        };
      }>;
    } = await res.json();

    for (const item of data.items ?? []) {
      const track = item?.track;
      if (!track?.name) continue;
      songs.push({
        title: track.name,
        artist: track.artists?.[0]?.name ?? '',
        album: track.album?.name ?? '',
        genre: '',
      });
    }
    nextUrl = data.next ?? null;
  }
  return songs;
}
