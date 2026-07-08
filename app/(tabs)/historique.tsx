// Historique des ventes — liste par jour, filtre par période et recherche par produit
import { useState, useMemo } from 'react';
import {
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import type { ThemeColors } from '@/constants/theme';
import { StockStatus, useThemeColors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useStore } from '@/store/useStore';
import { filtrerVentesParPeriode, type Periode } from '@/lib/benefices';
import { formatMontant } from '@/lib/currency';
import type { Vente } from '@/types';

const PERIODES: { key: Periode; label: string }[] = [
  { key: 'jour', label: "Aujourd'hui" },
  { key: 'semaine', label: 'Semaine' },
  { key: 'mois', label: 'Mois' },
  { key: 'annee', label: 'Année' },
];

function formatDateHeader(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const isToday =
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear();
  if (isToday) return "Aujourd'hui";
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatHeure(iso: string) {
  return new Date(iso).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

type Section = { title: string; data: Vente[] };

export default function HistoriqueScreen() {
  const colors = useThemeColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { ventes, devise, employes } = useStore();
  const [periode, setPeriode] = useState<Periode>('semaine');
  const [recherche, setRecherche] = useState('');
  const [filtreVendeur, setFiltreVendeur] = useState<string | null>(null);

  const ventesFiltreesPeriode = useMemo(
    () => filtrerVentesParPeriode(ventes, periode),
    [ventes, periode]
  );

  const ventesFiltrees = useMemo(() => {
    let list = ventesFiltreesPeriode;
    if (filtreVendeur !== null) {
      if (filtreVendeur === '__moi__') {
        list = list.filter((v) => !v.vendeurNom || v.vendeurNom.trim() === '');
      } else {
        list = list.filter((v) => v.vendeurNom === filtreVendeur);
      }
    }
    if (!recherche.trim()) return list;
    const q = recherche.trim().toLowerCase();
    return list.filter((v) => v.produitNom.toLowerCase().includes(q));
  }, [ventesFiltreesPeriode, recherche, filtreVendeur]);

  const sections = useMemo(() => {
    const byDate = new Map<string, Vente[]>();
    for (const v of ventesFiltrees) {
      const day = v.date.slice(0, 10);
      if (!byDate.has(day)) byDate.set(day, []);
      byDate.get(day)!.push(v);
    }
    const sortedDays = Array.from(byDate.keys()).sort((a, b) => b.localeCompare(a));
    return sortedDays.map((day) => ({
      title: formatDateHeader(day),
      data: byDate.get(day)!,
    }));
  }, [ventesFiltrees]);

  const renderItem = ({ item }: { item: Vente }) => (
    <Animated.View entering={FadeInUp.duration(280)} style={styles.row}>
      <View style={styles.rowLeft}>
        <Text style={styles.rowNom} numberOfLines={1}>{item.produitNom}</Text>
        <Text style={styles.rowDetail}>
          {item.quantite}{item.unite ? ` ${item.unite}` : ''} × {formatMontant(item.prixUnitaire, devise)} — {formatHeure(item.date)}
          {item.vendeurNom ? ` · Par ${item.vendeurNom}` : ''}
          {item.credit ? ' · Crédit' : ''}
        </Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.rowTotal}>{formatMontant(item.total, devise)}</Text>
        <Text style={styles.rowBenef}>{formatMontant(item.benefice, devise)}</Text>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.background, colors.surface]} style={StyleSheet.absoluteFill} />
      <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
        <Text style={styles.title}>Historique des ventes</Text>
        <Text style={styles.subtitle}>Par période et par produit</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.filters}>
        {PERIODES.map((p) => (
          <Pressable
            key={p.key}
            style={[styles.chip, periode === p.key && styles.chipActive]}
            onPress={() => setPeriode(p.key)}>
            <Text style={[styles.chipText, periode === p.key && styles.chipTextActive]}>
              {p.label}
            </Text>
          </Pressable>
        ))}
      </Animated.View>

      {(employes?.length ?? 0) > 0 && (
        <View style={styles.filters}>
          <Pressable
            style={[styles.chip, filtreVendeur === null && styles.chipActive]}
            onPress={() => setFiltreVendeur(null)}>
            <Text style={[styles.chipText, filtreVendeur === null && styles.chipTextActive]}>Tous</Text>
          </Pressable>
          <Pressable
            style={[styles.chip, filtreVendeur === '__moi__' && styles.chipActive]}
            onPress={() => setFiltreVendeur('__moi__')}>
            <Text style={[styles.chipText, filtreVendeur === '__moi__' && styles.chipTextActive]}>Moi</Text>
          </Pressable>
          {employes.map((e) => (
            <Pressable
              key={e.id}
              style={[styles.chip, filtreVendeur === e.nom && styles.chipActive]}
              onPress={() => setFiltreVendeur(e.nom)}>
              <Text style={[styles.chipText, filtreVendeur === e.nom && styles.chipTextActive]}>{e.nom}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={styles.searchWrap}>
        <IconSymbol name="magnifyingglass" size={20} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher par produit..."
          placeholderTextColor={colors.textMuted}
          value={recherche}
          onChangeText={setRecherche}
        />
      </View>

      {sections.length === 0 ? (
        <View style={styles.empty}>
          <IconSymbol name="doc.text" size={48} color={colors.textMuted} />
          <Text style={styles.emptyText}>
            {ventesFiltreesPeriode.length === 0
              ? 'Aucune vente sur cette période.'
              : 'Aucun produit ne correspond à la recherche.'}
          </Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled
          contentContainerStyle={styles.listContent}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionCount}>{section.data.length} vente(s)</Text>
            </View>
          )}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 12 },
    title: { fontSize: 28, fontWeight: '800', color: colors.darkBlue },
    subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 4 },
    filters: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
      paddingHorizontal: 24,
      marginBottom: 16,
    },
    chip: {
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
    chipActive: { backgroundColor: colors.primary },
    chipText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
    chipTextActive: { color: '#FFFFFF' },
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
    listContent: { paddingHorizontal: 24, paddingBottom: 120 },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      paddingTop: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: 8,
    },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.darkBlue },
    sectionCount: { fontSize: 13, color: colors.textMuted },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      marginBottom: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    rowLeft: { flex: 1, marginRight: 12 },
    rowNom: { fontSize: 16, fontWeight: '700', color: colors.darkBlue },
    rowDetail: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
    rowRight: { alignItems: 'flex-end' },
    rowTotal: { fontSize: 16, fontWeight: '800', color: colors.primary },
    rowBenef: { fontSize: 13, color: StockStatus.enStock, marginTop: 4 },
    empty: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      gap: 16,
      paddingHorizontal: 40,
    },
    emptyText: { fontSize: 16, color: colors.textSecondary, textAlign: 'center' },
  });
}
