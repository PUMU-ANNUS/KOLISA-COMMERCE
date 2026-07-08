import type { Vente } from '@/types';

export type Periode = 'jour' | 'semaine' | 'mois' | 'annee';

function isInPeriod(dateStr: string, period: Periode, ref = new Date()): boolean {
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const m = d.getMonth();
  const day = d.getDate();
  const ry = ref.getFullYear();
  const rm = ref.getMonth();
  const rday = ref.getDate();

  if (period === 'jour') {
    return y === ry && m === rm && day === rday;
  }
  if (period === 'semaine') {
    const start = new Date(ref);
    start.setDate(rday - start.getDay());
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    return d >= start && d <= end;
  }
  if (period === 'mois') {
    return y === ry && m === rm;
  }
  return y === ry;
}

export function filtrerVentesParPeriode(ventes: Vente[], periode: Periode, ref?: Date): Vente[] {
  return ventes.filter((v) => isInPeriod(v.date, periode, ref));
}

export function calculerResume(ventes: Vente[]) {
  const totalRevenu = ventes.reduce((s, v) => s + v.total, 0);
  const totalBenefice = ventes.reduce((s, v) => s + v.benefice, 0);
  const margePercent = totalRevenu > 0 ? (totalBenefice / totalRevenu) * 100 : 0;
  return {
    totalVentes: ventes.length,
    totalRevenu,
    totalBenefice,
    margePercent,
    nbVentes: ventes.length,
  };
}
