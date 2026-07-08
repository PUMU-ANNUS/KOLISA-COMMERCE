# Kolisa Commerce

**Application mobile pour les commerçants en RDC**

Gérez votre boutique simplement — Stock, ventes, bénéfices. **100% hors ligne.**

[![React Native](https://img.shields.io/badge/React%20Native-Expo-61DAFB?logo=react)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-expo--sqlite-003B57?logo=sqlite)](https://docs.expo.dev/versions/latest/sdk/sqlite/)

---

## Fonctionnalités

| Fonctionnalité | Description |
|----------------|-------------|
| **Vente rapide** | Enregistrez une vente en quelques secondes. Choix du mode : Quantité (gros/paquet) ou Unité (détail, ex. ekolo, bouteille). Option vente à crédit et vendeur. |
| **Stock** | Gérez vos produits : nom, prix d'achat/vente, quantité, seuil d'alerte, date de péremption. Mode de vente par produit : Quantité, Unité ou Les deux (gros + détail). Unité modifiable (ekolo, kg, sachet, etc.). |
| **Historique** | Consultez toutes les ventes par période (jour, semaine, mois, année), filtre par produit ou par vendeur. |
| **Stats** | Revenu, bénéfice, nombre de ventes et marge par période. Alertes stock faible et péremption. Export PDF et Excel. |
| **Compte** | Thème clair/sombre, devise CDF, gestion des boutiques, équipe (employés). Mode en ligne : invitation employés et synchronisation. |
| **Sécurisé** | Authentification par boutique. Données stockées localement ; option synchronisation cloud (Supabase). |

### 4 boutiques maximum

L'application permet de gérer jusqu'à **4 boutiques différentes** sur le même appareil. Chaque boutique possède son propre nom et mot de passe.

### Devise

- **CDF** (Franc congolais) — devise unique de l'application

---

## Technologies

- **React Native** + **Expo** — Application mobile multiplateforme
- **TypeScript** — Typage statique
- **SQLite** (expo-sqlite) — Persistance locale hors ligne
- **expo-linear-gradient** — Dégradés style Stripe
- **expo-print** + **xlsx** — Export PDF et Excel
- **expo-crypto** — Hash sécurisé des mots de passe

---

## Structure du projet

```
KOLISA-COMMERCE/
├── app/                    # Navigation et écrans (Expo Router)
│   ├── (tabs)/             # 5 écrans principaux
│   │   ├── index.tsx       # Vente rapide (quantité/unité, crédit, vendeur)
│   │   ├── stock.tsx       # Gestion du stock (mode vente, unité, péremption)
│   │   ├── historique.tsx  # Historique des ventes par période
│   │   ├── stats.tsx       # Bénéfices + Alertes + Export PDF/Excel
│   │   └── compte.tsx      # Thème, devise, boutiques, équipe, sync cloud
│   ├── auth.tsx            # Authentification (créer/connexion boutique)
│   └── _layout.tsx         # Layout racine
├── lib/                    # Logique métier
│   ├── db.ts               # SQLite (mobile)
│   ├── db.web.ts           # AsyncStorage (web)
│   ├── auth.ts             # Hash mot de passe
│   ├── currency.ts         # USD / CDF
│   ├── benefices.ts        # Calcul revenus/bénéfices
│   ├── alertes.ts          # Stock faible, péremption
│   └── export.ts           # PDF, Excel
├── store/
│   └── useStore.ts         # État global (Context)
├── constants/
│   └── theme.ts            # Couleurs (blanc lilas, bleu #111439)
├── components/             # Composants réutilisables
├── types/                  # Types TypeScript
└── landing/                # Page web de présentation
```

---

## Emplacement recommandé

Le projet peut être développé depuis **`F:\KOLISA-COMMERCE`** ou tout autre répertoire.

## Démarrage

### Prérequis

- Node.js 18+
- npm ou yarn

### Installation

```bash
cd KOLISA-COMMERCE
npm install
```

### Lancer l'application

```bash
# Démarrer Expo (choisir plateforme)
npx expo start

# Android
npx expo run:android

# Web
npx expo start --web

# iOS (Mac uniquement)
npx expo run:ios
```

---

## Design

- **Couleurs** : Blanc lilas (#F8F8F9), bleu foncé (#111439), dégradés style Stripe
- **Thème** : Clair, moderne, inspiré des applications Apple
- **Animations** : Transitions fluides (react-native-reanimated)

---

## Hors ligne

L'application fonctionne entièrement **sans connexion Internet**. Toutes les données sont stockées localement sur l'appareil.

---

## Crédits

**Application créée par Ruth Pumu** — Pour les commerçants de la RDC.

---

## Licence

Projet privé.
