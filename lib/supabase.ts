/**
 * Client Supabase pour Kolisa Commerce — connexion multi-appareils.
 * Si l'URL Supabase n'est pas définie (.env ou app.config extra), l'app reste 100 % locale.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const extra = Constants.expoConfig?.extra ?? {};
const url = extra.supabaseUrl ?? process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const anonKey = extra.supabaseAnonKey ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isCloudEnabled = Boolean(url && anonKey);

export const supabase = isCloudEnabled
  ? createClient(url, anonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : (null as ReturnType<typeof createClient> | null);

export type Profile = { id: string; boutique_id: string; role: 'owner' | 'employee' };
export type BoutiqueRow = { id: string; nom: string; created_at: string };
export type ProduitRow = {
  id: string;
  boutique_id: string;
  nom: string;
  prix_achat: number;
  prix_vente: number;
  quantite: number;
  seuil_alerte: number;
  date_peremption: string | null;
  unite: string | null;
  mode_vente?: string | null;
  created_at: string;
};
export type VenteRow = {
  id: string;
  boutique_id: string;
  produit_id: string;
  produit_nom: string;
  quantite: number;
  prix_unitaire: number;
  prix_achat_unitaire: number;
  total: number;
  benefice: number;
  date: string;
  credit: boolean;
  vendeur_nom: string | null;
  unite: string | null;
};
export type EmployeRow = { id: string; boutique_id: string; nom: string };
