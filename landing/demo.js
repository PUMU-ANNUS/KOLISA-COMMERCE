/**
 * Kolisa Commerce — Démo interactive
 * Données fictives, logique simplifiée
 */

const TAB_LABELS = {
  vente: { title: 'Vente', subtitle: 'Enregistrez vos ventes en quelques secondes' },
  stock: { title: 'Stock', subtitle: 'Gérez vos produits et quantités' },
  benefices: { title: 'Bénéfices', subtitle: 'Suivez vos revenus et marges' },
  alertes: { title: 'Alertes', subtitle: 'Stock faible et dates de péremption' },
  compte: { title: 'Compte', subtitle: 'Vos informations de connexion' },
};

// Mock produits (référence, modifiables via ventes)
let produits = [
  { id: '1', nom: 'Riz 1kg', prixAchat: 1200, prixVente: 1500, quantite: 45, seuilAlerte: 10, datePeremption: null },
  { id: '2', nom: 'Huile végétale', prixAchat: 3500, prixVente: 4200, quantite: 18, seuilAlerte: 5, datePeremption: null },
  { id: '3', nom: 'Savon', prixAchat: 500, prixVente: 700, quantite: 3, seuilAlerte: 5, datePeremption: '2025-03-15' },
  { id: '4', nom: 'Tomates', prixAchat: 800, prixVente: 1200, quantite: 25, seuilAlerte: 8, datePeremption: null },
  { id: '5', nom: 'Oignons', prixAchat: 600, prixVente: 900, quantite: 30, seuilAlerte: 10, datePeremption: null },
  { id: '6', nom: 'Farine 1kg', prixAchat: 1800, prixVente: 2200, quantite: 12, seuilAlerte: 5, datePeremption: '2025-04-20' },
];

// Ventes enregistrées (démo)
let ventes = [];

// État
let selectedProduitId = null;
let periode = 'jour';

function formatDate(s) {
  if (!s) return '—';
  const d = new Date(s);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function getAlertes() {
  const now = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const alertes = [];

  produits.forEach((p) => {
    if (p.quantite <= p.seuilAlerte && p.quantite > 0) {
      alertes.push({ type: 'stock_faible', produit: p, message: `${p.nom} : ${p.quantite} restant(s)` });
    }
    if (p.datePeremption) {
      const exp = new Date(p.datePeremption).getTime();
      const jours = Math.ceil((exp - now) / (24 * 60 * 60 * 1000));
      if (jours <= 7 && jours > 0) {
        alertes.push({ type: 'peremption', produit: p, joursRestants: jours, message: `${p.nom} expire dans ${jours} jour(s)` });
      }
    }
  });

  return alertes;
}

function filtrerVentesParPeriode(p) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const oneDay = 24 * 60 * 60 * 1000;

  return ventes.filter((v) => {
    const t = new Date(v.date).getTime();
    if (p === 'jour') return t >= today;
    if (p === 'semaine') return t >= today - 7 * oneDay;
    if (p === 'mois') return t >= today - 30 * oneDay;
    if (p === 'annee') return t >= today - 365 * oneDay;
    return true;
  });
}

function calculerResume(ventesFiltrees) {
  let totalRevenu = 0;
  let totalBenefice = 0;

  ventesFiltrees.forEach((v) => {
    totalRevenu += v.revenu;
    totalBenefice += v.benefice;
  });

  const marge = totalRevenu > 0 ? (totalBenefice / totalRevenu) * 100 : 0;
  return { totalRevenu, totalBenefice, marge, nbVentes: ventesFiltrees.length };
}

function enregistrerVente(produitId, quantite, credit) {
  const p = produits.find((x) => x.id === produitId);
  if (!p || p.quantite < quantite) return false;

  const revenu = p.prixVente * quantite;
  const benefice = (p.prixVente - p.prixAchat) * quantite;

  ventes.push({
    id: Date.now().toString(),
    produitId,
    produitNom: p.nom,
    quantite,
    revenu,
    benefice,
    date: new Date().toISOString(),
  });

  p.quantite -= quantite;
  return true;
}

// UI
function switchTab(tab) {
  document.querySelectorAll('.tab-panel').forEach((el) => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach((el) => el.classList.remove('active'));

  const panel = document.querySelector(`[data-tab="${tab}"]`);
  const btn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);

  if (panel) panel.classList.add('active');
  if (btn) btn.classList.add('active');

  const labels = TAB_LABELS[tab];
  if (labels) {
    const titleEl = document.querySelector('[data-tab-title]');
    const subEl = document.querySelector('[data-tab-subtitle]');
    if (titleEl) titleEl.textContent = labels.title;
    if (subEl) subEl.textContent = labels.subtitle;
  }

  if (tab === 'vente') renderVente();
  if (tab === 'stock') renderStock();
  if (tab === 'benefices') renderBenefices();
  if (tab === 'alertes') renderAlertes();
}

function renderVente() {
  const grid = document.getElementById('produitsGrid');
  const alertes = getAlertes();
  const idsAlerte = new Set(alertes.filter((a) => a.type === 'stock_faible').map((a) => a.produit.id));

  grid.innerHTML = produits.map((p) => {
    const alerte = idsAlerte.has(p.id);
    const selected = selectedProduitId === p.id;
    return `
      <div class="produit-card ${selected ? 'selected' : ''} ${alerte ? 'alerte' : ''}" data-id="${p.id}">
        <div class="nom">${p.nom}</div>
        <div class="prix">${p.prixVente} FC</div>
        <div class="qte">${p.quantite} en stock</div>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.produit-card').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.id;
      selectedProduitId = selectedProduitId === id ? null : id;
      document.getElementById('panelQte').value = 1;
      document.getElementById('panelCredit').classList.remove('checked');
      updatePanel();
      renderVente();
    });
  });

  updatePanel();
}

function updatePanel() {
  const panel = document.getElementById('ventePanel');
  const produit = selectedProduitId ? produits.find((p) => p.id === selectedProduitId) : null;

  if (!produit || produit.quantite === 0) {
    panel.classList.remove('open');
    selectedProduitId = null;
    return;
  }

  document.getElementById('panelNom').textContent = produit.nom;
  panel.classList.add('open');
}

function renderStock() {
  const list = document.getElementById('stockList');

  list.innerHTML = produits.map((p) => {
    const epuise = p.quantite === 0;
    const stockBas = !epuise && p.quantite <= p.seuilAlerte;
    const status = epuise ? 'epuise' : stockBas ? 'stock-bas' : 'en-stock';
    const label = epuise ? 'ÉPUISÉ' : stockBas ? 'STOCK BAS' : 'EN STOCK';
    const peremptionProche = p.datePeremption && new Date(p.datePeremption) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    return `
      <div class="stock-card ${status}">
        <div class="stock-card-top">
          <span class="nom">${p.nom}</span>
          <span class="status-badge ${status}">${label}</span>
        </div>
        <div class="qte">${p.quantite} unités</div>
        <div class="stock-card-row">
          <span>Achat: ${p.prixAchat} FC</span>
          <span>Vente: ${p.prixVente} FC</span>
        </div>
        <div class="stock-card-row">
          <span>Péremption: ${formatDate(p.datePeremption)}</span>
          ${peremptionProche ? '<span style="color: var(--stock-bas); font-weight:600">Bientôt périmé</span>' : ''}
        </div>
      </div>
    `;
  }).join('');
}

function renderBenefices() {
  const ventesFiltrees = filtrerVentesParPeriode(periode);
  const resume = calculerResume(ventesFiltrees);

  document.getElementById('statRevenu').textContent = `${Math.round(resume.totalRevenu).toLocaleString('fr-FR')} FC`;
  document.getElementById('statBenefice').textContent = `${Math.round(resume.totalBenefice).toLocaleString('fr-FR')} FC`;
  document.getElementById('statMarge').textContent = `${resume.marge.toFixed(1)} %`;
  document.getElementById('statNbVentes').textContent = String(resume.nbVentes);

  const byProduit = ventesFiltrees.reduce((acc, v) => {
    acc[v.produitNom] = (acc[v.produitNom] || 0) + v.benefice;
    return acc;
  }, {});

  const table = document.getElementById('benefTable');
  const entries = Object.entries(byProduit);

  if (entries.length === 0) {
    table.innerHTML = '<p class="empty-text">Aucune vente sur cette période.</p>';
  } else {
    table.innerHTML = entries.map(([nom, benef]) => `
      <div class="benef-row">
        <span class="nom">${nom}</span>
        <span class="val">${Math.round(benef).toLocaleString('fr-FR')} FC</span>
      </div>
    `).join('');
  }

  document.querySelectorAll('.periode-chip').forEach((el) => {
    el.classList.toggle('active', el.dataset.periode === periode);
  });
}

function renderAlertes() {
  const content = document.getElementById('alertesContent');
  const alertes = getAlertes();

  if (alertes.length === 0) {
    content.innerHTML = `
      <div class="alertes-empty">
        <div class="icon">🔔</div>
        <p>Aucune alerte pour le moment.</p>
      </div>
    `;
    return;
  }

  const stockFaible = alertes.filter((a) => a.type === 'stock_faible');
  const peremption = alertes.filter((a) => a.type === 'peremption');

  let html = '';
  if (stockFaible.length > 0) {
    html += `
      <div class="alert-section">
        <div class="alert-section-title">⚠️ Stock faible</div>
        ${stockFaible.map((a) => `
          <div class="alert-card">
            <div class="nom">${a.produit.nom}</div>
            <div class="detail">${a.produit.quantite} restant(s) — seuil: ${a.produit.seuilAlerte}</div>
          </div>
        `).join('')}
      </div>
    `;
  }
  if (peremption.length > 0) {
    html += `
      <div class="alert-section">
        <div class="alert-section-title">📅 Péremption proche</div>
        ${peremption.map((a) => `
          <div class="alert-card peremption">
            <div class="nom">${a.produit.nom}</div>
            <div class="detail">Expire dans ${a.joursRestants} jour(s)</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  content.innerHTML = html;
}

function validerVente() {
  const produit = produits.find((p) => p.id === selectedProduitId);
  if (!produit) return;

  const qteEl = document.getElementById('panelQte');
  const qte = parseInt(qteEl.value, 10) || 1;

  if (qte < 1 || produit.quantite < qte) return;

  enregistrerVente(selectedProduitId, qte, false);
  selectedProduitId = null;
  document.getElementById('ventePanel').classList.remove('open');
  renderVente();
  renderBenefices();
  renderAlertes();
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('.periode-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      periode = chip.dataset.periode;
      renderBenefices();
    });
  });

  document.getElementById('btnValider')?.addEventListener('click', validerVente);
  document.getElementById('btnCancel')?.addEventListener('click', () => {
    selectedProduitId = null;
    document.getElementById('ventePanel').classList.remove('open');
    renderVente();
  });

  document.getElementById('panelCredit')?.addEventListener('click', () => {
    document.getElementById('panelCredit').classList.toggle('checked');
  });

  switchTab('vente');
});
