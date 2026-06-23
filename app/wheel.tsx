import { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Switch,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../store/useGameStore';
import Wheel from '../components/Wheel';
import { playSpin } from '../services/sound';
import { useTheme } from '../hooks/useTheme';

type Phase = 'idle' | 'spinning' | 'result';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const WHEEL_SIZE = Math.min(SCREEN_WIDTH - 48, 340);

export default function WheelScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { remaining, participants, songs, removeFromRemaining, resetRemaining } = useGameStore();

  const [isDuo, setIsDuo] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [winner1, setWinner1] = useState<string | null>(null);
  const [winner2, setWinner2] = useState<string | null>(null);
  const [spinToIndex, setSpinToIndex] = useState<number | null>(null);
  // segments shown on the wheel (changes between spin1 and spin2 in duo mode)
  const [currentSegments, setCurrentSegments] = useState<string[]>(remaining);

  const isRoundComplete = remaining.length === 0;

  // Derived: which song was picked for this turn
  const [pickedSong, setPickedSong] = useState<number | null>(null);

  function pickWinner(pool: string[]): { name: string; index: number } {
    const index = Math.floor(Math.random() * pool.length);
    return { name: pool[index], index };
  }

  function handleSpin() {
    if (remaining.length === 0) return;

    const pool = remaining;
    const { name, index } = pickWinner(pool);

    setCurrentSegments([...pool]);
    setWinner1(name);
    setWinner2(null);
    setSpinToIndex(index);
    setPhase('spinning');
    setPickedSong(Math.floor(Math.random() * songs.length));
    playSpin();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }

  function handleSpinDuo2() {
    if (!winner1) return;
    const pool = remaining.filter((p) => p !== winner1);
    if (pool.length === 0) return;

    const { name, index } = pickWinner(pool);
    setCurrentSegments(pool);
    setWinner2(name);
    setSpinToIndex(null);
    setTimeout(() => setSpinToIndex(index), 50);
    setPhase('spinning');
    playSpin();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }

  function handleSpinEnd() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPhase('result');
  }

  function handleConfirm() {
    if (winner1) removeFromRemaining(winner1);
    if (winner2) removeFromRemaining(winner2);
    router.push({
      pathname: '/song',
      params: {
        winner1: winner1 ?? '',
        winner2: winner2 ?? '',
        songIndex: String(pickedSong ?? 0),
      },
    });
  }

  function handleNewRound() {
    resetRemaining();
    setPhase('idle');
    setWinner1(null);
    setWinner2(null);
    setSpinToIndex(null);
    setCurrentSegments(participants);
  }

  const showDuoSpin2 =
    isDuo && phase === 'result' && winner1 !== null && winner2 === null;

  const displaySegments = useMemo(() => {
    if (phase === 'idle') return remaining;
    return currentSegments;
  }, [phase, remaining, currentSegments]);

  if (isRoundComplete && phase === 'idle') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <View style={styles.roundComplete}>
          <Text style={styles.roundCompleteIcon}>🎉</Text>
          <Text style={[styles.roundCompleteTitle, { color: theme.text }]}>¡Ronda completa!</Text>
          <Text style={[styles.roundCompleteSubtitle, { color: theme.textSecondary }]}>
            Todos cantaron. ¿Arrancamos otra ronda?
          </Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleNewRound}>
            <Text style={styles.primaryBtnText}>Nueva ronda</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.ghostBtn} onPress={() => router.back()}>
            <Text style={styles.ghostBtnText}>Volver al setup</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
            <Text style={[styles.backBtn, { color: theme.primary }]}>← Setup</Text>
          </TouchableOpacity>
          <Text style={[styles.roundInfo, { color: theme.textSecondary }]}>
            Faltan {remaining.length}/{participants.length}
          </Text>
        </View>

        {/* Duo toggle (only when idle) */}
        {phase === 'idle' && (
          <View style={styles.duoRow}>
            <Text style={[styles.duoLabel, { color: theme.text }]}>Modo dúo</Text>
            <Switch
              value={isDuo}
              onValueChange={setIsDuo}
              trackColor={{ true: '#CC1A1A', false: '#D1D5DB' }}
              thumbColor="#fff"
            />
          </View>
        )}

        {/* Wheel */}
        <View style={styles.wheelWrap}>
          <Wheel
            segments={displaySegments.length > 0 ? displaySegments : remaining}
            spinToIndex={spinToIndex}
            onSpinEnd={handleSpinEnd}
            size={WHEEL_SIZE}
          />
        </View>

        {/* Result chips */}
        {phase === 'result' && (
          <View style={styles.resultArea}>
            {winner1 && (
              <View style={[styles.chip, styles.chip1]}>
                <Text style={styles.chipLabel}>{isDuo ? '1°' : '🎤'}</Text>
                <Text style={styles.chipName}>{winner1}</Text>
              </View>
            )}
            {winner2 && (
              <View style={[styles.chip, styles.chip2]}>
                <Text style={styles.chipLabel}>2°</Text>
                <Text style={styles.chipName}>{winner2}</Text>
              </View>
            )}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          {phase === 'idle' && (
            <TouchableOpacity style={styles.primaryBtn} onPress={handleSpin}>
              <Text style={styles.primaryBtnText}>¡Girar! 🎡</Text>
            </TouchableOpacity>
          )}

          {phase === 'spinning' && (
            <TouchableOpacity style={[styles.primaryBtn, styles.disabledBtn]} disabled>
              <Text style={styles.primaryBtnText}>Girando…</Text>
            </TouchableOpacity>
          )}

          {phase === 'result' && showDuoSpin2 && (
            <>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleSpinDuo2}>
                <Text style={styles.primaryBtnText}>Girar 2do dúo 🎡</Text>
              </TouchableOpacity>
            </>
          )}

          {phase === 'result' && (!isDuo || winner2 !== null) && (
            <>
              <TouchableOpacity style={styles.primaryBtn} onPress={handleConfirm}>
                <Text style={styles.primaryBtnText}>Ver canción 🎵</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ghostBtn}
                onPress={() => {
                  setPhase('idle');
                  setWinner1(null);
                  setWinner2(null);
                  setSpinToIndex(null);
                  setCurrentSegments(remaining);
                }}
              >
                <Text style={styles.ghostBtnText}>Volver a girar</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    marginBottom: 8,
  },
  backBtn: {
    fontSize: 15,
    color: '#7C3AED',
    fontWeight: '500',
  },
  roundInfo: {
    fontSize: 13,
    color: '#6B7280',
  },
  duoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    marginBottom: 8,
  },
  duoLabel: {
    fontSize: 14,
    color: '#4B5563',
    fontWeight: '500',
  },
  wheelWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultArea: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
  },
  chip1: {
    backgroundColor: '#CC1A1A',
  },
  chip2: {
    backgroundColor: '#F0AE00',
  },
  chipLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  chipName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  actions: {
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: '#CC1A1A',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#CC1A1A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledBtn: {
    opacity: 0.6,
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  ghostBtn: {
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ghostBtnText: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '500',
  },
  roundComplete: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  roundCompleteIcon: {
    fontSize: 64,
  },
  roundCompleteTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
  },
  roundCompleteSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
  },
});
