// Point d'entrée — sur le web : landing puis auth / app. Sur mobile : auth ou (tabs)
import { Platform } from 'react-native';
import { Redirect } from 'expo-router';
import { useStore } from '@/store/useStore';

export default function IndexScreen() {
  const { boutiques, currentBoutique, isReady } = useStore();

  if (!isReady) return null;

  // Sur le web, afficher d'abord la landing page (explications, démo)
  if (Platform.OS === 'web') {
    if (boutiques.length === 0 || !currentBoutique) {
      return <Redirect href="/landing" />;
    }
    return <Redirect href="/(tabs)" />;
  }

  if (boutiques.length === 0) {
    return <Redirect href="/auth" />;
  }

  if (!currentBoutique && boutiques.length > 0) {
    return <Redirect href="/auth" />;
  }

  return <Redirect href="/(tabs)" />;
}
