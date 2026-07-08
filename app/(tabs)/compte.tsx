// Compte — thème, devise, équipe, déconnexion
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { StockStatus, useThemeColors } from '@/constants/theme';
import { useStore } from '@/store/useStore';

export default function CompteScreen() {
  const colors = useThemeColors();
  const { currentBoutique, setCurrentBoutique, theme, setTheme, employes, addEmploye, deleteEmploye, isCloudSession, clearCloudSession } = useStore();
  const router = useRouter();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [nouveauNom, setNouveauNom] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);

  const ajouterEmploye = () => {
    const n = nouveauNom.trim();
    if (!n) return;
    addEmploye(n);
    setNouveauNom('');
  };

  const supprimerEmploye = (id: string, nom: string) => {
    Alert.alert('Supprimer', `Retirer "${nom}" de l'équipe ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => deleteEmploye(id) },
    ]);
  };

  const inviterEmployeEnLigne = async () => {
    if (!currentBoutique?.id) return;
    setInviteLoading(true);
    try {
      const { createInviteCode } = await import('@/lib/supabaseSync');
      const { code, password } = await createInviteCode(currentBoutique.id);
      Alert.alert(
        'Invitation employé',
        `Donnez à l'employé :\n\nCode : ${code}\nMot de passe : ${password}\n\nL'employé ouvre l'app → Connexion en ligne → Rejoindre (employé) → entre le code, son email et ce mot de passe. (Expire dans 7 jours.)`
      );
    } catch (e) {
      Alert.alert('Erreur', (e as Error)?.message ?? 'Impossible de créer l\'invitation.');
    } finally {
      setInviteLoading(false);
    }
  };

  const deconnexion = () => {
    Alert.alert('Déconnexion', 'Revenir à l\'écran de connexion ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Déconnexion',
        onPress: async () => {
          if (isCloudSession) await clearCloudSession();
          else setCurrentBoutique(null);
          router.replace('/auth');
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.background, colors.surface]} style={StyleSheet.absoluteFill} />
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets>
        <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
          <Text style={styles.title}>Compte</Text>
          <Text style={styles.subtitle}>{currentBoutique?.nom ?? 'Ma boutique'}</Text>
        </Animated.View>

        {/* Thème */}
        <Animated.View entering={FadeInUp.delay(80).duration(350)} style={styles.card}>
          <Text style={styles.cardTitle}>Thème de l'application</Text>
          <View style={styles.radioRow}>
            <Pressable
              style={[styles.radioBtn, theme === 'light' && styles.radioBtnActive]}
              onPress={() => setTheme('light')}>
              <View style={[styles.radioDot, theme === 'light' && styles.radioDotActive]} />
              <Text style={[styles.radioLabel, theme === 'light' && styles.radioLabelActive]}>Clair</Text>
            </Pressable>
            <Pressable
              style={[styles.radioBtn, theme === 'dark' && styles.radioBtnActive]}
              onPress={() => setTheme('dark')}>
              <View style={[styles.radioDot, theme === 'dark' && styles.radioDotActive]} />
              <Text style={[styles.radioLabel, theme === 'dark' && styles.radioLabelActive]}>Sombre</Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* Devise */}
        <Animated.View entering={FadeInUp.delay(120).duration(350)} style={styles.card}>
          <Text style={styles.cardTitle}>Devise</Text>
          <Text style={styles.hint}>Devise : CDF</Text>
        </Animated.View>

        {/* Inviter employé (en ligne) */}
        {isCloudSession && (
          <Animated.View entering={FadeInUp.delay(130).duration(350)} style={styles.card}>
            <Text style={styles.cardTitle}>Employés sur leur portable</Text>
            <Text style={styles.hint}>Code + mot de passe à donner à l'employé.</Text>
            <Pressable style={styles.inviteBtn} onPress={inviterEmployeEnLigne} disabled={inviteLoading}>
              <Text style={styles.inviteBtnText}>{inviteLoading ? 'Génération...' : 'Générer une invitation'}</Text>
            </Pressable>
          </Animated.View>
        )}

        {/* Équipe / Employés */}
        <Animated.View entering={FadeInUp.delay(140).duration(350)} style={styles.card}>
          <Text style={styles.cardTitle}>Équipe</Text>
          <Text style={styles.hint}>Qui enregistre les ventes.</Text>
          <View style={styles.equipeRow}>
            <TextInput
              style={styles.equipeInput}
              placeholder="Nom de l'employé"
              placeholderTextColor={colors.textMuted}
              value={nouveauNom}
              onChangeText={setNouveauNom}
              onSubmitEditing={ajouterEmploye}
              returnKeyType="done"
            />
            <Pressable style={styles.equipeAddBtn} onPress={ajouterEmploye}>
              <IconSymbol name="add" size={20} color="#FFFFFF" />
              <Text style={styles.equipeAddText}>Ajouter</Text>
            </Pressable>
          </View>
          {employes.length > 0 && (
            <View style={styles.employesList}>
              {employes.map((e) => (
                <View key={e.id} style={styles.employeRow}>
                  <Text style={styles.employeNom}>{e.nom}</Text>
                  <Pressable
                    style={styles.employeDelete}
                    onPress={() => supprimerEmploye(e.id, e.nom)}
                    hitSlop={8}>
                    <IconSymbol name="trash" size={18} color={StockStatus.epuise} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(160)} style={styles.footer}>
          <Text style={styles.footerText}>Application créée par Ruth Pumu</Text>
          <Text style={styles.footerText}>100% hors ligne · Données sur votre appareil</Text>
          <Pressable style={styles.btnOut} onPress={deconnexion}>
            <Text style={styles.btnOutText}>Déconnexion</Text>
          </Pressable>
        </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function createStyles(colors: import('@/constants/theme').ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1 },
    scroll: { flex: 1 },
    keyboard: { flex: 1 },
    content: { paddingBottom: 420 },
    header: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 20 },
    title: { fontSize: 28, fontWeight: '800', color: colors.darkBlue },
    subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 4 },
    card: {
      backgroundColor: colors.surface,
      marginHorizontal: 24,
      marginBottom: 16,
      borderRadius: 20,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 4,
    },
    cardTitle: { fontSize: 17, fontWeight: '700', color: colors.darkBlue, marginBottom: 16 },
    radioRow: { flexDirection: 'row', gap: 16 },
    radioBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: colors.background,
      borderWidth: 2,
      borderColor: colors.border,
    },
    radioBtnActive: { borderColor: colors.primary, backgroundColor: colors.surface },
    radioDot: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: colors.border,
    },
    radioDotActive: { borderColor: colors.primary, backgroundColor: colors.primary },
    radioLabel: { fontSize: 15, fontWeight: '600', color: colors.textSecondary },
    radioLabelActive: { color: colors.primary, fontWeight: '700' },
    hint: { fontSize: 13, color: colors.textMuted, marginTop: 12 },
    equipeRow: { flexDirection: 'row', gap: 10, marginTop: 14, alignItems: 'center' },
    equipeInput: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      fontSize: 15,
      color: colors.darkBlue,
    },
    equipeAddBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.primary,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
    },
    equipeAddText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
    employesList: { marginTop: 16, gap: 8 },
    employeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.background,
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 12,
    },
    employeNom: { fontSize: 15, fontWeight: '600', color: colors.darkBlue },
    employeDelete: { padding: 4 },
    inviteBtn: { marginTop: 14, backgroundColor: colors.primary, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
    inviteBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
    footer: { marginTop: 24, paddingHorizontal: 24, alignItems: 'center' },
    footerText: { fontSize: 13, color: colors.textMuted, marginBottom: 4 },
    btnOut: {
      marginTop: 20,
      paddingVertical: 14,
      paddingHorizontal: 32,
      borderRadius: 12,
      backgroundColor: colors.whiteLilac,
    },
    btnOutText: { color: StockStatus.epuise, fontWeight: '700' },
  });
}
