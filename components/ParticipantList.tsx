import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Platform,
} from 'react-native';
import { useGameStore } from '../store/useGameStore';
import { Brand } from '../constants/colors';

export default function ParticipantList() {
  const [input, setInput] = useState('');
  const { participants, addParticipant, removeParticipant } = useGameStore();

  const handleAdd = () => {
    const name = input.trim();
    if (!name || participants.includes(name)) return;
    addParticipant(name);
    setInput('');
  };

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Participantes</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Nombre del participante..."
          placeholderTextColor="#9CA3AF"
          onSubmitEditing={handleAdd}
          returnKeyType="done"
          autoCapitalize="words"
        />
        <TouchableOpacity
          style={[styles.addBtn, !input.trim() && styles.addBtnDisabled]}
          onPress={handleAdd}
          disabled={!input.trim()}
        >
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {participants.length === 0 ? (
        <Text style={styles.emptyHint}>Agregá al menos 2 participantes para jugar.</Text>
      ) : (
        <View style={styles.listContainer}>
          <FlatList
            data={participants}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <View style={styles.chip}>
                <Text style={styles.chipText} numberOfLines={1}>
                  {item}
                </Text>
                <TouchableOpacity onPress={() => removeParticipant(item)} hitSlop={8}>
                  <Text style={styles.chipRemove}>×</Text>
                </TouchableOpacity>
              </View>
            )}
            numColumns={2}
            scrollEnabled={true}
            nestedScrollEnabled={true}
            columnWrapperStyle={styles.chipRow}
            contentContainerStyle={styles.chipList}
          />
        </View>
      )}

      {participants.length === 1 && (
        <Text style={styles.warnHint}>Falta 1 participante más para poder jugar.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#E5C0C0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    fontSize: 15,
    color: '#1F2937',
    backgroundColor: '#FFF8F8',
  },
  addBtn: {
    backgroundColor: Brand.red,
    borderRadius: 10,
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: {
    backgroundColor: Brand.redMuted,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '400',
  },
  listContainer: {
    maxHeight: 180,
    borderWidth: 1,
    borderColor: '#F3E8E8',
    borderRadius: 10,
    backgroundColor: '#FAFAFA',
  },
  chipList: {
    gap: 8,
    padding: 8,
  },
  chipRow: {
    gap: 8,
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Brand.redLight,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  chipText: {
    flex: 1,
    fontSize: 14,
    color: Brand.redDeep,
    fontWeight: '500',
  },
  chipRemove: {
    fontSize: 18,
    color: Brand.red,
    lineHeight: 20,
  },
  emptyHint: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  warnHint: {
    fontSize: 13,
    color: '#D97706',
    marginTop: 4,
  },
});
