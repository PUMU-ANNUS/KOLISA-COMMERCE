// Stock — produits, prix, alertes, péremption
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import {
    Alert,
    FlatList,
    Keyboard,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TextInputProps,
    View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { ThemeColors } from '@/constants/theme';
import { StockStatus, useThemeColors } from '@/constants/theme';
import { getAlertes } from '@/lib/alertes';
import { formatMontant } from '@/lib/currency';
import { useStore } from '@/store/useStore';
import type { Produit } from '@/types';

const INPUT_BORDER = '#8d8d8d';
const INPUT_FOCUS = '#0034de';

function FloatingLabelInput({
  label,
  value,
  onFocus,
  onBlur,
  style,
  ...rest
}: TextInputProps & { label: string }) {
  const [focused, setFocused] = useState(false);
  const active = focused || (value !== undefined && value !== '');
  return (
    <View style={floatingStyles.inputField}>
      <TextInput
        {...rest}
        value={value}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={[
          floatingStyles.input,
          active && floatingStyles.inputFocused,
          style,
        ]}
        placeholder=""
      />
      <Text
        style={[
          floatingStyles.label,
          active && floatingStyles.labelFloating,
        ]}
        pointerEvents="none">
        {label}
      </Text>
    </View>
  );
}

const floatingStyles = StyleSheet.create({
  inputField: { position: 'relative', marginBottom: 20 },
  input: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    paddingTop: 18,
    fontSize: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    color: '#111439',
  },
  inputFocused: { borderColor: INPUT_FOCUS },
  label: {
    position: 'absolute',
    left: 15,
    top: 16,
    fontSize: 16,
    color: INPUT_BORDER,
  },
  labelFloating: {
    top: -8,
    left: 10,
    fontSize: 12,
    color: INPUT_FOCUS,
    fontWeight: '600',
  },
});

function formatDate(s?: string) {
  if (!s) return '—';
  const d = new Date(s);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function StockScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { produits, addProduit, updateProduit, deleteProduit, devise } = useStore();
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [editing, setEditing] = useState<Produit | null>(null);
  const [nom, setNom] = useState('');
  const [prixAchat, setPrixAchat] = useState('');
  const [prixVente, setPrixVente] = useState('');
  const [quantite, setQuantite] = useState('');
  const [seuilAlerte, setSeuilAlerte] = useState('5');
  const [datePeremption, setDatePeremption] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerValue, setDatePickerValue] = useState(new Date());
  const [unite, setUnite] = useState('');
  const [produitExpirable, setProduitExpirable] = useState(false);
  const [modeVente, setModeVente] = useState<Produit['modeVente']>('quantite');

  const alertes = getAlertes(produits);

  function getUnite(p: Produit): string {
    return (p.unite && p.unite.trim()) ? p.unite.trim() : 'unités';
  }

  const MODES: { value: Produit['modeVente']; label: string }[] = [
    { value: 'quantite', label: 'Quantité (gros / paquet)' },
    { value: 'unite', label: 'Unité (détail / bouteille)' },
    { value: 'les_deux', label: 'Les deux' },
  ];

  const onDateChange = (_: unknown, date?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (date) {
      setDatePickerValue(date);
      setDatePeremption(date.toISOString().slice(0, 10));
    }
  };

  const openAdd = () => {
    setEditing(null);
    setNom('');
    setPrixAchat('');
    setPrixVente('');
    setQuantite('');
    setSeuilAlerte('5');
    setDatePeremption('');
    setUnite('');
    setProduitExpirable(false);
    setModeVente('quantite');
    setModal('add');
  };

  const openEdit = (p: Produit) => {
    setEditing(p);
    setNom(p.nom);
    setPrixAchat(String(p.prixAchat));
    setPrixVente(String(p.prixVente));
    setQuantite(String(p.quantite));
    setSeuilAlerte(String(p.seuilAlerte));
    setUnite(p.unite ?? '');
    setProduitExpirable(!!(p.datePeremption && p.datePeremption.trim()));
    setModeVente(p.modeVente ?? (p.unite && p.unite.trim() ? 'unite' : 'quantite'));
    const dp = p.datePeremption ? new Date(p.datePeremption) : new Date();
    setDatePeremption(p.datePeremption || '');
    setDatePickerValue(dp);
    setModal('edit');
  };

  const save = () => {
    const pa = parseFloat(prixAchat.replace(',', '.'));
    const pv = parseFloat(prixVente.replace(',', '.'));
    const q = parseInt(quantite, 10);
    const s = parseInt(seuilAlerte, 10);
    if (!nom.trim()) {
      Alert.alert('', 'Nom requis');
      return;
    }
    if (editing) {
      updateProduit(editing.id, {
        nom: nom.trim(),
        prixAchat: isNaN(pa) ? editing.prixAchat : pa,
        prixVente: isNaN(pv) ? editing.prixVente : pv,
        seuilAlerte: isNaN(s) ? editing.seuilAlerte : s,
        datePeremption: produitExpirable ? (datePeremption.trim() || undefined) : undefined,
        unite: (modeVente === 'unite' || modeVente === 'les_deux') ? (unite.trim() || undefined) : undefined,
        modeVente,
      });
    } else {
      addProduit({
        nom: nom.trim(),
        prixAchat: isNaN(pa) ? 0 : pa,
        prixVente: isNaN(pv) ? 0 : pv,
        quantite: isNaN(q) ? 0 : q,
        seuilAlerte: isNaN(s) ? 5 : s,
        datePeremption: produitExpirable ? (datePeremption.trim() || undefined) : undefined,
        unite: (modeVente === 'unite' || modeVente === 'les_deux') ? (unite.trim() || undefined) : undefined,
        modeVente,
      });
    }
    setModal(null);
  };

  const supprimer = () => {
    if (!editing) return;
    Alert.alert('Supprimer', `Supprimer "${editing.nom}" ?`, [
      { text: 'Non', style: 'cancel' },
      { text: 'Oui', style: 'destructive', onPress: () => { deleteProduit(editing.id); setModal(null); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.background, colors.surface]} style={StyleSheet.absoluteFill} />
      <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
        <Text style={styles.title}>Stock</Text>
        <Text style={styles.subtitle}>Gérez vos produits</Text>
      </Animated.View>

      {alertes.length > 0 && (
        <Animated.View entering={FadeInDown.delay(80)} style={styles.alertBanner}>
          <IconSymbol name="warning" size={20} color={StockStatus.stockBas} />
          <Text style={styles.alertBannerText}>{alertes.length} alerte(s)</Text>
        </Animated.View>
      )}

      <FlatList
        data={produits}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => {
          const epuise = item.quantite === 0;
          const stockBas = !epuise && item.quantite <= item.seuilAlerte;
          const peremptionProche =
            item.datePeremption &&
            new Date(item.datePeremption) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          const borderColor = epuise ? StockStatus.epuise : stockBas ? StockStatus.stockBas : StockStatus.enStock;
          const statusLabel = epuise ? 'ÉPUISÉ' : stockBas ? 'STOCK BAS' : 'EN STOCK';
          const statusBg = epuise ? StockStatus.epuise : stockBas ? StockStatus.stockBas : StockStatus.enStock;
          return (
            <Animated.View
              key={item.id}
              entering={FadeInUp.delay(100 + index * 40).duration(350)}>
              <Pressable
                style={[styles.card, { borderLeftColor: borderColor }]}
                onPress={() => openEdit(item)}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardNom}>{item.nom}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
                    <Text style={styles.statusBadgeText}>{statusLabel}</Text>
                  </View>
                </View>
                <Text style={styles.cardQte}>{item.quantite} {getUnite(item)}</Text>
                <View style={styles.cardRow}>
                  <Text style={styles.cardLabel}>Achat: {formatMontant(item.prixAchat, devise)}</Text>
                  <Text style={styles.cardLabel}>Vente: {formatMontant(item.prixVente, devise)}</Text>
                </View>
                {item.datePeremption && (
                  <View style={styles.cardRow}>
                    <Text style={styles.cardLabel} numberOfLines={1}>
                      Péremption: {formatDate(item.datePeremption)}
                    </Text>
                  </View>
                )}
                {peremptionProche && (
                  <View style={[styles.peremptionBadge, { backgroundColor: `${StockStatus.stockBas}20` }]}>
                    <Text style={[styles.peremptionText, { color: StockStatus.stockBas }]}>Bientôt périmé</Text>
                  </View>
                )}
              </Pressable>
            </Animated.View>
          );
        }}
      />

      <Modal visible={modal !== null} transparent animationType="slide">
        <Pressable style={styles.modalOverlay} onPress={() => setModal(null)}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'android' ? 60 : 0}
            style={styles.modalKeyboard}>
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalScrollContent}
                automaticallyAdjustKeyboardInsets
              >
              <Text style={styles.modalTitle}>{editing ? 'Modifier' : 'Nouveau produit'}</Text>
            <TextInput
              style={styles.input}
              placeholder="Nom du produit"
              placeholderTextColor={colors.textMuted}
              value={nom}
              onChangeText={setNom}
            />
            <TextInput
              style={styles.input}
              placeholder="Prix achat"
              placeholderTextColor={colors.textMuted}
              value={prixAchat}
              onChangeText={setPrixAchat}
              keyboardType="decimal-pad"
            />
            <TextInput
              style={styles.input}
              placeholder="Prix vente"
              placeholderTextColor={colors.textMuted}
              value={prixVente}
              onChangeText={setPrixVente}
              keyboardType="decimal-pad"
            />
            {editing ? (
              <View style={styles.quantiteReadOnly}>
                <Text style={styles.labelDate}>Quantité</Text>
                <Text style={styles.quantiteValue}>{editing.quantite} {getUnite(editing)}</Text>
                <Text style={styles.quantiteHint}>Modifiable uniquement par les ventes</Text>
              </View>
            ) : (
              <TextInput
                style={styles.input}
                placeholder="Quantité"
                placeholderTextColor={colors.textMuted}
                value={quantite}
                onChangeText={setQuantite}
                keyboardType="number-pad"
              />
            )}
            <TextInput
              style={styles.input}
              placeholder="Seuil alerte"
              placeholderTextColor={colors.textMuted}
              value={seuilAlerte}
              onChangeText={setSeuilAlerte}
              keyboardType="number-pad"
            />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Produit expirable ?</Text>
              <Switch
                value={produitExpirable}
                onValueChange={setProduitExpirable}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
            {produitExpirable && (
              <>
                <Text style={styles.labelDate}>Date de péremption</Text>
                <Pressable style={styles.dateInput} onPress={() => { Keyboard.dismiss(); setShowDatePicker(true); }}>
                  <Text style={[styles.dateInputText, !datePeremption && { color: colors.textMuted }]}>
                    {datePeremption ? formatDate(datePeremption) : 'Choisir une date'}
                  </Text>
                </Pressable>
                {showDatePicker && (
                  <DateTimePicker
                    value={datePickerValue}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                  />
                )}
              </>
            )}
            <Text style={styles.radioGroupLabel}>Vente</Text>
            <View style={styles.radioGroup}>
              {MODES.map((m) => (
                <Pressable
                  key={m.value}
                  style={[styles.radioRow, modeVente === m.value && styles.radioRowActive]}
                  onPress={() => setModeVente(m.value)}>
                  <View style={[styles.radioCircle, modeVente === m.value && styles.radioCircleActive]}>
                    {modeVente === m.value && <View style={styles.radioDot} />}
                  </View>
                  <Text style={[styles.radioLabel, modeVente === m.value && styles.radioLabelActive]}>{m.label}</Text>
                </Pressable>
              ))}
            </View>
            {(modeVente === 'unite' || modeVente === 'les_deux') && (
              <TextInput
                style={styles.input}
                placeholder="Unité (ex: ekolo, bouteille, kg)"
                placeholderTextColor={colors.textMuted}
                value={unite}
                onChangeText={setUnite}
              />
            )}
            <View style={styles.modalActions}>
              {editing && (
                <Pressable style={styles.btnDelete} onPress={supprimer}>
                  <Text style={styles.btnDeleteText}>Supprimer</Text>
                </Pressable>
              )}
              <Pressable style={styles.btnSave} onPress={save}>
                <Text style={styles.btnSaveText}>Enregistrer</Text>
              </Pressable>
            </View>
              </ScrollView>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>

      <Pressable style={styles.fab} onPress={openAdd}>
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          style={StyleSheet.absoluteFill}
        />
        <IconSymbol name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16 },
    title: { fontSize: 28, fontWeight: '800', color: colors.darkBlue },
    subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 4 },
    alertBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginHorizontal: 24,
      marginBottom: 16,
      padding: 14,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderLeftWidth: 4,
      borderLeftColor: StockStatus.stockBas,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    alertBannerText: { fontWeight: '700', color: StockStatus.stockBas },
    list: { paddingHorizontal: 24, paddingBottom: 120 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 18,
      marginBottom: 12,
      borderLeftWidth: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 4,
    },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    cardNom: { fontSize: 17, fontWeight: '700', color: colors.darkBlue, flex: 1 },
    statusBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 },
    statusBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
    cardQte: { fontSize: 14, color: colors.textSecondary, marginBottom: 6 },
    cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
    cardLabel: { fontSize: 13, color: colors.textSecondary },
    peremptionBadge: { marginTop: 8, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
    peremptionText: { fontSize: 13, fontWeight: '700' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(17,20,57,0.5)', justifyContent: 'flex-end' },
    modalKeyboard: { maxHeight: '90%' },
    modalScrollContent: { paddingBottom: 560 },
    modalContent: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 24,
      maxHeight: '90%',
    },
    modalTitle: { fontSize: 22, fontWeight: '800', marginBottom: 20, color: colors.darkBlue },
    labelDate: { fontSize: 14, fontWeight: '600', color: colors.darkBlue, marginBottom: 8 },
    quantiteReadOnly: { marginBottom: 12 },
    quantiteValue: { fontSize: 16, fontWeight: '700', color: colors.darkBlue, marginTop: 4 },
    quantiteHint: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
    switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    switchLabel: { fontSize: 15, fontWeight: '600', color: colors.darkBlue, flex: 1 },
    radioGroupLabel: { fontSize: 15, fontWeight: '600', color: colors.darkBlue, marginBottom: 10 },
    radioGroup: { marginBottom: 12 },
    radioRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 12,
      marginBottom: 6,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    radioRowActive: { borderColor: colors.primary, backgroundColor: colors.whiteLilac },
    radioCircle: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    radioCircleActive: { borderColor: colors.primary },
    radioDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.primary,
    },
    radioLabel: { fontSize: 15, color: colors.textSecondary, flex: 1 },
    radioLabelActive: { color: colors.darkBlue, fontWeight: '600' },
    dateInput: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginBottom: 12,
    },
    dateInputText: { fontSize: 16, color: colors.darkBlue },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginBottom: 12,
      fontSize: 16,
      color: colors.darkBlue,
    },
    modalActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
    btnDelete: {
      paddingVertical: 14,
      paddingHorizontal: 18,
      backgroundColor: colors.whiteLilac,
      borderRadius: 12,
      justifyContent: 'center',
    },
    btnDeleteText: { color: StockStatus.epuise, fontWeight: '700' },
    btnSave: { flex: 1, paddingVertical: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary, borderRadius: 14, minHeight: 52 },
    btnSaveText: { color: '#FFFFFF', fontWeight: '700' },
    fab: {
      position: 'absolute',
      bottom: 24,
      right: 24,
      width: 60,
      height: 60,
      borderRadius: 30,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.35,
      shadowRadius: 12,
      elevation: 10,
    },
  });
}
