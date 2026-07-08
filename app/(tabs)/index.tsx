// Vente rapide — enregistrer une vente en quelques secondes
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { ThemeColors } from '@/constants/theme';
import { StockStatus, useThemeColors } from '@/constants/theme';
import { getAlertes } from '@/lib/alertes';
import { formatMontant } from '@/lib/currency';
import { useStore } from '@/store/useStore';

export default function VenteRapideScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { produits, enregistrerVente, currentBoutique, devise, employes } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [qte, setQte] = useState('1');
  const [credit, setCredit] = useState(false);
  const [vendeurNom, setVendeurNom] = useState<string | null>(null);
  const [recherche, setRecherche] = useState('');
  /** Pour mode "les_deux" : false = vendre en quantité (gros), true = vendre en unité (détail) */
  const [venteEnUniteChoice, setVenteEnUniteChoice] = useState(false);
  const router = useRouter();
  const alertes = getAlertes(produits);
  const produitsEnAlerte = new Set(alertes.filter((a) => a.type === 'stock_faible').map((a) => a.produit.id));

  const produitsFiltres = useMemo(() => {
    if (!recherche.trim()) return produits;
    const q = recherche.trim().toLowerCase();
    return produits.filter((p) => p.nom.toLowerCase().includes(q));
  }, [produits, recherche]);

  const displayName = currentBoutique?.nom ?? 'Ma boutique';
  const produit = selectedId ? produits.find((p) => p.id === selectedId) : null;

  const validerVente = () => {
    if (!selectedId || !produit) return;
    const n = parseInt(qte, 10);
    if (isNaN(n) || n < 1) {
      Alert.alert('', 'Quantité invalide');
      return;
    }
    if (produit.quantite < n) {
      Alert.alert('', 'Stock insuffisant');
      return;
    }
    const venteEnUnite = produit.modeVente === 'unite' || (produit.modeVente === 'les_deux' && venteEnUniteChoice);
    const ok = enregistrerVente(selectedId, n, credit, vendeurNom ?? undefined, venteEnUnite);
    if (ok) {
      setSelectedId(null);
      setQte('1');
      setCredit(false);
    }
  };

  const ajouterUn = (id: string) => {
    const p = produits.find((x) => x.id === id);
    if (!p || p.quantite < 1) return;
    const venteEnUnite = p.modeVente === 'unite';
    enregistrerVente(id, 1, false, vendeurNom ?? undefined, venteEnUnite);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={Platform.OS === 'android' ? 80 : 0}>
    <View style={styles.container}>
      <LinearGradient colors={[colors.background, colors.surface]} style={StyleSheet.absoluteFill} />
      <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
        <Text style={styles.welcome}>Bienvenue,</Text>
        <Text style={styles.userName}>{displayName}</Text>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Vente rapide</Text>
      </Animated.View>

      {produits.length > 0 && (
        <View style={styles.searchWrap}>
          <IconSymbol name="magnifyingglass" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un produit..."
            placeholderTextColor={colors.textMuted}
            value={recherche}
            onChangeText={setRecherche}
          />
        </View>
      )}

      {produits.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Aucun produit. Ajoutez-en dans Stock.</Text>
          <Pressable style={styles.btn} onPress={() => router.push('/(tabs)/stock')}>
            <IconSymbol name="shippingbox.fill" size={24} color={colors.primary} />
            <Text style={styles.btnText}>Aller au Stock</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={produitsFiltres}
            keyExtractor={(p) => p.id}
            numColumns={2}
            contentContainerStyle={[styles.grid, produitsFiltres.length === 0 && styles.gridEmpty]}
            ListEmptyComponent={
              produits.length > 0 ? (
                <View style={styles.emptySearch}>
                  <Text style={styles.emptySearchText}>Aucun produit ne correspond à la recherche.</Text>
                </View>
              ) : null
            }
            renderItem={({ item, index }) => (
              <Animated.View
                entering={FadeInUp.delay(100 + index * 40).duration(350)}
                style={styles.cardWrapper}>
                <Pressable
                  style={[
                    styles.card,
                    item.quantite <= item.seuilAlerte && styles.cardAlerte,
                    selectedId === item.id && styles.cardSelected,
                  ]}
                  onPress={() => { setSelectedId(item.id); setQte('1'); setVenteEnUniteChoice(false); }}
                  onLongPress={() => ajouterUn(item.id)}>
                  <Text style={styles.cardNom} numberOfLines={2}>{item.nom}</Text>
                  <Text style={styles.cardPrix}>{formatMontant(item.prixVente, devise)}</Text>
                  <Text style={styles.cardQte}>{item.quantite} {(item.unite && item.unite.trim()) ? item.unite.trim() : 'unités'} en stock</Text>
                  {produitsEnAlerte.has(item.id) && (
                    <View style={styles.badge}>
                      <IconSymbol name="warning" size={14} color={StockStatus.stockBas} />
                    </View>
                  )}
                </Pressable>
              </Animated.View>
            )}
          />

          {produit && (
            <View style={styles.panel}>
              <Text style={styles.panelNom}>{produit.nom}</Text>
              <View style={styles.prixRow}>
                <Text style={styles.label}>Prix de vente</Text>
                <Text style={styles.prixValue}>{formatMontant(produit.prixVente, devise)}</Text>
              </View>
              {employes.length > 0 && (
                <View style={styles.vendeurRow}>
                  <Text style={styles.label}>Vendu par</Text>
                  <View style={styles.vendeurChips}>
                    <Pressable
                      style={[styles.vendeurChip, vendeurNom === null && styles.vendeurChipActive]}
                      onPress={() => setVendeurNom(null)}>
                      <Text style={[styles.vendeurChipText, vendeurNom === null && styles.vendeurChipTextActive]}>Moi</Text>
                    </Pressable>
                    {employes.map((e) => (
                      <Pressable
                        key={e.id}
                        style={[styles.vendeurChip, vendeurNom === e.nom && styles.vendeurChipActive]}
                        onPress={() => setVendeurNom(e.nom)}>
                        <Text style={[styles.vendeurChipText, vendeurNom === e.nom && styles.vendeurChipTextActive]}>{e.nom}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}
              {produit.modeVente === 'les_deux' && (
                <View style={styles.radioRowWrap}>
                  <Text style={styles.label}>Vente</Text>
                  <View style={styles.radioInline}>
                    <Pressable
                      style={[styles.radioChip, !venteEnUniteChoice && styles.radioChipActive]}
                      onPress={() => setVenteEnUniteChoice(false)}>
                      <Text style={[styles.radioChipText, !venteEnUniteChoice && styles.radioChipTextActive]}>Quantité (gros)</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.radioChip, venteEnUniteChoice && styles.radioChipActive]}
                      onPress={() => setVenteEnUniteChoice(true)}>
                      <Text style={[styles.radioChipText, venteEnUniteChoice && styles.radioChipTextActive]}>Unité (détail)</Text>
                    </Pressable>
                  </View>
                </View>
              )}
              {((produit.modeVente === 'quantite') ||
                (produit.modeVente === 'unite') ||
                (produit.modeVente === 'les_deux')) && (
                <View style={styles.row}>
                  <Text style={styles.label}>
                    {produit.modeVente === 'quantite'
                      ? 'Quantité (paquet)'
                      : produit.modeVente === 'unite'
                        ? (produit.unite && produit.unite.trim() ? produit.unite.trim() : 'Unité')
                        : venteEnUniteChoice
                          ? (produit.unite && produit.unite.trim() ? produit.unite.trim() : 'Unité (détail)')
                          : 'Quantité (gros)'}
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={qte}
                    onChangeText={setQte}
                    keyboardType="number-pad"
                    selectTextOnFocus
                  />
                </View>
              )}
              <Pressable style={styles.checkRow} onPress={() => setCredit(!credit)}>
                <Text style={styles.label}>Vente à crédit</Text>
                <View style={[styles.checkbox, credit && styles.checkboxOn]}>
                  {credit && <Text style={styles.checkmark}>✓</Text>}
                </View>
              </Pressable>
              <View style={styles.actions}>
                <Pressable style={styles.btnCancel} onPress={() => setSelectedId(null)}>
                  <Text style={styles.btnCancelText}>Annuler</Text>
                </Pressable>
                <Pressable style={styles.btnOk} onPress={validerVente}>
                  <Text style={styles.btnOkText}>Valider</Text>
                </Pressable>
              </View>
            </View>
          )}
        </>
      )}
    </View>
    </KeyboardAvoidingView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 8 },
    welcome: { fontSize: 14, color: colors.textSecondary, marginBottom: 2 },
    userName: { fontSize: 26, fontWeight: '800', color: colors.darkBlue },
    sectionHeader: { paddingHorizontal: 24, paddingBottom: 16 },
    sectionTitle: { fontSize: 16, fontWeight: '600', color: colors.textSecondary },
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginHorizontal: 24,
      marginBottom: 16,
      backgroundColor: colors.surface,
      borderRadius: 14,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      color: colors.darkBlue,
      paddingVertical: 4,
    },
    empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 20 },
    emptyText: { fontSize: 16, color: colors.textSecondary },
    btn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.primary,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 14,
    },
    btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
    grid: { paddingHorizontal: 20, paddingBottom: 160 },
    gridEmpty: { flexGrow: 1 },
    emptySearch: { paddingVertical: 40, alignItems: 'center' },
    emptySearchText: { fontSize: 15, color: colors.textSecondary },
    cardWrapper: { flex: 1, margin: 6, maxWidth: '47%' },
    card: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      minHeight: 120,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 4,
    },
    cardAlerte: { borderWidth: 2, borderColor: StockStatus.stockBas },
    cardSelected: { borderWidth: 2, borderColor: colors.primary, shadowColor: colors.primary, shadowOpacity: 0.2 },
    cardNom: { fontSize: 15, fontWeight: '700', color: colors.darkBlue, marginBottom: 6 },
    cardPrix: { fontSize: 17, color: colors.primary, fontWeight: '800' },
    cardQte: { fontSize: 13, color: colors.textSecondary, marginTop: 6 },
    badge: { position: 'absolute', top: 10, right: 10 },
    panel: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 24,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -6 },
      shadowOpacity: 0.12,
      shadowRadius: 20,
      elevation: 12,
    },
    panelNom: { fontSize: 20, fontWeight: '800', marginBottom: 8, color: colors.darkBlue },
    prixRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
    prixValue: { fontSize: 18, fontWeight: '800', color: colors.primary },
    vendeurRow: { marginBottom: 14 },
    vendeurChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
    vendeurChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: colors.whiteLilac,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    vendeurChipActive: { borderColor: colors.primary, backgroundColor: colors.surface },
    vendeurChipText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
    vendeurChipTextActive: { color: colors.primary, fontWeight: '700' },
    radioRowWrap: { marginBottom: 12 },
    radioInline: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
    radioChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: colors.whiteLilac,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    radioChipActive: { borderColor: colors.primary, backgroundColor: colors.surface },
    radioChipText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
    radioChipTextActive: { color: colors.primary, fontWeight: '700' },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    label: { fontSize: 15, color: colors.textSecondary, fontWeight: '600' },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 10,
      minWidth: 80,
      fontSize: 18,
      textAlign: 'center',
      color: colors.darkBlue,
    },
    checkRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
    checkbox: {
      width: 26,
      height: 26,
      borderRadius: 8,
      borderWidth: 2,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxOn: { backgroundColor: colors.primary },
    checkmark: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
    actions: { flexDirection: 'row', gap: 14 },
    btnCancel: {
      flex: 1,
      paddingVertical: 16,
      alignItems: 'center',
      borderRadius: 14,
      backgroundColor: colors.whiteLilac,
    },
    btnCancelText: { fontSize: 16, fontWeight: '600', color: colors.textSecondary },
    btnOk: {
      flex: 1,
      paddingVertical: 16,
      alignItems: 'center',
      borderRadius: 14,
      backgroundColor: colors.primary,
    },
    btnOkText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  });
}
