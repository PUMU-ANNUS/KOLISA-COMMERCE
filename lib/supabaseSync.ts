/**
 * Sync Supabase ↔ app (produits, ventes, employés).
 * Utilisé quand l'utilisateur est connecté en ligne (propriétaire ou employé).
 */
import type { Boutique, Employe, Produit, Vente } from '@/types';
import { supabase } from './supabase';
import type { BoutiqueRow, EmployeRow, ProduitRow, VenteRow } from './supabase';

function rowToProduit(r: ProduitRow): Produit {
  const unite = r.unite && r.unite.trim() !== '' ? r.unite : undefined;
  const modeVente: Produit['modeVente'] = r.mode_vente === 'les_deux'
    ? 'les_deux'
    : r.mode_vente === 'unite'
      ? 'unite'
      : r.mode_vente === 'quantite'
        ? 'quantite'
        : unite
          ? 'unite'
          : 'quantite';
  return {
    id: r.id,
    nom: r.nom,
    prixAchat: r.prix_achat,
    prixVente: r.prix_vente,
    quantite: r.quantite,
    seuilAlerte: r.seuil_alerte,
    datePeremption: r.date_peremption ?? undefined,
    unite,
    modeVente,
    createdAt: r.created_at,
  };
}

function rowToVente(r: VenteRow): Vente {
  return {
    id: r.id,
    produitId: r.produit_id,
    produitNom: r.produit_nom,
    quantite: r.quantite,
    prixUnitaire: r.prix_unitaire,
    prixAchatUnitaire: r.prix_achat_unitaire,
    total: r.total,
    benefice: r.benefice,
    date: r.date,
    credit: r.credit,
    vendeurNom: r.vendeur_nom ?? undefined,
    unite: r.unite ?? undefined,
  };
}

function rowToEmploye(r: EmployeRow): Employe {
  return { id: r.id, boutiqueId: r.boutique_id, nom: r.nom };
}

export async function fetchBoutiqueAndData(boutiqueId: string): Promise<{
  boutique: Boutique;
  produits: Produit[];
  ventes: Vente[];
  employes: Employe[];
}> {
  if (!supabase) throw new Error('Supabase non configuré');

  const [boutiqueRes, produitsRes, ventesRes, employesRes] = await Promise.all([
    supabase.from('boutiques').select('id, nom, created_at').eq('id', boutiqueId).single(),
    supabase.from('produits').select('*').eq('boutique_id', boutiqueId).order('created_at', { ascending: false }),
    supabase.from('ventes').select('*').eq('boutique_id', boutiqueId).order('date', { ascending: false }),
    supabase.from('employes').select('*').eq('boutique_id', boutiqueId).order('nom'),
  ]);

  if (boutiqueRes.error || !boutiqueRes.data) throw new Error(boutiqueRes.error?.message ?? 'Boutique introuvable');
  const b = boutiqueRes.data as BoutiqueRow;
  const boutique: Boutique = { id: b.id, nom: b.nom, createdAt: b.created_at };

  const produits = (produitsRes.data ?? []).map((r) => rowToProduit(r as ProduitRow));
  const ventes = (ventesRes.data ?? []).map((r) => rowToVente(r as VenteRow));
  const employes = (employesRes.data ?? []).map((r) => rowToEmploye(r as EmployeRow));

  return { boutique, produits, ventes, employes };
}

export async function pushProduit(boutiqueId: string, p: Produit): Promise<void> {
  if (!supabase) return;
  await supabase.from('produits').upsert(
    {
      id: p.id,
      boutique_id: boutiqueId,
      nom: p.nom,
      prix_achat: p.prixAchat,
      prix_vente: p.prixVente,
      quantite: p.quantite,
      seuil_alerte: p.seuilAlerte,
      date_peremption: p.datePeremption ?? null,
      unite: p.unite ?? null,
      mode_vente: p.modeVente ?? null,
      created_at: p.createdAt,
    },
    { onConflict: 'id,boutique_id' }
  );
}

export async function pushVente(boutiqueId: string, v: Vente): Promise<void> {
  if (!supabase) return;
  await supabase.from('ventes').insert({
    id: v.id,
    boutique_id: boutiqueId,
    produit_id: v.produitId,
    produit_nom: v.produitNom,
    quantite: v.quantite,
    prix_unitaire: v.prixUnitaire,
    prix_achat_unitaire: v.prixAchatUnitaire,
    total: v.total,
    benefice: v.benefice,
    date: v.date,
    credit: v.credit ?? false,
    vendeur_nom: v.vendeurNom ?? null,
    unite: v.unite ?? null,
  });
}

export async function pushEmploye(e: Employe): Promise<void> {
  if (!supabase) return;
  await supabase.from('employes').insert({
    id: e.id,
    boutique_id: e.boutiqueId,
    nom: e.nom,
  });
}

export async function deleteEmployeCloud(id: string): Promise<void> {
  if (!supabase) return;
  await supabase.from('employes').delete().eq('id', id);
}

export async function updateProduitStockCloud(boutiqueId: string, produitId: string, quantite: number): Promise<void> {
  if (!supabase) return;
  await supabase.from('produits').update({ quantite }).eq('boutique_id', boutiqueId).eq('id', produitId);
}

/** Génère un mot de passe aléatoire (8 caractères alphanumériques). */
function generateInvitePassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export type InviteResult = { code: string; password: string };

export async function createInviteCode(boutiqueId: string, expiresInDays = 7): Promise<InviteResult> {
  if (!supabase) throw new Error('Supabase non configuré');
  const code = Math.random().toString(36).slice(2, 10).toUpperCase();
  const invitePassword = generateInvitePassword();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);
  const { error } = await supabase.from('invite_codes').insert({
    code,
    boutique_id: boutiqueId,
    expires_at: expiresAt.toISOString(),
    invite_password: invitePassword,
  });
  if (error) throw new Error(error.message);
  return { code, password: invitePassword };
}

export async function getBoutiqueIdFromInviteCode(code: string): Promise<string | null> {
  const invite = await getInviteByCode(code);
  return invite?.boutiqueId ?? null;
}

export type InviteByCodeResult = { boutiqueId: string; invitePassword: string | null };

/** Récupère une invitation par code (pour vérifier le mot de passe à la jointure). */
export async function getInviteByCode(code: string): Promise<InviteByCodeResult | null> {
  if (!supabase) return null;
  const trimmed = code.trim().toUpperCase();
  const { data, error } = await supabase
    .from('invite_codes')
    .select('boutique_id, invite_password')
    .eq('code', trimmed)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();
  if (error || !data) return null;
  return {
    boutiqueId: data.boutique_id,
    invitePassword: data.invite_password ?? null,
  };
}
