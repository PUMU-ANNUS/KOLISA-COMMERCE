/**
 * Export des rapports Bénéfices en PDF et Excel (suivi à distance).
 */
import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as XLSX from 'xlsx';
import type { Vente } from '@/types';
import type { Devise } from '@/types';
import type { Periode } from '@/lib/benefices';
import { calculerResume } from '@/lib/benefices';
import { formatMontant } from '@/lib/currency';

export type ExportData = {
  periode: Periode;
  periodeLabel: string;
  ventes: Vente[];
  nomBoutique?: string;
  devise?: Devise;
};

function getByProduct(ventes: Vente[]): Record<string, number> {
  return ventes.reduce<Record<string, number>>((acc, v) => {
    acc[v.produitNom] = (acc[v.produitNom] || 0) + v.benefice;
    return acc;
  }, {});
}

function buildHtml(data: ExportData): string {
  const resume = calculerResume(data.ventes);
  const byProduct = getByProduct(data.ventes);
  const dev = data.devise ?? 'CDF';
  const rows = Object.entries(byProduct)
    .map(([nom, b]) => `<tr><td>${escapeHtml(nom)}</td><td>${formatMontant(b, dev)}</td></tr>`)
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Rapport Kolisa Commerce</title>
  <style>
    body { font-family: sans-serif; padding: 20px; color: #333; }
    h1 { font-size: 20px; }
    h2 { font-size: 16px; margin-top: 20px; }
    table { border-collapse: collapse; width: 100%; margin-top: 8px; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
    th { background: #1e1e8a; color: #fff; }
    .meta { color: #666; font-size: 14px; margin-bottom: 20px; }
  </style>
</head>
<body>
  <h1>Rapport Kolisa Commerce — Suivi à distance</h1>
  <p class="meta">Généré le ${new Date().toLocaleString('fr-FR')}</p>
  ${data.nomBoutique ? `<p class="meta">Boutique: ${escapeHtml(data.nomBoutique)}</p>` : ''}
  <p class="meta">Période: ${escapeHtml(data.periodeLabel)}</p>

  <h2>Résumé</h2>
  <p>Revenu: ${formatMontant(resume.totalRevenu, dev)}</p>
  <p>Bénéfice: ${formatMontant(resume.totalBenefice, dev)}</p>
  <p>Marge: ${resume.margePercent.toFixed(1)} %</p>
  <p>Nombre de ventes: ${resume.nbVentes}</p>

  <h2>Bénéfice par produit</h2>
  <table>
    <thead><tr><th>Produit</th><th>Bénéfice</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="2">Aucune vente</td></tr>'}</tbody>
  </table>
</body>
</html>
  `.trim();
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function exportToPdf(data: ExportData): Promise<{ success: boolean; error?: string }> {
  try {
    const html = buildHtml(data);
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Exporter le rapport PDF',
      });
    }
    return { success: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { success: false, error: message };
  }
}

export async function exportToExcel(data: ExportData): Promise<{ success: boolean; error?: string }> {
  try {
    const resume = calculerResume(data.ventes);
    const byProduct = getByProduct(data.ventes);
    const dev = data.devise ?? 'CDF';

    const wb = XLSX.utils.book_new();

    const summaryData = [
      ['Rapport Kolisa Commerce — Suivi à distance'],
      ['Généré le', new Date().toLocaleString('fr-FR')],
      data.nomBoutique ? ['Boutique', data.nomBoutique] : [],
      ['Période', data.periodeLabel],
      [],
      ['Résumé'],
      ['Revenu', formatMontant(resume.totalRevenu, dev)],
      ['Bénéfice', formatMontant(resume.totalBenefice, dev)],
      ['Marge (%)', resume.margePercent.toFixed(1)],
      ['Nombre de ventes', resume.nbVentes],
    ].filter((row) => row.length > 0) as (string | number)[][];

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Résumé');

    const productRows: (string | number)[][] = [['Produit', 'Bénéfice']];
    Object.entries(byProduct).forEach(([nom, b]) => productRows.push([nom, formatMontant(b, dev)]));
    const wsProducts = XLSX.utils.aoa_to_sheet(productRows);
    XLSX.utils.book_append_sheet(wb, wsProducts, 'Bénéfices par produit');

    const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    const filename = `rapport_kolisa_${data.periode}_${Date.now()}.xlsx`;
    const path = `${FileSystem.cacheDirectory}${filename}`;
    await FileSystem.writeAsStringAsync(path, wbout, { encoding: FileSystem.EncodingType.Base64 });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(path, {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Exporter le rapport Excel',
      });
    }
    return { success: true };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { success: false, error: message };
  }
}
