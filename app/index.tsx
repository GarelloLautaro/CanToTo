import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StyleSheet,
  Platform,
  SafeAreaView,
  KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../store/useGameStore';
import ParticipantList from '../components/ParticipantList';
import SpotifyImport from '../components/SpotifyImport';
import type { Song } from '../constants/defaultSongs';
import { Brand } from '../constants/colors';

export default function SetupScreen() {
  const router = useRouter();
  const { songs, addSong, removeSong, participants } = useGameStore();

  const [songTitle, setSongTitle] = useState('');
  const [songArtist, setSongArtist] = useState('');

  const canPlay = participants.length >= 2 && songs.length >= 1;

  const handleAddSong = () => {
    const title = songTitle.trim();
    const artist = songArtist.trim();
    if (!title || !artist) return;
    const newSong: Song = { title, artist, album: '', genre: '' };
    addSong(newSong);
    setSongTitle('');
    setSongArtist('');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>CanToTo</Text>
            <Text style={styles.subtitle}>Karaoke para fiestas 🎤⭐</Text>
          </View>

          {/* Participantes */}
          <ParticipantList />

          {/* Importar desde Spotify */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Importar desde Spotify</Text>
            <SpotifyImport
              onImport={(imported) => {
                imported.forEach((s) => addSong(s));
              }}
            />
          </View>

          {/* Canciones */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Canciones</Text>

            <View style={styles.songInputGroup}>
              <TextInput
                style={styles.input}
                value={songTitle}
                onChangeText={setSongTitle}
                placeholder="Título de la canción..."
                placeholderTextColor="#9CA3AF"
                autoCapitalize="words"
                returnKeyType="next"
              />
              <TextInput
                style={styles.input}
                value={songArtist}
                onChangeText={setSongArtist}
                placeholder="Artista..."
                placeholderTextColor="#9CA3AF"
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={handleAddSong}
              />
              <TouchableOpacity
                style={[
                  styles.addSongBtn,
                  (!songTitle.trim() || !songArtist.trim()) && styles.addBtnDisabled,
                ]}
                onPress={handleAddSong}
                disabled={!songTitle.trim() || !songArtist.trim()}
              >
                <Text style={styles.addSongBtnText}>Agregar canción</Text>
              </TouchableOpacity>
            </View>

            {songs.length === 0 ? (
              <Text style={styles.emptyHint}>No hay canciones. Agregá al menos una.</Text>
            ) : (
              <View style={styles.songListContainer}>
                <FlatList
                  data={songs}
                  keyExtractor={(_, i) => String(i)}
                  renderItem={({ item, index }) => (
                    <View style={styles.songItem}>
                      <View style={styles.songInfo}>
                        <Text style={styles.songTitle} numberOfLines={1}>
                          {item.title}
                        </Text>
                        <Text style={styles.songArtist} numberOfLines={1}>
                          {item.artist}
                        </Text>
                      </View>
                      <TouchableOpacity onPress={() => removeSong(index)} hitSlop={8}>
                        <Text style={styles.songRemove}>×</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  scrollEnabled={true}
                  nestedScrollEnabled={true}
                  ItemSeparatorComponent={() => <View style={styles.separator} />}
                />
              </View>
            )}
          </View>
        </ScrollView>

        {/* Botón ir a la ruleta */}
        <View style={styles.footer}>
          {!canPlay && (
            <Text style={styles.footerHint}>
              {participants.length < 2
                ? `Necesitás ${2 - participants.length} participante${participants.length === 1 ? '' : 's'} más`
                : 'Agregá al menos una canción'}
            </Text>
          )}
          <TouchableOpacity
            style={[styles.playBtn, !canPlay && styles.playBtnDisabled]}
            onPress={() => router.push('/wheel')}
            disabled={!canPlay}
          >
            <Text style={styles.playBtnText}>Ir a la ruleta 🎡</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 8,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 8,
  },
  logo: {
    fontSize: 36,
    fontWeight: '800',
    color: Brand.red,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  songInputGroup: {
    gap: 8,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5C0C0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    fontSize: 15,
    color: '#1F2937',
    backgroundColor: '#FFF8F8',
  },
  addSongBtn: {
    backgroundColor: Brand.red,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addBtnDisabled: {
    backgroundColor: Brand.redMuted,
  },
  addSongBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 8,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  songArtist: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 1,
  },
  songRemove: {
    fontSize: 22,
    color: '#9CA3AF',
    lineHeight: 24,
  },
  separator: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  songListContainer: {
    maxHeight: 220,
    borderWidth: 1,
    borderColor: '#F3E8E8',
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 4,
  },
  emptyHint: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  footer: {
    padding: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#FCE8E8',
    gap: 8,
  },
  footerHint: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
  },
  playBtn: {
    backgroundColor: Brand.red,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: Brand.red,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  playBtnDisabled: {
    backgroundColor: Brand.redMuted,
    shadowOpacity: 0,
    elevation: 0,
  },
  playBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
