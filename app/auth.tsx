// Authentification — Créer / Connexion boutique
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { c } from '@/constants/theme';
import { hashPassword, isValidPassword, sanitizeString, verifyPassword } from '@/lib/auth';
import { isCloudEnabled } from '@/lib/supabase';
import { useStore } from '@/store/useStore';
import type { Boutique } from '@/types';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

type Mode = 'creer' | 'connexion';

export default function AuthScreen() {
  const { boutiques, addBoutique, clearCurrentBoutique, switchBoutique, findBoutiqueByName, loadFromStorage } = useStore();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('connexion');

  const [nomBoutique, setNomBoutique] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmerMotDePasse, setConfirmerMotDePasse] = useState('');
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasseConnexion, setMotDePasseConnexion] = useState('');
  const [messageCreation, setMessageCreation] = useState('');

  const creerBoutique = async () => {
    const nom = sanitizeString(nomBoutique);
    if (!nom) {
      Alert.alert('Champ requis', 'Entrez le nom de votre boutique.');
      return;
    }
    if (!isValidPassword(motDePasse)) {
      Alert.alert('Mot de passe', 'Le mot de passe doit contenir entre 4 et 128 caractères.');
      return;
    }
    if (motDePasse !== confirmerMotDePasse) {
      Alert.alert('Mot de passe', 'Les deux mots de passe ne correspondent pas.');
      return;
    }
    const hash = await hashPassword(motDePasse);
    const b: Boutique = {
      id: generateId(),
      nom,
      motDePasseHash: hash,
      createdAt: new Date().toISOString(),
    };
    try {
      await addBoutique(b, false);
      await clearCurrentBoutique();
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de créer la boutique. Réessayez.');
      return;
    }
    setNomBoutique('');
    setMotDePasse('');
    setConfirmerMotDePasse('');
    setIdentifiant(nom);
    setMotDePasseConnexion('');
    setMessageCreation('Compte créé. Connectez-vous avec le nom et le mot de passe ci-dessous.');
    setMode('connexion');
  };

  const seConnecter = async () => {
    const nom = sanitizeString(identifiant);
    if (!nom) {
      Alert.alert('Champ requis', 'Entrez le nom de la boutique.');
      return;
    }
    if (!motDePasseConnexion) {
      Alert.alert('Champ requis', 'Entrez le mot de passe.');
      return;
    }
    await loadFromStorage();
    const boutique = await findBoutiqueByName(nom);
    if (!boutique) {
      Alert.alert('Boutique inconnue', 'Aucune boutique avec ce nom.');
      return;
    }
    const ok = await verifyPassword(motDePasseConnexion, boutique.motDePasseHash ?? '');
    if (!ok) {
      Alert.alert('Identifiants incorrects', 'Nom ou mot de passe incorrect.');
      return;
    }
    await switchBoutique(boutique.id);
    setMessageCreation('');
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[c.gradientStart, c.gradientEnd]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <KeyboardAvoidingView
          style={styles.keyboard}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
          <View style={styles.topBar}>
            <Animated.View entering={FadeIn.duration(400)} style={styles.logo}>
              <Text style={styles.logoText}>K</Text>
            </Animated.View>
            <Text style={styles.appTitle}>Kolisa Commerce</Text>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            automaticallyAdjustKeyboardInsets
          >
            <Animated.Text entering={FadeInDown.delay(100).duration(400)} style={styles.welcome}>
              Bienvenue
            </Animated.Text>
            <Animated.Text entering={FadeInDown.delay(150).duration(400)} style={styles.heading}>
              {mode === 'creer' ? 'Créer un compte' : 'Se connecter'}
            </Animated.Text>

            {messageCreation ? (
              <Animated.View entering={FadeIn.duration(300)} style={styles.messageBanner}>
                <Text style={styles.messageBannerText}>{messageCreation}</Text>
              </Animated.View>
            ) : null}

            <Animated.View entering={FadeIn.delay(200).duration(400)} style={styles.card}>
              {mode === 'creer' ? (
                <>
                  <Text style={styles.label}>Nom de la boutique</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Nom de la boutique"
                    placeholderTextColor={c.textMuted}
                    value={nomBoutique}
                    onChangeText={setNomBoutique}
                  />
                  <Text style={styles.label}>Mot de passe</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor={c.textMuted}
                    value={motDePasse}
                    onChangeText={setMotDePasse}
                    secureTextEntry
                  />
                  <Text style={styles.label}>Confirmer le mot de passe</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor={c.textMuted}
                    value={confirmerMotDePasse}
                    onChangeText={setConfirmerMotDePasse}
                    secureTextEntry
                  />
                  <Pressable style={styles.btn} onPress={creerBoutique}>
                    <Text style={styles.btnText}>Créer ma boutique</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  <Text style={styles.label}>Nom de la boutique</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Nom de la boutique"
                    placeholderTextColor={c.textMuted}
                    value={identifiant}
                    onChangeText={setIdentifiant}
                  />
                  <Text style={styles.label}>Mot de passe</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor={c.textMuted}
                    value={motDePasseConnexion}
                    onChangeText={setMotDePasseConnexion}
                    secureTextEntry
                  />
                  <Pressable style={styles.btn} onPress={seConnecter}>
                    <Text style={styles.btnText}>Se connecter</Text>
                  </Pressable>
                </>
              )}
            </Animated.View>

            <Animated.View entering={FadeIn.delay(350)} style={styles.footerAuth}>
              {mode === 'connexion' ? (
                <View style={styles.footerAuthRow}>
                  <Text style={styles.footerAuthText}>Vous n'avez pas de compte ? </Text>
                  <Pressable onPress={() => { setMode('creer'); setMessageCreation(''); }} hitSlop={8}>
                    <Text style={styles.footerAuthLink}>Créer un compte</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.footerAuthRow}>
                  <Text style={styles.footerAuthText}>Vous avez déjà un compte ? </Text>
                  <Pressable onPress={() => { setMode('connexion'); setMessageCreation(''); }} hitSlop={8}>
                    <Text style={styles.footerAuthLink}>Se connecter</Text>
                  </Pressable>
                </View>
              )}
            </Animated.View>

            {isCloudEnabled && (
              <Animated.View entering={FadeIn.delay(380)} style={styles.cloudCard}>
                <Text style={styles.cloudCardTitle}>Connexion en ligne</Text>
                <Text style={styles.cloudCardHint}>Employés sur leur portable : connectez-vous ou rejoignez une boutique.</Text>
                <Pressable onPress={() => router.push('/auth-cloud')} style={styles.cloudCardBtn}>
                  <Text style={styles.cloudCardBtnText}>Ouvrir</Text>
                </Pressable>
              </Animated.View>
            )}

            <Animated.Text entering={FadeIn.delay(400)} style={styles.credit}>
              Application créée par Ruth Pumu
            </Animated.Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  keyboard: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 20, gap: 12 },
  logo: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  appTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 520 },
  welcome: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  heading: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', marginBottom: 20 },
  card: {
    backgroundColor: c.surface,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#111439',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  label: { fontSize: 14, fontWeight: '600', color: c.darkBlue, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    fontSize: 16,
    color: c.darkBlue,
  },
  btn: {
    backgroundColor: c.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  footerAuth: { marginTop: 24, marginBottom: 16, alignItems: 'center' },
  footerAuthRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
  footerAuthText: { fontSize: 15, color: 'rgba(255,255,255,0.9)' },
  footerAuthLink: { fontSize: 15, fontWeight: '700', color: '#34D399' },
  credit: { fontSize: 13, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  messageBanner: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  messageBannerText: { fontSize: 14, color: '#FFFFFF', textAlign: 'center' },
  cloudCard: {
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  cloudCardTitle: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginBottom: 8 },
  cloudCardHint: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginBottom: 16 },
  cloudCardBtn: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cloudCardBtnText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
