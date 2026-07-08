import type { Devise } from '@/types';

export function convertToDisplay(value: number, devise: Devise): { value: number; symbole: string } {
  // Devise unique : Franc congolais (CDF)
  return { value, symbole: 'FC' };
}

export function formatMontant(value: number, devise: Devise): string {
  const { value: displayValue, symbole } = convertToDisplay(value, devise);
  return `${Math.round(displayValue).toLocaleString('fr-FR')} ${symbole}`;
}
