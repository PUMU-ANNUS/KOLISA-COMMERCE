// Landing page — explications détaillées, démo, design responsive et animations
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';

const IS_WEB = Platform.OS === 'web';
const MAX_CONTENT = 720;
const CARD_PADDING = 24;

const gradientColors = ['#635BFF', '#4F46E5', '#0A2540'] as const;
const primary = '#635BFF';
const darkBlue = '#111439';
const surface = '#FFFFFF';
const surfaceDark = '#1C2030';
const textSecondary = '#6B7280';
const textMuted = '#9CA3AF';

const FEATURES = [
  {
    title: 'Vente rapide',
    desc: 'Enregistrez une vente en quelques secondes : choisissez le produit, la quantité, validez. Option vente à crédit.',
    icon: '🛒',
  },
  {
    title: 'Gestion du stock',
    desc: 'Ajoutez vos produits (nom, prix achat/vente, quantité, seuil d\'alerte). Unité personnalisable : unités, ekolo, kg, sachet.',
    icon: '📦',
  },
  {
    title: 'Historique des ventes',
    desc: 'Consultez toutes les ventes par période (jour, semaine, mois, année), filtrez par produit ou par vendeur.',
    icon: '📋',
  },
  {
    title: 'Bénéfices & statistiques',
    desc: 'Revenus, bénéfices et marge par période. Export possible pour vos comptes.',
    icon: '📈',
  },
  {
    title: 'Équipe & employés',
    desc: 'Ajoutez des employés pour suivre qui enregistre les ventes. Chaque employé peut se connecter depuis son portable (mode en ligne).',
    icon: '👥',
  },
  {
    title: '100 % hors ligne',
    desc: 'Toutes les données restent sur votre appareil. Aucun internet requis pour vendre au quotidien.',
    icon: '📴',
  },
];

const STEPS = [
  'Créez votre compte (nom de la boutique + mot de passe) ou connectez-vous en ligne avec votre email.',
  'Ajoutez vos produits dans l\'onglet Stock : nom, prix d\'achat, prix de vente, quantité, unité (ex. ekolo pour le fufu, le manioc).',
  'Sur l\'écran d\'accueil (Vente), tapez un produit ou choisissez-le, indiquez la quantité et validez. Cochez « Vente à crédit » si besoin.',
  'Consultez l\'Historique pour voir les ventes par jour et les Bénéfices dans l\'onglet Stats.',
  'Dans Compte : réglez le thème (clair/sombre), ajoutez des employés. En mode en ligne, générez un code d\'invitation pour qu\'un employé rejoigne depuis son téléphone.',
];

export default function LandingScreen() {
  const router = useRouter();
  const [demoStep, setDemoStep] = useState(0);
  const scrollRef = React.useRef<ScrollView>(null);
  const demoSectionY = React.useRef(0);
  const { width: SCREEN_WIDTH } = useWindowDimensions();

  const contentWidth = IS_WEB ? Math.min(SCREEN_WIDTH, MAX_CONTENT) : SCREEN_WIDTH;
  const paddingH = IS_WEB ? Math.max((SCREEN_WIDTH - contentWidth) / 2, CARD_PADDING) : CARD_PADDING;

  const scrollToDemo = () => {
    const y = demoSectionY.current > 0 ? demoSectionY.current : 1400;
    scrollRef.current?.scrollTo({ y, animated: true });
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[gradientColors[0], gradientColors[1], gradientColors[2]]} style={StyleSheet.absoluteFill} />
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 80 }]}
        showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={[styles.section, { paddingHorizontal: paddingH, paddingTop: IS_WEB ? 48 : 40 }]}>
          <Animated.View entering={FadeInDown.duration(600)} style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>🇨🇩 Pour les commerçants en RDC</Text>
          </Animated.View>
          <Animated.Text entering={FadeInDown.delay(100).duration(600)} style={styles.heroTitle}>
            Kolisa Commerce
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(180).duration(600)} style={styles.heroSubtitle}>
            Gérez votre boutique : stock, ventes et bénéfices. 100 % hors ligne, ou synchronisez avec vos employés sur leur portable.
          </Animated.Text>
          <Animated.View entering={FadeInUp.delay(280).duration(500)} style={styles.heroActions}>
            <Pressable style={styles.ctaPrimary} onPress={() => router.replace('/auth')}>
              <Text style={styles.ctaPrimaryText}>Commencer</Text>
            </Pressable>
            <Pressable style={styles.ctaSecondary} onPress={scrollToDemo}>
              <Text style={styles.ctaSecondaryText}>Voir la démo ci-dessous</Text>
            </Pressable>
          </Animated.View>
        </View>

        {/* Pourquoi Kolisa */}
        <View style={[styles.section, { paddingHorizontal: paddingH, paddingTop: 56 }]}>
          <Animated.Text entering={FadeIn.delay(200).duration(400)} style={styles.sectionTitle}>
            Pourquoi Kolisa ?
          </Animated.Text>
          <Animated.Text entering={FadeIn.delay(260).duration(400)} style={styles.sectionSubtitle}>
            Une app pensée pour les marchés et les petits commerces en RDC.
          </Animated.Text>
          <View style={styles.reasonsRow}>
            {[
              { label: 'Hors ligne', detail: 'Pas besoin d\'internet' },
              { label: 'Devise CDF', detail: 'Tout en francs congolais' },
              { label: 'Employés', detail: 'Plusieurs portables' },
              { label: 'Ekolo & unités', detail: 'Unités locales' },
            ].map((r, i) => (
              <Animated.View
                key={r.label}
                entering={FadeInUp.delay(320 + i * 80).duration(400)}
                style={styles.reasonCard}>
                <Text style={styles.reasonLabel}>{r.label}</Text>
                <Text style={styles.reasonDetail}>{r.detail}</Text>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* Comment utiliser */}
        <View style={[styles.section, { paddingHorizontal: paddingH, paddingTop: 56 }]}>
          <Animated.Text entering={FadeIn.delay(200).duration(400)} style={styles.sectionTitle}>
            Comment utiliser l'app
          </Animated.Text>
          <Animated.Text entering={FadeIn.delay(260).duration(400)} style={styles.sectionSubtitle}>
            En quelques étapes, vous vendez et suivez vos bénéfices.
          </Animated.Text>
          <View style={styles.stepsList}>
            {STEPS.map((step, i) => (
              <Animated.View
                key={i}
                entering={FadeInUp.delay(300 + i * 100).duration(400)}
                style={styles.stepRow}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* Fonctionnalités */}
        <View style={[styles.section, { paddingHorizontal: paddingH, paddingTop: 56 }]}>
          <Animated.Text entering={FadeIn.duration(400)} style={styles.sectionTitle}>
            Fonctionnalités
          </Animated.Text>
          <Animated.Text entering={FadeIn.delay(60).duration(400)} style={styles.sectionSubtitle}>
            Tout ce dont vous avez besoin pour gérer votre boutique.
          </Animated.Text>
          <View style={styles.featuresGrid}>
            {FEATURES.map((f, i) => (
              <Animated.View
                key={f.title}
                entering={FadeInUp.delay(120 + i * 70).duration(400)}
                style={styles.featureCard}>
                <Text style={styles.featureIcon}>{f.icon}</Text>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureDesc}>{f.desc}</Text>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* Démo */}
        <View
          style={[styles.section, { paddingHorizontal: paddingH, paddingTop: 56 }]}
          onLayout={(e) => { demoSectionY.current = e.nativeEvent.layout.y; }}>
          <Animated.Text entering={FadeIn.duration(400)} style={styles.sectionTitle}>
            Aperçu (démo)
          </Animated.Text>
          <Animated.Text entering={FadeIn.delay(60).duration(400)} style={styles.sectionSubtitle}>
            Découvrez les écrans principaux de l'application.
          </Animated.Text>
          <Animated.View entering={FadeInUp.delay(120).duration(500)} style={styles.demoContainer}>
            <View style={styles.demoTabs}>
              {['Vente', 'Stock', 'Historique', 'Stats', 'Compte'].map((tab, i) => (
                <Pressable
                  key={tab}
                  style={[styles.demoTab, demoStep === i && styles.demoTabActive]}
                  onPress={() => setDemoStep(i)}>
                  <Text style={[styles.demoTabText, demoStep === i && styles.demoTabTextActive]}>{tab}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.demoContent}>
              {demoStep === 0 && (
                <Animated.View entering={FadeIn.duration(300)} style={styles.demoScreen}>
                  <Text style={styles.demoScreenTitle}>Vente rapide</Text>
                  <Text style={styles.demoScreenDesc}>Grille de produits → sélectionnez un produit, indiquez la quantité, cochez « Vente à crédit » si besoin, validez. Recherche par nom pour trouver un produit rapidement.</Text>
                </Animated.View>
              )}
              {demoStep === 1 && (
                <Animated.View entering={FadeIn.duration(300)} style={styles.demoScreen}>
                  <Text style={styles.demoScreenTitle}>Stock</Text>
                  <Text style={styles.demoScreenDesc}>Liste de tous vos produits avec quantité, prix achat/vente, date de péremption. Alerte « Bientôt périmé » et seuil de stock bas. Ajoutez ou modifiez un produit (unité : ekolo, kg, etc.).</Text>
                </Animated.View>
              )}
              {demoStep === 2 && (
                <Animated.View entering={FadeIn.duration(300)} style={styles.demoScreen}>
                  <Text style={styles.demoScreenTitle}>Historique</Text>
                  <Text style={styles.demoScreenDesc}>Ventes regroupées par jour. Filtres : Aujourd\'hui, Semaine, Mois, Année. Recherche par produit. Affiche le vendeur (vous ou un employé) et le détail de chaque vente.</Text>
                </Animated.View>
              )}
              {demoStep === 3 && (
                <Animated.View entering={FadeIn.duration(300)} style={styles.demoScreen}>
                  <Text style={styles.demoScreenTitle}>Stats & Bénéfices</Text>
                  <Text style={styles.demoScreenDesc}>Revenus, bénéfices, nombre de ventes et marge par période. Vue claire pour suivre la santé de votre boutique.</Text>
                </Animated.View>
              )}
              {demoStep === 4 && (
                <Animated.View entering={FadeIn.duration(300)} style={styles.demoScreen}>
                  <Text style={styles.demoScreenTitle}>Compte</Text>
                  <Text style={styles.demoScreenDesc}>Thème clair/sombre, devise CDF, liste d\'employés (qui enregistre les ventes). En mode en ligne : générez un code d\'invitation pour qu\'un employé se connecte depuis son portable.</Text>
                </Animated.View>
              )}
            </View>
          </Animated.View>
        </View>

        {/* CTA final */}
        <View style={[styles.section, { paddingHorizontal: paddingH, paddingTop: 56, paddingBottom: 48 }]}>
          <Animated.View entering={FadeInUp.delay(100).duration(500)} style={styles.finalCta}>
            <Text style={styles.finalCtaTitle}>Prêt à gérer votre boutique ?</Text>
            <Text style={styles.finalCtaSubtitle}>Créez votre compte en quelques secondes. Aucune carte bancaire requise.</Text>
            <Pressable style={styles.finalCtaButton} onPress={() => router.replace('/auth')}>
              <Text style={styles.finalCtaButtonText}>Commencer maintenant</Text>
            </Pressable>
          </Animated.View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {},
  section: {},
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  heroBadgeText: { fontSize: 14, color: '#FFFFFF', fontWeight: '600' },
  heroTitle: {
    fontSize: IS_WEB ? 48 : 36,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: IS_WEB ? 20 : 18,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 28,
    marginBottom: 32,
    maxWidth: 560,
  },
  heroActions: { flexDirection: IS_WEB ? 'row' : 'column', gap: 14, flexWrap: 'wrap' },
  ctaPrimary: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 14,
    minWidth: IS_WEB ? 160 : undefined,
    alignItems: 'center',
  },
  ctaPrimaryText: { color: primary, fontSize: 17, fontWeight: '800' },
  ctaSecondary: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
  },
  ctaSecondaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  sectionTitle: { fontSize: IS_WEB ? 32 : 28, fontWeight: '800', color: '#FFFFFF', marginBottom: 8 },
  sectionSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.85)', marginBottom: 24 },
  reasonsRow: {
    flexDirection: IS_WEB ? 'row' : 'column',
    flexWrap: 'wrap',
    gap: 14,
  },
  reasonCard: {
    flex: IS_WEB ? 1 : undefined,
    minWidth: IS_WEB ? 140 : undefined,
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  reasonLabel: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  reasonDetail: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  stepsList: { gap: 16 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  stepNum: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  stepText: { flex: 1, fontSize: 15, color: 'rgba(255,255,255,0.9)', lineHeight: 22 },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  featureCard: {
    width: IS_WEB ? '48%' : '100%',
    minWidth: IS_WEB ? 280 : undefined,
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  featureIcon: { fontSize: 28, marginBottom: 10 },
  featureTitle: { fontSize: 18, fontWeight: '800', color: '#FFFFFF', marginBottom: 8 },
  featureDesc: { fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 21 },
  demoContainer: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  demoTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.15)',
  },
  demoTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  demoTabActive: { backgroundColor: primary },
  demoTabText: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  demoTabTextActive: { color: '#FFFFFF', fontWeight: '800' },
  demoContent: { padding: 24, minHeight: 140 },
  demoScreen: {},
  demoScreenTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', marginBottom: 12 },
  demoScreenDesc: { fontSize: 15, color: 'rgba(255,255,255,0.88)', lineHeight: 24 },
  finalCta: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 40,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  finalCtaTitle: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', marginBottom: 8, textAlign: 'center' },
  finalCtaSubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.85)', marginBottom: 24, textAlign: 'center' },
  finalCtaButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 14,
  },
  finalCtaButtonText: { color: primary, fontSize: 18, fontWeight: '800' },
});
