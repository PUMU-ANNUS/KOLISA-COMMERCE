/**
 * Persistance Web — AsyncStorage (évite expo-sqlite sur le navigateur).
 * Sur mobile, lib/db.ts (SQLite) est utilisé.
 */
import type { Boutique, Devise, Produit, Vente } from '@/types';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_BOUTIQUES = '@kolisa/boutiques';
const KEY_CURRENT_BOUTIQUE = '@kolisa/currentBoutiqueId';
const KEY_DEVISE = '@kolisa/devise';
const KEY_PRODUITS_PREFIX = '@kolisa/produits/';
const KEY_VENTES_PREFIX = '@kolisa/ventes/';

export async function dbGetBoutiques(): Promise<Boutique[]> {
  const raw = await AsyncStorage.getItem(KEY_BOUTIQUES);
  return raw ? JSON.parse(raw) : [];
}

export async function dbAddBoutique(b: Boutique): Promise<void> {
  const boutiques = await dbGetBoutiques();
  boutiques.push(b);
  await AsyncStorage.setItem(KEY_BOUTIQUES, JSON.stringify(boutiques));
}

export async function dbGetCurrentBoutiqueId(): Promise<string | null> {
  return await AsyncStorage.getItem(KEY_CURRENT_BOUTIQUE);
}

export async function dbSetCurrentBoutiqueId(id: string): Promise<void> {
  await AsyncStorage.setItem(KEY_CURRENT_BOUTIQUE, id);
}

export async function dbGetDevise(): Promise<Devise> {
  const raw = await AsyncStorage.getItem(KEY_DEVISE);
  return (raw === 'USD' || raw === 'CDF') ? raw : 'CDF';
}

export async function dbSetDevise(d: Devise): Promise<void> {
  await AsyncStorage.setItem(KEY_DEVISE, d);
}

export async function dbGetProduits(boutiqueId: string): Promise<Produit[]> {
  const raw = await AsyncStorage.getItem(KEY_PRODUITS_PREFIX + boutiqueId);
  return raw ? JSON.parse(raw) : [];
}

export async function dbSetProduits(produits: Produit[], boutiqueId: string): Promise<void> {
  await AsyncStorage.setItem(KEY_PRODUITS_PREFIX + boutiqueId, JSON.stringify(produits));
}

export async function dbAddProduit(p: Produit, boutiqueId: string): Promise<void> {
  const produits = await dbGetProduits(boutiqueId);
  produits.unshift(p);
  await dbSetProduits(produits, boutiqueId);
}

export async function dbUpdateProduit(id: string, patch: Partial<Produit>): Promise<void> {
  const boutiques = await dbGetBoutiques();
  for (const b of boutiques) {
    const produits = await dbGetProduits(b.id);
    const idx = produits.findIndex((x) => x.id === id);
    if (idx !== -1) {
      produits[idx] = { ...produits[idx], ...patch, id };
      await dbSetProduits(produits, b.id);
      return;
    }
  }
}

export async function dbDeleteProduit(id: string): Promise<void> {
  const boutiques = await dbGetBoutiques();
  for (const b of boutiques) {
    const produits = await dbGetProduits(b.id);
    const filtered = produits.filter((x) => x.id !== id);
    if (filtered.length !== produits.length) {
      await dbSetProduits(filtered, b.id);
      return;
    }
  }
}

export async function dbGetVentes(boutiqueId: string): Promise<Vente[]> {
  const raw = await AsyncStorage.getItem(KEY_VENTES_PREFIX + boutiqueId);
  if (!raw) return [];
  const rows = JSON.parse(raw);
  return rows.map((r: Vente & { credit?: number }) => ({ ...r, credit: r.credit === 1 }));
}

export async function dbSetVentes(ventes: Vente[], boutiqueId: string): Promise<void> {
  const serialized = ventes.map((v) => ({ ...v, credit: v.credit ? 1 : 0 }));
  await AsyncStorage.setItem(KEY_VENTES_PREFIX + boutiqueId, JSON.stringify(serialized));
}

export async function dbAddVente(v: Vente, boutiqueId: string): Promise<void> {
  const ventes = await dbGetVentes(boutiqueId);
  ventes.unshift(v);
  await dbSetVentes(ventes, boutiqueId);
}

export async function dbLoadAll(): Promise<{
  boutiques: Boutique[];
  currentBoutiqueId: string | null;
  produits: Produit[];
  ventes: Vente[];
  devise: Devise;
}> {
  const [boutiques, currentBoutiqueId, devise] = await Promise.all([
    dbGetBoutiques(),
    dbGetCurrentBoutiqueId(),
    dbGetDevise(),
  ]);
  const bid = currentBoutiqueId ?? boutiques[0]?.id ?? null;
  const [produits, ventes] = bid
    ? await Promise.all([dbGetProduits(bid), dbGetVentes(bid)])
    : [[], []];
  return { boutiques, currentBoutiqueId: bid, produits, ventes, devise };
}
