import { useEffect } from 'react';
import { Platform } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as WebBrowser from 'expo-web-browser';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { loadSounds } from '../services/sound';

WebBrowser.maybeCompleteAuthSession();

// Splash screen solo aplica en nativo
if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync();
}

export default function RootLayout() {
  const scheme = useColorScheme();

  useEffect(() => {
    loadSounds().finally(() => {
      if (Platform.OS !== 'web') {
        SplashScreen.hideAsync();
      }
    });
  }, []);

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="wheel" />
        <Stack.Screen name="song" />
      </Stack>
    </>
  );
}
