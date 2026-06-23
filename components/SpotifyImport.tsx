import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Platform,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri, useAuthRequest } from 'expo-auth-session';
import type { Song } from '../constants/defaultSongs';
import {
  CLIENT_ID,
  extractPlaylistId,
  fetchPlaylistTracks,
  setUserAccessToken,
  clearUserAccessToken,
  hasUserToken,
} from '../services/spotify';

WebBrowser.maybeCompleteAuthSession();

const DISCOVERY = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

const REDIRECT_URI =
  Platform.OS === 'web'
    ? 'https://localhost:8081'
    : makeRedirectUri({ native: 'cantoto://callback' });

type Props = { onImport: (songs: Song[]) => void };
type ImportState = 'idle' | 'importing' | 'success';

const ERROR_MESSAGES: Record<string, string> = {
  AUTH_ERROR: 'La sesión expiró. Volvé a conectar con Spotify.',
  NOT_AUTHENTICATED: 'Conectá tu cuenta de Spotify primero.',
  PLAYLIST_PRIVATE: 'La playlist es privada. Hacela pública en Spotify.',
  NOT_FOUND: 'Playlist no encontrada. Verificá el enlace.',
  FETCH_ERROR: 'Error al obtener la playlist. Verificá tu conexión.',
  INVALID_ID: 'El enlace no parece ser una playlist de Spotify válida.',
};

export default function SpotifyImport({ onImport }: Props) {
  const [playlistInput, setPlaylistInput] = useState('');
  const [importState, setImportState] = useState<ImportState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [importedCount, setImportedCount] = useState(0);
  const [connected, setConnected] = useState(hasUserToken());
  const [connecting, setConnecting] = useState(false);

  const [request, response, promptAsync] = useAuthRequest(
    {
      clientId: CLIENT_ID,
      scopes: ['playlist-read-private', 'playlist-read-collaborative'],
      usePKCE: true,
      redirectUri: REDIRECT_URI,
    },
    DISCOVERY,
  );

  useEffect(() => {
    if (response?.type === 'success') {
      exchangeCode(response.params.code);
    } else if (response?.type === 'error' || response?.type === 'cancel') {
      setConnecting(false);
      if (response.type === 'error') {
        setError('Error al conectar con Spotify. Intentá de nuevo.');
      }
    }
  }, [response]);

  async function exchangeCode(code: string) {
    try {
      const body = new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
        client_id: CLIENT_ID,
        code_verifier: request!.codeVerifier!,
      });

      const res = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      if (!res.ok) throw new Error();
      const data: { access_token: string } = await res.json();
      setUserAccessToken(data.access_token);
      setConnected(true);
      setError(null);
    } catch {
      setError('Error al conectar con Spotify. Intentá de nuevo.');
    } finally {
      setConnecting(false);
    }
  }

  async function handleImport() {
    setError(null);
    const id = extractPlaylistId(playlistInput.trim());
    if (!id) {
      setError(ERROR_MESSAGES.INVALID_ID);
      return;
    }

    setImportState('importing');
    try {
      const songs = await fetchPlaylistTracks(id);
      if (songs.length === 0) {
        setError('La playlist está vacía o no tiene canciones accesibles.');
        setImportState('idle');
        return;
      }
      onImport(songs);
      setImportedCount(songs.length);
      setPlaylistInput('');
      setImportState('success');
      setTimeout(() => setImportState('idle'), 3000);
    } catch (e: unknown) {
      const code = e instanceof Error ? e.message : 'FETCH_ERROR';
      if (code === 'AUTH_ERROR') {
        setConnected(false);
        clearUserAccessToken();
      }
      setError(ERROR_MESSAGES[code] ?? ERROR_MESSAGES.FETCH_ERROR);
      setImportState('idle');
    }
  }

  if (!CLIENT_ID) {
    return (
      <View style={styles.notice}>
        <Text style={styles.noticeText}>
          Para usar Spotify, agregá{' '}
          <Text style={styles.code}>EXPO_PUBLIC_SPOTIFY_CLIENT_ID</Text> en tu archivo{' '}
          <Text style={styles.code}>.env</Text>.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.spotifyIcon}>♪</Text>
        <Text style={styles.title}>Spotify</Text>
        {connected && <Text style={styles.connectedBadge}>✓ Conectado</Text>}
      </View>

      {!connected ? (
        <TouchableOpacity
          style={[styles.connectBtn, (!request || connecting) && styles.disabledBtn]}
          onPress={() => {
            setConnecting(true);
            setError(null);
            promptAsync();
          }}
          disabled={!request || connecting}
        >
          {connecting ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.connectBtnText}>Conectar con Spotify</Text>
          )}
        </TouchableOpacity>
      ) : (
        <>
          <TextInput
            style={styles.input}
            value={playlistInput}
            onChangeText={setPlaylistInput}
            placeholder="Enlace o ID de playlist…"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleImport}
          />
          <TouchableOpacity
            style={[
              styles.importBtn,
              (!playlistInput.trim() || importState === 'importing') && styles.disabledBtn,
            ]}
            onPress={handleImport}
            disabled={!playlistInput.trim() || importState === 'importing'}
          >
            {importState === 'importing' ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : importState === 'success' ? (
              <Text style={styles.importBtnText}>✓ {importedCount} canciones importadas</Text>
            ) : (
              <Text style={styles.importBtnText}>Importar playlist</Text>
            )}
          </TouchableOpacity>
        </>
      )}

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  spotifyIcon: {
    fontSize: 18,
    color: '#1DB954',
    fontWeight: '900',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  connectedBadge: {
    fontSize: 12,
    color: '#1DB954',
    fontWeight: '600',
    marginLeft: 4,
  },
  connectBtn: {
    backgroundColor: '#1DB954',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  connectBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    fontSize: 14,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  importBtn: {
    backgroundColor: '#1DB954',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  disabledBtn: {
    opacity: 0.5,
  },
  importBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  errorText: {
    fontSize: 13,
    color: '#EF4444',
  },
  notice: {
    backgroundColor: '#FEF9C3',
    borderRadius: 10,
    padding: 12,
  },
  noticeText: {
    fontSize: 13,
    color: '#713F12',
    lineHeight: 18,
  },
  code: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    color: '#6B7280',
  },
});
