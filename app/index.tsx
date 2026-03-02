import { useProfileStore } from '@/src/stores/useProfileStore';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';

export default function Index() {
  const router = useRouter();
  const profile = useProfileStore((s) => s.profile);
  const isHydrated = useProfileStore((s) => s.isHydrated);

  useEffect(() => {
    if (!isHydrated) return;
    if (profile) {
      router.replace('/(tabs)/today');
    } else {
      router.replace('/onboarding');
    }
  }, [isHydrated, profile]);

  // Blank while redirecting
  return null;
}
