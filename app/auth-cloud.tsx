// Connexion en ligne — propriétaire ou employé (chaque employé a son portable)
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
import { isCloudEnabled, supabase } from '@/lib/supabase';
import { getInviteByCode } from '@/lib/supabaseSync';
import { useStore } from '@/store/useStore';

type CloudMode = 'connexion' | 'creer_proprio' | 'rejoindre';

export default function AuthCloudScreen() {
  const { loadFromCloud } = useStore();
  const router = useRouter();
  const [cloudMode, setCloudMode] = useState<CloudMode>('connexion');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nomBoutique, setNomBoutique] = useState('');
  const [codeInvite, setCodeInvite] = useState('');
  const [loading, setLoading] = useState(false);

  const seConnecterEnLigne = async () => {
    if (!supabase) return;
    const e = email.trim();
    const p = password.trim();
    if (!e || !p) {
      Alert.alert('Champ requis', 'Email et mot de passe requis.');
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: e, password: p });
      if (error) throw error;
      const { data: profile } = await supabase.from('profiles').select('boutique_id').eq('id', data.user.id).single();
      if (!profile?.boutique_id) throw new Error('Profil introuvable');
      await loadFromCloud(profile.boutique_id);
      router.replace('/(tabs)');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? 'Connexion impossible.';
      const hint = msg.includes('confirm') || msg.includes('Confirm')
        ? '\n\nVérifiez vos emails pour confirmer le compte, puis réessayez « Se connecter ».'
        : '';
      Alert.alert('Erreur de connexion', msg + hint);
    } finally {
      setLoading(false);
    }
  };

  const creerCompteProprio = async () => {
    if (!supabase) return;
    const e = email.trim();
    const p = password.trim();
    const nom = nomBoutique.trim();
    if (!e || !p) {
      Alert.alert('Champ requis', 'Email et mot de passe requis.');
      return;
    }
    if (!nom) {
      Alert.alert('Champ requis', 'Nom de la boutique requis.');
      return;
    }
    if (p.length < 6) {
      Alert.alert('Mot de passe', 'Au moins 6 caractères.');
      return;
    }
    setLoading(true);
    try {
      const { data: userData, error: authError } = await supabase.auth.signUp({ email: e, password: p });
      if (authError) throw authError;
      if (!userData.user) throw new Error('Compte non créé');
      const { data: newBoutique, error: boutError } = await supabase
        .from('boutiques')
        .insert({ nom, created_at: new Date().toISOString() })
        .select('id')
        .single();
      if (boutError || !newBoutique) throw boutError ?? new Error('Boutique non créée');
      const boutiqueId = newBoutique.id as string;
      const { error: profError } = await supabase.from('profiles').insert({
        id: userData.user.id,
        boutique_id: boutiqueId,
        role: 'owner',
        created_at: new Date().toISOString(),
      });
      if (profError) throw profError;
      await loadFromCloud(boutiqueId);
      router.replace('/(tabs)');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? 'Création impossible.';
      Alert.alert('Erreur de création', msg);
    } finally {
      setLoading(false);
    }
  };

  const rejoindreBoutique = async () => {
    if (!supabase) return;
    const code = codeInvite.trim();
    const e = email.trim();
    const p = password.trim();
    if (!code || !e || !p) {
      Alert.alert('Champ requis', 'Code, email et mot de passe (donné par le patron) requis.');
      return;
    }
    if (p.length < 6) {
      Alert.alert('Mot de passe', 'Le mot de passe fourni par le patron doit faire au moins 6 caractères.');
      return;
    }
    setLoading(true);
    try {
      const invite = await getInviteByCode(code);
      if (!invite) {
        Alert.alert('Code invalide', 'Code expiré ou incorrect.');
        setLoading(false);
        return;
      }
      if (invite.invitePassword != null && invite.invitePassword !== p) {
        Alert.alert('Mot de passe incorrect', 'Utilisez le mot de passe généré par votre patron.');
        setLoading(false);
        return;
      }
      const { data: userData, error: authError } = await supabase.auth.signUp({ email: e, password: p });
      if (authError) throw authError;
      if (!userData.user) throw new Error('Compte non créé');
      const { error: profError } = await supabase.from('profiles').insert({
        id: userData.user.id,
        boutique_id: invite.boutiqueId,
        role: 'employee',
        created_at: new Date().toISOString(),
      });
      if (profError) throw profError;
      await loadFromCloud(invite.boutiqueId);
      router.replace('/(tabs)');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? 'Inscription impossible.';
      Alert.alert('Erreur', msg);
    } finally {
      setLoading(false);
    }
  };

  if (!isCloudEnabled) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={[c.gradientStart, c.gradientEnd]} style={StyleSheet.absoluteFill} />
        <SafeAreaView style={styles.safe}>
          <Pressable onPress={() => router.back()} style={styles.backRow}>
            <Text style={styles.backText}>← Retour</Text>
          </Pressable>
          <Text style={styles.credit}>Backend non configuré. Ajoutez EXPO_PUBLIC_SUPABASE_URL et EXPO_PUBLIC_SUPABASE_ANON_KEY.</Text>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={[c.gradientStart, c.gradientEnd]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <Pressable onPress={() => router.back()} style={styles.backRow}>
          <Text style={styles.backText}>← Retour</Text>
        </Pressable>
        <KeyboardAvoidingView
          style={styles.keyboard}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            automaticallyAdjustKeyboardInsets>
            <Animated.Text entering={FadeInDown.duration(400)} style={styles.heading}>
              Connexion en ligne
            </Animated.Text>
            <Animated.Text entering={FadeInDown.delay(50).duration(400)} style={styles.subheading}>
              Chaque employé se connecte depuis son portable avec le même compte boutique.
            </Animated.Text>

            <View style={styles.tabs}>
            {(['connexion', 'creer_proprio', 'rejoindre'] as const).map((m) => (
              <Pressable key={m} style={[styles.tab, cloudMode === m && styles.tabActive]} onPress={() => setCloudMode(m)}>
                <Text style={[styles.tabText, cloudMode === m && styles.tabTextActive]}>
                  {m === 'connexion' ? 'Se connecter' : m === 'creer_proprio' ? 'Créer (propriétaire)' : 'Rejoindre (employé)'}
                </Text>
              </Pressable>
            ))}
          </View>

          <Animated.View entering={FadeIn.duration(300)} style={styles.card}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="votre@email.com"
              placeholderTextColor={c.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Text style={styles.label}>Mot de passe</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={c.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            {cloudMode === 'creer_proprio' && (
              <>
                <Text style={styles.label}>Nom de la boutique</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ma boutique"
                  placeholderTextColor={c.textMuted}
                  value={nomBoutique}
                  onChangeText={setNomBoutique}
                />
              </>
            )}
            {cloudMode === 'rejoindre' && (
              <>
                <Text style={styles.rejoindreHint}>Demandez à votre patron le code et le mot de passe d'invitation. Entrez ici le code, votre email et ce mot de passe.</Text>
                <Text style={styles.label}>Code d'invitation (donné par le propriétaire)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: ABC12XYZ"
                  placeholderTextColor={c.textMuted}
                  value={codeInvite}
                  onChangeText={(t) => setCodeInvite(t.toUpperCase())}
                  autoCapitalize="characters"
                />
              </>
            )}
            <Pressable
              style={[styles.btn, loading && styles.btnDisabled]}
              onPress={cloudMode === 'connexion' ? seConnecterEnLigne : cloudMode === 'creer_proprio' ? creerCompteProprio : rejoindreBoutique}
              disabled={loading}>
              <Text style={styles.btnText}>{loading ? 'Chargement...' : cloudMode === 'connexion' ? 'Se connecter' : 'Valider'}</Text>
            </Pressable>
          </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  backRow: { paddingHorizontal: 24, paddingVertical: 12 },
  backText: { fontSize: 16, color: '#FFFFFF', fontWeight: '600' },
  keyboard: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 320 },
  heading: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', marginBottom: 8 },
  subheading: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginBottom: 24 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center' },
  tabActive: { backgroundColor: 'rgba(255,255,255,0.4)' },
  tabText: { fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
  tabTextActive: { fontWeight: '800' },
  card: { backgroundColor: c.surface, borderRadius: 20, padding: 24, marginBottom: 24 },
  rejoindreHint: { fontSize: 13, color: c.textMuted, marginBottom: 16, lineHeight: 20 },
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
  btn: { backgroundColor: c.primary, paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 8 },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  credit: { fontSize: 13, color: 'rgba(255,255,255,0.7)', textAlign: 'center', padding: 24 },
});
