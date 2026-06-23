import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Song, DEFAULT_SONGS } from '../constants/defaultSongs';

type GameStore = {
  participants: string[];
  songs: Song[];
  remaining: string[];
  addParticipant: (name: string) => void;
  removeParticipant: (name: string) => void;
  addSong: (song: Song) => void;
  removeSong: (index: number) => void;
  removeFromRemaining: (name: string) => void;
  resetRemaining: () => void;
};

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      participants: [],
      songs: DEFAULT_SONGS,
      remaining: [],

      addParticipant: (name) =>
        set((s) => ({
          participants: [...s.participants, name],
          remaining: [...s.remaining, name],
        })),

      removeParticipant: (name) =>
        set((s) => ({
          participants: s.participants.filter((p) => p !== name),
          remaining: s.remaining.filter((p) => p !== name),
        })),

      addSong: (song) => set((s) => ({ songs: [...s.songs, song] })),

      removeSong: (index) =>
        set((s) => ({ songs: s.songs.filter((_, i) => i !== index) })),

      removeFromRemaining: (name) =>
        set((s) => ({ remaining: s.remaining.filter((p) => p !== name) })),

      resetRemaining: () => set((s) => ({ remaining: [...s.participants] })),
    }),
    {
      name: 'cantoto-game',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist participants; songs use defaults, remaining resets each session
      partialize: (state) => ({ participants: state.participants }),
      onRehydrateStorage: () => (state) => {
        // Sync remaining with persisted participants on app start
        if (state) state.remaining = [...state.participants];
      },
    }
  )
);
