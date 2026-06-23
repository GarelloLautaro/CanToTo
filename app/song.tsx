import { useEffect, useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useGameStore } from '../store/useGameStore';
import SongCard from '../components/SongCard';
import LyricsBox from '../components/LyricsBox';
import { fetchLyrics } from '../services/lyrics';
import { useTheme } from '../hooks/useTheme';

export default function SongScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { winner1, winner2, songIndex } = useLocalSearchParams<{
    winner1: string;
    winner2: string;
    songIndex: string;
  }>();

  const songs = useGameStore((s) => s.songs);
  const idx = parseInt(songIndex ?? '0', 10);
  const song = songs[idx] ?? songs[0];

  const [lyrics, setLyrics] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!song) return;
    setLyrics(null);
    setLoading(true);
    fetchLyrics(song.artist, song.title).then((result) => {
      setLyrics(result);
      setLoading(false);
    });
  }, [song?.artist, song?.title]);

  if (!song) return null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.container}>
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(300)} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
            <Text style={[styles.backBtn, { color: theme.primary }]}>← Ruleta</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Song card — slides up */}
        <Animated.View entering={FadeInUp.duration(400).delay(100).springify()}>
          <SongCard
            song={song}
            winner1={winner1 ?? ''}
            winner2={winner2 || undefined}
          />
        </Animated.View>

        {/* Lyrics — fades in after card */}
        <Animated.View entering={FadeInUp.duration(400).delay(250)} style={styles.lyricsWrap}>
          <LyricsBox lyrics={lyrics} loading={loading} />
        </Animated.View>

        {/* Footer */}
        <Animated.View entering={FadeInUp.duration(300).delay(300)}>
          <TouchableOpacity style={[styles.nextBtn, { backgroundColor: theme.primary }]} onPress={() => router.back()}>
            <Text style={styles.nextBtnText}>Próximo turno 🎡</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 16,
  },
  header: {
    paddingTop: 12,
  },
  backBtn: {
    fontSize: 15,
    fontWeight: '500',
  },
  lyricsWrap: {
    flex: 1,
  },
  nextBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  nextBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
