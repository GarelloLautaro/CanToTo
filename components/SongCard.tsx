import { View, Text, StyleSheet } from 'react-native';
import type { Song } from '../constants/defaultSongs';
import { Brand } from '../constants/colors';

type Props = {
  song: Song;
  winner1: string;
  winner2?: string;
};

const GENRE_COLORS: Record<string, string> = {
  Rock: '#EF4444',
  Pop: '#3B82F6',
  Reggaeton: '#10B981',
  Urban: '#8B5CF6',
  Vallenato: Brand.gold,
  'Pop Latino': '#EC4899',
  'Synth-pop': '#06B6D4',
};

export default function SongCard({ song, winner1, winner2 }: Props) {
  const genreColor = GENRE_COLORS[song.genre] ?? '#6B7280';

  return (
    <View style={styles.card}>
      {/* Winner(s) */}
      <View style={styles.winnersRow}>
        <View style={[styles.winnerChip, styles.chip1]}>
          <Text style={styles.winnerChipText}>🎤 {winner1}</Text>
        </View>
        {winner2 ? (
          <View style={[styles.winnerChip, styles.chip2]}>
            <Text style={styles.winnerChipText}>🎤 {winner2}</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.songTitle} numberOfLines={2}>
        {song.title}
      </Text>
      <Text style={styles.artist} numberOfLines={1}>
        {song.artist}
      </Text>

      {(song.album || song.genre) ? (
        <View style={styles.metaRow}>
          {song.album ? (
            <Text style={styles.album} numberOfLines={1}>
              {song.album}
            </Text>
          ) : null}
          {song.genre ? (
            <View style={[styles.genreBadge, { backgroundColor: genreColor + '22' }]}>
              <Text style={[styles.genreText, { color: genreColor }]}>{song.genre}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.redLight,
    borderRadius: 20,
    padding: 24,
    gap: 8,
    borderWidth: 1,
    borderColor: '#F5C6C6',
  },
  winnersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  winnerChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  chip1: {
    backgroundColor: Brand.red,
  },
  chip2: {
    backgroundColor: Brand.gold,
  },
  winnerChipText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  songTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
    lineHeight: 34,
  },
  artist: {
    fontSize: 18,
    fontWeight: '500',
    color: '#4B5563',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  album: {
    fontSize: 13,
    color: '#9CA3AF',
    flex: 1,
  },
  genreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  genreText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
