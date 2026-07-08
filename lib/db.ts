/**
 * Base de données SQLite pour Kolisa Commerce (RDC).
 * Persistance locale 100% hors ligne.
 */
import type { Boutique, Devise, Employe, Produit, Vente } from '@/types';
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'kolisa';

let db: SQLite.SQLiteDatabase | null = null;
let openPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  if (openPromise) return openPromise;
  openPromise = (async () => {
    try {
      const database = await SQLite.openDatabaseAsync(DB_NAME);
      await initTables(database);
      await runMigrations(database);
      db = database;
      return database;
    } catch (e) {
      db = null;
      openPromise = null;
      throw e;
    }
  })();
  return openPromise;
}

async function initTables(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS boutiques (
      id TEXT PRIMARY KEY NOT NULL,
      nom TEXT NOT NULL,
      motDePasseHash TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS produits (
      id TEXT PRIMARY KEY NOT NULL,
      boutiqueId TEXT NOT NULL,
      nom TEXT NOT NULL,
      prixAchat REAL NOT NULL,
      prixVente REAL NOT NULL,
      quantite INTEGER NOT NULL,
      seuilAlerte INTEGER NOT NULL,
      datePeremption TEXT,
      unite TEXT,
      modeVente TEXT,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ventes (
      id TEXT PRIMARY KEY NOT NULL,
      boutiqueId TEXT NOT NULL,
      produitId TEXT NOT NULL,
      produitNom TEXT NOT NULL,
      quantite INTEGER NOT NULL,
      prixUnitaire REAL NOT NULL,
      prixAchatUnitaire REAL NOT NULL,
      total REAL NOT NULL,
      benefice REAL NOT NULL,
      date TEXT NOT NULL,
      credit INTEGER NOT NULL DEFAULT 0,
      vendeurNom TEXT
    );

    CREATE TABLE IF NOT EXISTS employes (
      id TEXT PRIMARY KEY NOT NULL,
      boutiqueId TEXT NOT NULL,
      nom TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
}

/** Migration : ajouter boutiqueId si ancienne base (literal SQL pour éviter NullPointer sur Android) */
async function runMigrations(database: SQLite.SQLiteDatabase): Promise<void> {
  try {
    const prodInfo = await database.getAllAsync<{ name: string }>("PRAGMA table_info(produits)");
    const hasBoutiqueIdProd = prodInfo?.some((c) => c.name === 'boutiqueId');
    if (!hasBoutiqueIdProd) {
      await database.execAsync("ALTER TABLE produits ADD COLUMN boutiqueId TEXT DEFAULT 'default'");
      await database.runAsync("UPDATE produits SET boutiqueId = 'default' WHERE boutiqueId IS NULL");
      await database.execAsync("INSERT OR IGNORE INTO boutiques (id, nom, motDePasseHash, createdAt) VALUES ('default', 'Ma boutique', NULL, datetime('now'))");
      await database.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('currentBoutiqueId', 'default')");
    }
  } catch (_) {}

  try {
    const ventInfo = await database.getAllAsync<{ name: string }>("PRAGMA table_info(ventes)");
    const hasBoutiqueIdVent = ventInfo?.some((c) => c.name === 'boutiqueId');
    if (!hasBoutiqueIdVent) {
      await database.execAsync("ALTER TABLE ventes ADD COLUMN boutiqueId TEXT DEFAULT 'default'");
      await database.runAsync("UPDATE ventes SET boutiqueId = 'default' WHERE boutiqueId IS NULL");
    }
    const hasVendeurNom = ventInfo?.some((c) => c.name === 'vendeurNom');
    if (!hasVendeurNom) {
      await database.execAsync("ALTER TABLE ventes ADD COLUMN vendeurNom TEXT");
    }
    const hasUniteVent = ventInfo?.some((c) => c.name === 'unite');
    if (!hasUniteVent) {
      await database.execAsync("ALTER TABLE ventes ADD COLUMN unite TEXT");
    }
  } catch (_) {}

  try {
    const prodInfo2 = await database.getAllAsync<{ name: string }>("PRAGMA table_info(produits)");
    const hasUnite = prodInfo2?.some((c) => c.name === 'unite');
    if (!hasUnite) {
      await database.execAsync("ALTER TABLE produits ADD COLUMN unite TEXT");
    }
    const hasModeVente = prodInfo2?.some((c) => c.name === 'modeVente');
    if (!hasModeVente) {
      await database.execAsync("ALTER TABLE produits ADD COLUMN modeVente TEXT");
    }
  } catch (_) {}

  try {
    await database.execAsync(`
      CREATE TABLE IF NOT EXISTS employes (
        id TEXT PRIMARY KEY NOT NULL,
        boutiqueId TEXT NOT NULL,
        nom TEXT NOT NULL
      );
    `);
  } catch (_) {}
}

// --- Boutiques ---
export async function dbGetBoutiques(): Promise<Boutique[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<Boutique>('SELECT * FROM boutiques ORDER BY createdAt ASC');
  return rows;
}

export async function dbAddBoutique(b: Boutique): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    'INSERT INTO boutiques (id, nom, motDePasseHash, createdAt) VALUES (?, ?, ?, ?)',
    b.id, b.nom, b.motDePasseHash ?? null, b.createdAt
  );
}

export async function dbGetCurrentBoutiqueId(): Promise<string | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = 'currentBoutiqueId'");
  const v = row?.value ?? '';
  return v === '' ? null : v;
}

export async function dbSetCurrentBoutiqueId(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('currentBoutiqueId', ?)", id);
}

export type ThemeMode = 'light' | 'dark';

export async function dbGetTheme(): Promise<ThemeMode> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = 'theme'");
  return row?.value === 'light' ? 'light' : 'dark';
}

export async function dbSetTheme(theme: ThemeMode): Promise<void> {
  const database = await getDb();
  await database.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('theme', ?)", theme);
}

export async function dbSetDevise(d: Devise): Promise<void> {
  const database = await getDb();
  await database.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('devise', ?)", d);
}

export async function dbGetDevise(): Promise<Devise> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = 'devise'");
  // Anciennes bases pouvaient stocker 'USD' — on force maintenant CDF uniquement
  return row?.value === 'CDF' ? 'CDF' as Devise : 'CDF';
}

// --- Produits (par boutique) ---
export async function dbGetProduits(boutiqueId: string): Promise<Produit[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<Produit & { boutiqueId: string; modeVente: string | null }>(
    'SELECT id, nom, prixAchat, prixVente, quantite, seuilAlerte, datePeremption, unite, modeVente, createdAt FROM produits WHERE boutiqueId = ? ORDER BY createdAt DESC',
    boutiqueId
  );
  return rows.map(({ boutiqueId: _, modeVente: mv, ...r }) => {
    const unite = r.unite && r.unite.trim() !== '' ? r.unite : undefined;
    const modeVente = (mv === 'quantite' || mv === 'unite' || mv === 'les_deux') ? mv : (unite ? 'unite' as const : 'quantite' as const);
    return { ...r, datePeremption: r.datePeremption ?? undefined, unite, modeVente };
  });
}

export async function dbAddProduit(p: Produit, boutiqueId: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    'INSERT INTO produits (id, boutiqueId, nom, prixAchat, prixVente, quantite, seuilAlerte, datePeremption, unite, modeVente, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    p.id, boutiqueId, p.nom, p.prixAchat, p.prixVente, p.quantite, p.seuilAlerte, p.datePeremption ?? null, p.unite ?? null, p.modeVente ?? null, p.createdAt
  );
}

export async function dbUpdateProduit(id: string, patch: Partial<Produit>): Promise<void> {
  const database = await getDb();
  const row = await database.getFirstAsync<Produit & { boutiqueId?: string; modeVente?: string | null }>('SELECT * FROM produits WHERE id = ?', id);
  if (!row) return;
  const updated = { ...row, ...patch, id } as Produit & { boutiqueId?: string };
  await database.runAsync(
    'UPDATE produits SET nom = ?, prixAchat = ?, prixVente = ?, quantite = ?, seuilAlerte = ?, datePeremption = ?, unite = ?, modeVente = ?, createdAt = ? WHERE id = ?',
    updated.nom, updated.prixAchat, updated.prixVente, updated.quantite, updated.seuilAlerte, updated.datePeremption ?? null, updated.unite ?? null, updated.modeVente ?? null, updated.createdAt, id
  );
}

export async function dbDeleteProduit(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM produits WHERE id = ?', id);
}

export async function dbSetProduits(produits: Produit[], boutiqueId: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM produits WHERE boutiqueId = ?', boutiqueId);
  for (const p of produits) {
    await database.runAsync(
      'INSERT INTO produits (id, boutiqueId, nom, prixAchat, prixVente, quantite, seuilAlerte, datePeremption, unite, modeVente, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      p.id, boutiqueId, p.nom, p.prixAchat, p.prixVente, p.quantite, p.seuilAlerte, p.datePeremption ?? null, p.unite ?? null, p.modeVente ?? null, p.createdAt
    );
  }
}

// --- Employés (par boutique) ---
export async function dbGetEmployes(boutiqueId: string): Promise<Employe[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<Employe>(
    'SELECT id, boutiqueId, nom FROM employes WHERE boutiqueId = ? ORDER BY nom ASC',
    boutiqueId
  );
  return rows ?? [];
}

export async function dbAddEmploye(e: Employe): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    'INSERT INTO employes (id, boutiqueId, nom) VALUES (?, ?, ?)',
    e.id, e.boutiqueId, e.nom
  );
}

export async function dbDeleteEmploye(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM employes WHERE id = ?', id);
}

// --- Ventes (par boutique) ---
export async function dbGetVentes(boutiqueId: string): Promise<Vente[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<Vente & { credit: number; vendeurNom: string | null; unite: string | null }>(
    'SELECT id, produitId, produitNom, quantite, prixUnitaire, prixAchatUnitaire, total, benefice, date, credit, vendeurNom, unite FROM ventes WHERE boutiqueId = ? ORDER BY date DESC',
    boutiqueId
  );
  return (rows ?? []).map(({ credit, vendeurNom, unite, ...r }) => ({
    ...r,
    credit: credit === 1,
    vendeurNom: vendeurNom && vendeurNom.trim() !== '' ? vendeurNom : undefined,
    unite: unite && unite.trim() !== '' ? unite : undefined,
  }));
}

export async function dbAddVente(v: Vente, boutiqueId: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    'INSERT INTO ventes (id, boutiqueId, produitId, produitNom, quantite, prixUnitaire, prixAchatUnitaire, total, benefice, date, credit, vendeurNom, unite) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    v.id, boutiqueId, v.produitId, v.produitNom, v.quantite, v.prixUnitaire, v.prixAchatUnitaire, v.total, v.benefice, v.date, v.credit ? 1 : 0, v.vendeurNom ?? null, v.unite ?? null
  );
}

export async function dbSetVentes(ventes: Vente[], boutiqueId: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM ventes WHERE boutiqueId = ?', boutiqueId);
  for (const v of ventes) {
    await database.runAsync(
      'INSERT INTO ventes (id, boutiqueId, produitId, produitNom, quantite, prixUnitaire, prixAchatUnitaire, total, benefice, date, credit, vendeurNom, unite) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      v.id, boutiqueId, v.produitId, v.produitNom, v.quantite, v.prixUnitaire, v.prixAchatUnitaire, v.total, v.benefice, v.date, v.credit ? 1 : 0, v.vendeurNom ?? null, v.unite ?? null
    );
  }
}

// --- Chargement initial (séquentiel pour éviter NullPointer sur Android) ---
export async function dbLoadAll(): Promise<{
  boutiques: Boutique[];
  currentBoutiqueId: string | null;
  produits: Produit[];
  ventes: Vente[];
  employes: Employe[];
  devise: Devise;
  theme: ThemeMode;
}> {
  try {
    const boutiques = await dbGetBoutiques();
    const currentBoutiqueId = await dbGetCurrentBoutiqueId();
    const devise = await dbGetDevise();
    const theme = await dbGetTheme();
    const bid = currentBoutiqueId && currentBoutiqueId.length > 0 ? currentBoutiqueId : null;
    if (!bid || typeof bid !== 'string') {
      return { boutiques: boutiques ?? [], currentBoutiqueId: null, produits: [], ventes: [], employes: [], devise: devise ?? 'CDF', theme };
    }
    const [produits, ventes, employes] = await Promise.all([
      dbGetProduits(bid),
      dbGetVentes(bid),
      dbGetEmployes(bid),
    ]);
    return {
      boutiques: boutiques ?? [],
      currentBoutiqueId: bid,
      produits: produits ?? [],
      ventes: ventes ?? [],
      employes: employes ?? [],
      devise: devise ?? 'CDF',
      theme,
    };
  } catch {
    return { boutiques: [], currentBoutiqueId: null, produits: [], ventes: [], employes: [], devise: 'CDF', theme: 'dark' };
  }
}
