import { initDb } from '@/src/db';
import { useProfileStore } from '@/src/stores/useProfileStore';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';

// Keep splash visible while we init
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false);
  const loadProfile = useProfileStore((s) => s.loadProfile);

  useEffect(() => {
    (async () => {
      try {
        await initDb();
        await loadProfile();
      } catch (e) {
        console.error('[app] init failed', e);
      } finally {
        setDbReady(true);
        SplashScreen.hideAsync();
      }
    })();
  }, []);

  if (!dbReady) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="workout/[sessionId]" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
