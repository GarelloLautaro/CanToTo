import { View, Text, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { Brand } from '../constants/colors';

type Props = {
  lyrics: string | null;
  loading: boolean;
};

export default function LyricsBox({ lyrics, loading }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Letra</Text>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={Brand.red} size="large" />
          <Text style={styles.loadingText}>Buscando letra…</Text>
        </View>
      ) : lyrics ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.lyricsText}>{lyrics.trim()}</Text>
        </ScrollView>
      ) : (
        <View style={styles.centered}>
          <Text style={styles.notFoundIcon}>🎵</Text>
          <Text style={styles.notFoundText}>No se encontró la letra</Text>
          <Text style={styles.notFoundHint}>
            Podés cantarla de memoria o buscarla en el celu 😄
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderTopWidth: 1,
    borderTopColor: '#F5C6C6',
    paddingTop: 16,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 24,
  },
  loadingText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  lyricsText: {
    fontSize: 15,
    lineHeight: 26,
    color: '#374151',
  },
  notFoundIcon: {
    fontSize: 40,
  },
  notFoundText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4B5563',
  },
  notFoundHint: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center',
    paddingHorizontal: 16,
  },
});
