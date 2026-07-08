// Écran Stats — Bénéfices + Alertes + Export + Déconnexion
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import type { ThemeColors } from '@/constants/theme';
import { StockStatus, useThemeColors } from '@/constants/theme';
import { getAlertes } from '@/lib/alertes';
import { calculerResume, filtrerVentesParPeriode, type Periode } from '@/lib/benefices';
import { formatMontant } from '@/lib/currency';
import { exportToExcel, exportToPdf } from '@/lib/export';
import { useStore } from '@/store/useStore';

const PERIODES: { key: Periode; label: string }[] = [
  { key: 'jour', label: 'Aujourd\'hui' },
  { key: 'semaine', label: 'Semaine' },
  { key: 'mois', label: 'Mois' },
  { key: 'annee', label: 'Année' },
];

export default function StatsScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { ventes, produits, currentBoutique, devise, setCurrentBoutique } = useStore();
  const router = useRouter();
  const [periode, setPeriode] = useState<Periode>('jour');
  const [exporting, setExporting] = useState<'pdf' | 'excel' | null>(null);

  const ventesFiltrees = filtrerVentesParPeriode(ventes, periode);
  const resume = calculerResume(ventesFiltrees);
  const alertes = getAlertes(produits);

  const exportData = {
    periode,
    periodeLabel: PERIODES.find((p) => p.key === periode)?.label ?? periode,
    ventes: ventesFiltrees,
    nomBoutique: currentBoutique?.nom,
    devise,
  };

  const handleExportPdf = async () => {
    setExporting('pdf');
    const result = await exportToPdf(exportData);
    setExporting(null);
    if (!result.success) Alert.alert('Export PDF', result.error ?? 'Impossible d\'exporter.');
  };

  const handleExportExcel = async () => {
    setExporting('excel');
    const result = await exportToExcel(exportData);
    setExporting(null);
    if (!result.success) Alert.alert('Export Excel', result.error ?? 'Impossible d\'exporter.');
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.background, colors.surface]} style={StyleSheet.absoluteFill} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
          <Text style={styles.title}>Statistiques</Text>
          <Text style={styles.subtitle}>{currentBoutique?.nom ?? 'Ma boutique'}</Text>
        </Animated.View>

        {/* Période */}
        <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.periodeRow}>
          {PERIODES.map((p, i) => (
            <Pressable
              key={p.key}
              style={[styles.periodeChip, periode === p.key && styles.periodeChipActive]}
              onPress={() => setPeriode(p.key)}>
              <Text style={[styles.periodeText, periode === p.key && styles.periodeTextActive]}>{p.label}</Text>
            </Pressable>
          ))}
        </Animated.View>

        {/* Cartes résumé */}
        <View style={styles.cards}>
          {[
            { label: 'Revenu', value: resume.totalRevenu, color: colors.text },
            { label: 'Bénéfice', value: resume.totalBenefice, color: StockStatus.enStock },
            { label: 'Marge', value: `${resume.margePercent.toFixed(1)} %`, isPercent: true },
            { label: 'Ventes', value: resume.nbVentes, isCount: true },
          ].map((item, i) => (
            <Animated.View
              key={item.label}
              entering={FadeInUp.delay(120 + i * 60).duration(350)}
              style={styles.card}>
              <Text style={styles.cardLabel}>{item.label}</Text>
              <Text
                style={[
                  styles.cardValue,
                  { color: typeof item.value === 'number' ? (item.color ?? colors.text) : colors.text },
                ]}>
                {typeof item.value === 'number'
                  ? item.isCount
                    ? String(item.value)
                    : formatMontant(item.value, devise)
                  : item.value}
              </Text>
            </Animated.View>
          ))}
        </View>

        {/* Export — Suivi à distance */}
        <Animated.View entering={FadeInUp.delay(350).duration(400)}>
          <View style={styles.exportCard}>
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.exportGradient}>
              <IconSymbol name="chart.line.uptrend.xyaxis" size={32} color="#FFFFFF" />
              <Text style={styles.exportTitle}>Suivi à distance</Text>
              <Text style={styles.exportDesc}>
                Exportez votre rapport en PDF ou Excel pour consulter vos données où que vous soyez.
              </Text>
              <View style={styles.exportRow}>
                <Pressable
                  style={styles.exportBtn}
                  onPress={handleExportPdf}
                  disabled={!!exporting}>
                  <Text style={styles.exportBtnText}>{exporting === 'pdf' ? '…' : 'PDF'}</Text>
                </Pressable>
                <Pressable
                  style={styles.exportBtn}
                  onPress={handleExportExcel}
                  disabled={!!exporting}>
                  <Text style={styles.exportBtnText}>{exporting === 'excel' ? '…' : 'Excel'}</Text>
                </Pressable>
              </View>
            </LinearGradient>
          </View>
        </Animated.View>

        {/* Alertes */}
        {alertes.length > 0 && (
          <Animated.View entering={FadeIn.delay(400)} style={styles.alertesSection}>
            <View style={styles.alertesHeader}>
              <IconSymbol name="warning" size={20} color={StockStatus.stockBas} />
              <Text style={styles.alertesTitle}>{alertes.length} alerte(s)</Text>
            </View>
            {alertes.map((a, i) => (
              <View key={`${a.produit.id}-${i}`} style={styles.alerteCard}>
                <Text style={styles.alerteNom}>{a.produit.nom}</Text>
                <Text style={styles.alerteMsg}>{a.message}</Text>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Bénéfice par produit */}
        <Animated.View entering={FadeInUp.delay(420)} style={styles.section}>
          <Text style={styles.sectionTitle}>Bénéfice par produit</Text>
          {ventesFiltrees.length === 0 ? (
            <Text style={styles.empty}>Aucune vente sur cette période.</Text>
          ) : (
            <View style={styles.table}>
              {Object.entries(
                ventesFiltrees.reduce<Record<string, number>>((acc, v) => {
                  acc[v.produitNom] = (acc[v.produitNom] || 0) + v.benefice;
                  return acc;
                }, {})
              ).map(([nom, benef]) => (
                <View key={nom} style={styles.tableRow}>
                  <Text style={styles.tableNom} numberOfLines={1}>{nom}</Text>
                  <Text style={styles.tableBenef}>{formatMontant(benef, devise)}</Text>
                </View>
              ))}
            </View>
          )}
        </Animated.View>

        {/* Déconnexion */}
        <Animated.View entering={FadeInUp.delay(480)} style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Paramètres</Text>
          <View style={styles.settingsCard}>
            <Pressable
              style={styles.btnDeconnexion}
              onPress={() =>
                Alert.alert('Déconnexion', 'Revenir à l\'écran de connexion ?', [
                  { text: 'Annuler', style: 'cancel' },
                  { text: 'Déconnexion', onPress: () => { setCurrentBoutique(null); router.replace('/auth'); } },
                ])
              }>
              <Text style={styles.btnDeconnexionText}>Déconnexion</Text>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1 },
    scroll: { flex: 1 },
    content: { paddingBottom: 100 },
    header: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16 },
    title: { fontSize: 28, fontWeight: '800', color: colors.darkBlue },
    subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 4 },
    periodeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 24, marginBottom: 20 },
    periodeChip: {
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 20,
      backgroundColor: colors.surface,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    periodeChipActive: { backgroundColor: colors.primary },
    periodeText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
    periodeTextActive: { color: '#FFFFFF' },
    cards: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 24, gap: 12 },
    card: {
      width: '47%',
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 18,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 4,
    },
    cardLabel: { fontSize: 13, color: colors.textSecondary, marginBottom: 6 },
    cardValue: { fontSize: 20, fontWeight: '800' },
    exportCard: { marginHorizontal: 24, marginTop: 24, borderRadius: 20, overflow: 'hidden', shadowColor: colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 8 },
    exportGradient: { padding: 24 },
    exportTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', marginTop: 12, marginBottom: 8 },
    exportDesc: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginBottom: 20 },
    exportRow: { flexDirection: 'row', gap: 12 },
    exportBtn: { flex: 1, backgroundColor: 'rgba(255,255,255,0.25)', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
    exportBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
    alertesSection: { marginTop: 24, paddingHorizontal: 24 },
    alertesHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    alertesTitle: { fontSize: 16, fontWeight: '700', color: colors.darkBlue },
    alerteCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 8,
      borderLeftWidth: 4,
      borderLeftColor: StockStatus.stockBas,
    },
    alerteNom: { fontSize: 15, fontWeight: '600', color: colors.darkBlue },
    alerteMsg: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
    section: { marginTop: 28, paddingHorizontal: 24 },
    sectionTitle: { fontSize: 17, fontWeight: '700', color: colors.darkBlue, marginBottom: 12 },
    empty: { color: colors.textMuted, fontSize: 14 },
    table: { backgroundColor: colors.surface, borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 4 },
    tableRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 18,
      borderBottomWidth: 1,
      borderBottomColor: colors.whiteLilac,
    },
    tableNom: { flex: 1, fontSize: 15, color: colors.darkBlue },
    tableBenef: { fontSize: 15, fontWeight: '700', color: StockStatus.enStock },
    settingsSection: { marginTop: 28, paddingHorizontal: 24, marginBottom: 24 },
    settingsCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 4,
    },
    settingsLabel: { fontSize: 15, fontWeight: '600', color: colors.darkBlue, marginBottom: 12 },
    btnDeconnexion: {
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      backgroundColor: colors.whiteLilac,
    },
    btnDeconnexionText: { color: StockStatus.epuise, fontWeight: '700', fontSize: 16 },
  });
}
