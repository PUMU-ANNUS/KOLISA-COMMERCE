import type { Produit } from '@/types';

const JOURS_AVANT_PEREMPTION = 7;

export interface AlerteStock {
  type: 'stock_faible';
  produit: Produit;
  message: string;
}

export interface AlertePeremption {
  type: 'peremption';
  produit: Produit;
  joursRestants: number;
  message: string;
}

export type Alerte = AlerteStock | AlertePeremption;

export function getAlertes(produits: Produit[]): Alerte[] {
  const now = new Date();
  const result: Alerte[] = [];

  for (const p of produits) {
    if (p.quantite <= p.seuilAlerte && p.quantite >= 0) {
      result.push({
        type: 'stock_faible',
        produit: p,
        message: `${p.nom}: ${p.quantite} restant(s)`,
      });
    }
    if (p.datePeremption) {
      const peremption = new Date(p.datePeremption);
      peremption.setHours(0, 0, 0, 0);
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const joursRestants = Math.ceil((peremption.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
      if (joursRestants <= JOURS_AVANT_PEREMPTION && joursRestants >= 0) {
        result.push({
          type: 'peremption',
          produit: p,
          joursRestants,
          message: `${p.nom}: expire dans ${joursRestants} jour(s)`,
        });
      }
    }
  }
  return result;
}
