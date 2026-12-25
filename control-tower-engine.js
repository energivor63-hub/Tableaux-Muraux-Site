import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { spawn, spawnSync } from 'child_process';
import { GoogleGenAI } from '@google/genai';
// 💰 Formules tarifaires : UNE implémentation Node (miroir navigateur prix.js).
import {
  calculerPrix as calculerPrixTarifs,
  prixReference as prixReferenceFormule,
  validerGrille as validerGrilleTarifs,
  normaliserMatiere as normaliserMatiereFormule,
  normaliserMontage as normaliserMontageFormule,
  lirePromotion as lirePromotionFormule,
  appliquerRemise as appliquerRemiseFormule,
  FORMAT_PLANCHER,
  formatPlancherPourOrientation,
  prixPlancherOrientation
} from '../registre/formules_tarifs.mjs';
// 📚 Listes runtime : montages autorisés dérivés de contenu.js (zéro liste en dur).
import { analyserCatalogue } from './catalogue-meta-runtime.mjs';
// ♻️ Remap d'insertion : ordre DESCENDANT (queue → tête), testé par le banc.
import { decalerImagesInsert } from './insertion-remap.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ═════════════════════════════════════════════════════════════════════════════
// 📁 ARCHITECTURE À DEUX NIVEAUX : RACINE ET SOUS-DOSSIER site-web
// ═════════════════════════════════════════════════════════════════════════════
const isInsideSiteWeb = path.basename(__dirname).toLowerCase() === 'site-web' ||
  fs.existsSync(path.resolve(__dirname, '../ajouter_produit_auto.py')) ||
  fs.existsSync(path.resolve(__dirname, '../tour-de-controle.html'));

export const ROOT_DIR = isInsideSiteWeb ? path.resolve(__dirname, '..') : __dirname;
export const SITE_DIR = isInsideSiteWeb ? __dirname : (fs.existsSync(path.join(__dirname, 'site-web')) ? path.join(__dirname, 'site-web') : __dirname);

// 🔑 Lecture du fichier .env à la RACINE du projet (C:\...\TableauxMuraux_Site\.env)
// P2a audit 24/09 (D4) : surchargeable via ENV_PATH (défaut = réel en prod,
// TEMP en tests — le serveur spawné par les suites lit alors le .env de test).
export const ROOT_ENV_FILE = process.env.ENV_PATH || path.join(ROOT_DIR, '.env');
if (fs.existsSync(ROOT_ENV_FILE)) {
  dotenv.config({ path: ROOT_ENV_FILE });
} else {
  dotenv.config();
}

// Chemins des fichiers et répertoires stratégiques
export const TOUR_HTML_FILE = fs.existsSync(path.join(ROOT_DIR, 'tour-de-controle.html'))
  ? path.join(ROOT_DIR, 'tour-de-controle.html')
  : path.join(__dirname, 'tour-de-controle.html');

export const FICHE_TXT = path.join(ROOT_DIR, 'ajouter_produit_auto.txt');
export const PYTHON_SCRIPT = path.join(ROOT_DIR, 'ajouter_produit_auto.py');

export const IMAGES_DIR = path.join(SITE_DIR, 'images');
export const CONTENU_JS = path.join(SITE_DIR, 'contenu.js');
// 🎬 VIDÉOS LOCALES (dossier RACINE, hors dépôt Git — .gitignore) : les MP4
// suivent la même numérotation produit-N que les images (mission vidéos 10/2026).
export const VIDEOS_DIR = path.join(ROOT_DIR, 'videos');
// 📝 Journal des décalages vidéo (hors repo — registre/journaux/ est .gitignore).
export const VIDEO_SHIFTS_LOG = path.join(ROOT_DIR, 'registre', 'journaux', 'video-shifts.log');
// 📄 Méta-données de la maquette en attente (nom d'origine déposé + mode détecté + analyse IA cachée)
export const PENDING_META_FILE = path.join(IMAGES_DIR, '_pending-meta.json');
// 🗂️ Staging des maquettes de remplacement : l'image vivante images/produit-N.* n'est JAMAIS
// touchée avant « Déployer ». Le fichier déposé passe d'abord par _staging/produit-N.<ext>.
export const STAGING_DIR = path.join(IMAGES_DIR, '_staging');
export const BACKUPS_DIR = path.join(ROOT_DIR, 'sauvegardes');
export const JOURNAL_JSON = path.join(ROOT_DIR, 'journal_integrations.json');
export const JOURNAL_TXT = path.join(ROOT_DIR, 'journal_integrations.txt');

// Garantir l'existence des répertoires vitaux
if (!fs.existsSync(BACKUPS_DIR)) {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
}
if (!fs.existsSync(IMAGES_DIR)) {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
}
if (!fs.existsSync(STAGING_DIR)) {
  fs.mkdirSync(STAGING_DIR, { recursive: true });
}

// Taxonomies officielles : DÉRIVÉES de contenu.js à l'exécution (D3).
export function categoriesAutorisees() {
  return analyserCatalogue(getCurrentCatalog()).types.map((t) => t.id);
}
export function stylesAutorises() {
  return analyserCatalogue(getCurrentCatalog()).groupes.style.map((s) => s.id);
}
export function environnementsAutorises() {
  return analyserCatalogue(getCurrentCatalog()).groupes.env.map((e) => e.id);
}
// Matériaux autorisés : DÉRIVÉS de tarifs.supports (zéro liste en dur).
export function materiauxAutorises() {
  return lireTarifs().supports.map((support) => support.label);
}
// ⚠️ ALLOWED_MONTAGES supprimé (dette P1) : les montages autorisés sont
// dérivés à l'exécution depuis contenu.js via catalogue-meta.js.

// ⚙️ Paramètres Groq Vision
export const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
// 🧠 Modèle vision Groq surchargeable depuis le .env (GROQ_VISION_MODEL=...) :
// bascule de modèle SANS toucher au code (défaut : qwen/qwen3.6-27b).
export const GROQ_VISION_MODEL = process.env.GROQ_VISION_MODEL || 'qwen/qwen3.6-27b';
export const GROQ_TIMEOUT_MS = 180000; // Timeout 3 minutes par tentative
export const GROQ_MAX_RETRIES = 3;      // 3 tentatives normales maximum
// 🛑 Garde-fou OTPM Groq (tier gratuit : limite 1000 OUTPUT tokens/minute) :
// sans max_tokens, Groq réservait 1689 tokens de sortie → rejet 429 systématique.
// On plafonne la sortie à 950 tokens + schéma compact (≈ 700 tokens réels) et on
// traite le 429 par un backoff dédié d'une fenêtre OTPM (65 s).
export const GROQ_MAX_TOKENS = 950;        // ≤ 950 : sous le plafond OTPM (1000/min)
export const GROQ_RATE_LIMIT_RETRIES = 2;  // 2 tentatives supplémentaires dédiées au 429
export const GROQ_RATE_LIMIT_DELAY_MS = Number(process.env.GROQ_RATE_LIMIT_DELAY_MS) || 65000; // fenêtre OTPM ≈ 1 min
export const GROQ_RATE_LIMIT_TOAST = 'quota Groq : nouvelle tentative dans ~1 min'; // message toast clair
export const GROQ_RETRY_DELAY_MS = Number(process.env.GROQ_RETRY_DELAY_MS) || 15000; // Pause de 15s entre essais normaux
// 🧠 Mode thinking des modèles qwen : le raisonnement interne consomme le budget
// max_tokens → génération vide → 400 json_validate_failed (failed_generation:"").
// La directive « /no_think » est ajoutée EN FIN du prompt utilisateur (qwen only).
export const GROQ_NO_THINK = '\n/no_think';
export const GROQ_JSON_RETRIES_MAX = 1; // UN seul retry IMMÉDIAT pour 400 json_validate_failed (pas 3×15 s : chaque tentative consomme l'OTPM)
export const GROQ_COMPACT_REMINDER = '\nRAPPEL DE COMPACITÉ (après échec de validation JSON) : réponds UNIQUEMENT avec l\'objet JSON compact du schéma ci-dessus (clés courtes nom/desc/cat/type/style/env/orient/coul/amb/mat/mont/trip/fallback), "desc" en 2 phrases maximum, "coul" en 3 à 4 teintes, AUCUN texte hors du JSON.';

/**
 * Récupère la clé API configurée (GROQ_API_KEY prioritaire)
 */
export function getApiKey() {
  const key = process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY;
  return key && key.trim().length > 5 ? key.trim() : null;
}

/**
 * Vérifie si la clé API est configurée dans le .env racine
 */
export function hasApiKeyConfigured() {
  return Boolean(getApiKey());
}

/**
 * Détecte si une maquette `produit-0` (ou staging) est présente
 */
export function detectPendingMockup() {
  const possibleNames = [
    'produit-0.jpg', 'produit-0.jpeg', 'produit-0.png', 'produit-0.webp',
    'produit-0-staging.jpg', 'produit-0-staging.jpeg', 'produit-0-staging.png', 'produit-0-staging.webp'
  ];

  const dirsToCheck = [IMAGES_DIR];
  const rootImages = path.join(ROOT_DIR, 'images');
  if (rootImages !== IMAGES_DIR && fs.existsSync(rootImages)) {
    dirsToCheck.push(rootImages);
  }

  for (const dir of dirsToCheck) {
    for (const name of possibleNames) {
      const fullPath = path.join(dir, name);
      if (fs.existsSync(fullPath)) {
        const stats = fs.statSync(fullPath);
        if (stats.size > 100) { // Fichier non vide
          return {
            exists: true,
            filename: name,
            fullPath,
            size: stats.size,
            modified: stats.mtime,
            ext: path.extname(name).toLowerCase(),
            url: `images/${name}?t=${stats.mtimeMs}`
          };
        }
      }
    }
  }

  return { exists: false };
}
/**
 * 🎯 Détection du MODE à partir du nom du fichier déposé :
 *  - produit-0 (ou sans numéro)            → mode "insert"  (insertion N+1)
 *  - produit-N avec N ∈ 1..catalogue.length → mode "replace" (remplacement sans décalage)
 */
export function detectDroppedMode(originalName, catalog) {
  const name = String(originalName || '');
  const m = name.trim().match(/produit[-_ ]?0*(\d+)/i);
  if (!m) {
    return { mode: 'insert', productRank: null };
  }
  const n = parseInt(m[1], 10);
  if (n === 0) {
    return { mode: 'insert', productRank: 0 };
  }
  if (n >= 1 && n <= catalog.length) {
    return { mode: 'replace', productRank: n };
  }
  return { mode: 'notfound', productRank: n, catalogueN: catalog.length };
}

/**
 * 📄 Lecture des méta-données de la maquette en attente (_pending-meta.json)
 */
export function readPendingMeta() {
  try {
    if (!fs.existsSync(PENDING_META_FILE)) return null;
    return JSON.parse(fs.readFileSync(PENDING_META_FILE, 'utf-8'));
  } catch (e) {
    console.error('Erreur lecture méta-données maquette:', e);
    return null;
  }
}

/**
 * 📄 Écriture des méta-données de la maquette en attente
 */
export function writePendingMeta(meta) {
  try {
    fs.writeFileSync(PENDING_META_FILE, JSON.stringify(meta, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.error('Erreur écriture méta-données maquette:', e);
    return false;
  }
}

/**
 * 📄 Effacement des méta-données de la maquette en attente
 */
export function clearPendingMeta() {
  try {
    if (fs.existsSync(PENDING_META_FILE)) {
      fs.unlinkSync(PENDING_META_FILE);
    }
  } catch (e) {
    console.error('Erreur effacement méta-données maquette:', e);
  }
}

/**
 * 🗂️ Détecte une maquette de remplacement dans _staging (produit-N.<ext>, N ≥ 1).
 * L'image vivante images/produit-N.* n'est JAMAIS utilisée tant que « Déployer » n'est pas cliqué.
 */
export function detectReplacementStaging() {
  try {
    if (!fs.existsSync(STAGING_DIR)) return { exists: false };
    let found = null;
    for (const name of fs.readdirSync(STAGING_DIR)) {
      const m = name.match(/^produit[-_ ]?0*(\d+)(\.(jpe?g|png|webp))$/i);
      if (!m) continue;
      const rank = parseInt(m[1], 10);
      if (rank < 1) continue;
      const fullPath = path.join(STAGING_DIR, name);
      const stats = fs.statSync(fullPath);
      if (stats.size > 100) {
        const candidate = {
          exists: true,
          filename: name,
          fullPath,
          size: stats.size,
          modified: stats.mtime,
          modifiedMs: stats.mtimeMs,
          ext: m[2].toLowerCase(),
          rank,
          url: `images/_staging/${name}?t=${stats.mtimeMs}`
        };
        if (!found || stats.mtimeMs > Math.max(found.modifiedMs || 0, 0)) {
          found = candidate;
        }
      }
    }
    return found || { exists: false };
  } catch (e) {
    console.error('Erreur détection staging remplacement:', e);
    return { exists: false };
  }
}

/**
 * 🗂️ État complet du mode remplacement (utilisé par /api/control-tower/status et replacement-state)
 */
export function getReplacementState() {
  const meta = readPendingMeta();
  const staging = detectReplacementStaging();
  const catalog = getCurrentCatalog();
  const mode = meta ? meta.mode : null;
  return {
    success: true,
    hasStaging: staging.exists,
    staging,
    pendingMode: mode,
    pendingProductRank: meta && meta.productRank ? Number(meta.productRank) : null,
    pendingOriginalName: meta ? (meta.originalName || null) : null,
    totalCatalogProducts: catalog.length
  };
}

/**
 * 🗂️ Vide le staging de remplacement + les méta-données (Annuler / après Déploiement).
 */
export function clearReplacementStaging() {
  try {
    if (fs.existsSync(STAGING_DIR)) {
      for (const name of fs.readdirSync(STAGING_DIR)) {
        const fp = path.join(STAGING_DIR, name);
        try {
          if (fs.statSync(fp).isFile()) fs.unlinkSync(fp);
        } catch (e) { /* fichier déjà absent */ }
      }
    }
  } catch (e) {
    console.error('Erreur purge du staging:', e);
  }
  clearPendingMeta();
}

/**
 * Lecture du catalogue actuel depuis contenu.js
 */
export function getCurrentCatalog() {
  try {
    if (!fs.existsSync(CONTENU_JS)) {
      return [];
    }
    const code = fs.readFileSync(CONTENU_JS, 'utf-8');
    const match = code.match(/produits:\s*\[([\s\S]*?)\n\s*\]/);
    if (!match) return [];

    const items = [];
    const block = match[1];
    const objectRegex = /\{([\s\S]*?)\}(?=,|\s*\]|$)/g;
    let m;
    let rank = 1;

    while ((m = objectRegex.exec(block)) !== null) {
      const body = m[1];
      const getField = (field) => {
        const fieldMatch = body.match(new RegExp(`${field}:\\s*(?:"([^"]*)"|'([^']*)'|(\\[[^\\]]*\\])|(null|true|false|-?\\d+(?:\\.\\d+)?))`));
        if (!fieldMatch) return null;
        if (fieldMatch[1] !== undefined) return fieldMatch[1];
        if (fieldMatch[2] !== undefined) return fieldMatch[2];
        if (fieldMatch[3] !== undefined) {
          try { return JSON.parse(fieldMatch[3]); } catch (e) { return fieldMatch[3]; }
        }
        if (fieldMatch[4] === 'null') return null;
        return fieldMatch[4];
      };
      const getBool = (field) => {
        const v = getField(field);
        if (v === true || v === 'true') return true;
        if (v === false || v === 'false') return false;
        return null;
      };
      const getNumber = (field) => {
        const v = getField(field);
        if (v == null || v === '') return null;
        const n = Number(v);
        return Number.isFinite(n) ? n : null;
      };

      const nom = getField('nom') || `Tableau #${rank}`;
      const image = getField('image') || `images/produit-${rank}.jpg`;
      const description = getField('description') || '';
      const categorie = getField('categorie') || 'autres';
      const type = getField('type') || categorie;
      const style = getField('style') || 'traditionnel';
      const environnement = getField('environnement') || 'salon';
      const prix = getField('prix') || 'Prix sur demande';
      const badge = getField('badge');
      const materiauRecommande = getField('materiauRecommande') || 'Toile Canvas';
      const montageRecommande = getField('montageRecommande') || '';
      // Indispensable à l'éditeur de fiche : sans elle, l'UI retombait sur
      // « portrait » et TOUTE édition d'un carré/paysage changeait
      // silencieusement son orientation (puis cassait le plancher tarifaire).
      const orientation = normaliserOrientationOffre(getField('orientation'));
      const panneaux = getNumber('panneaux');
      const triptyque = getBool('triptyque') != null ? getBool('triptyque') : (panneaux != null ? panneaux >= 3 : false);
      const metaIncertaine = getBool('metaIncertaine') === true;
      const couleurs = getField('couleurs') || ['Ocre', 'Bleu', 'Doré'];
      const ambiance = getField('ambiance') || 'Chaleureuse et authentique';
      // MICRO-8 — URL vidéo publique liée à la FICHE (jamais au rang) :
      // champ optionnel ('' si absent), renseigné depuis Internet Archive.
      const videoUrl = getField('videoUrl') || '';

      items.push({
        rank,
        nom,
        description,
        categorie,
        type,
        style,
        environnement,
        image,
        videoUrl,
        prix,
        badge,
        materiauRecommande,
        montageRecommande,
        orientation,
        panneaux: panneaux == null ? (triptyque ? 3 : 1) : panneaux,
        triptyque,
        metaIncertaine,
        couleurs: Array.isArray(couleurs) ? couleurs : [couleurs],
        ambiance
      });
      rank++;
    }

    return items;
  } catch (err) {
    console.error('Erreur lecture catalogue contenu.js:', err);
    return [];
  }
}

/**
 * 🔧 Réparation JSON défensive : si la réponse 200 arrive tronquée (budget
 * max_tokens atteint en pleine génération), referme guillemets, accolades et
 * crochets manquants (gère chaîne interrompue, virgule pendante, clé sans
 * valeur) pour récupérer les champs déjà écrits avant parseVisionChamps —
 * les champs absents reprennent leurs défauts moteur. Best-effort : si le
 * résultat reste invalide, l'erreur de parse d'origine est relancée.
 */
export function repairTruncatedJson(raw) {
  if (typeof raw !== 'string' || raw.length === 0) return raw;
  const trimmed = raw.trim();
  if (trimmed[0] !== '{' && trimmed[0] !== '[') return trimmed;

  // Déjà valide ? Rien à réparer.
  try {
    JSON.parse(trimmed);
    return trimmed;
  } catch (e) { /* réponse tronquée : on répare ci-dessous */ }

  // Repérage des structures ouvertes (hors chaînes) et de l'état de chaîne final
  const stack = [];
  let inString = false;
  let escaped = false;
  for (const ch of trimmed) {
    if (inString) {
      if (escaped) { escaped = false; }
      else if (ch === '\\') { escaped = true; }
      else if (ch === '"') { inString = false; }
      continue;
    }
    if (ch === '"') { inString = true; }
    else if (ch === '{' || ch === '[') { stack.push(ch); }
    else if (ch === '}' || ch === ']') { stack.pop(); }
  }

  let repaired = trimmed;
  // Chaîne interrompue en plein milieu (ou anti-slash d'échappement pendant) → ferme le guillemet
  if (escaped) repaired += '\\';
  if (inString || escaped) repaired += '"';
  // Fin de chaîne ambiguë : valeur null pour une clé pendante, sinon virgule pendante supprimée,
  // sinon clé complète sans valeur retirée (OBJET uniquement — une valeur pendante
  // d'un tableau doit être CONSERVÉE) — puis fermeture des structures dans l'ordre inverse.
  if (/:\s*$/.test(repaired)) {
    repaired += ' null';
  } else if (/,\s*$/.test(repaired)) {
    repaired = repaired.replace(/,\s*$/, '');
  } else if (stack[stack.length - 1] === '{' && /,\s*"(?:[^"\\]|\\.)*"$/.test(repaired)) {
    repaired = repaired.replace(/,\s*"(?:[^"\\]|\\.)*"$/, '');
  }
  while (stack.length) {
    repaired += stack.pop() === '{' ? '}' : ']';
  }
  return repaired;
}

/**
 * Type public : slug libre (un type inédit est accepté et devient une
 * nouvelle entrée runtime dans catalogue-meta.js). Les alias éditoriaux
 * usuels sont normalisés pour ne pas dupliquer « paysage/paysages ».
 */
export function normaliserTypeOffre(valeur, fallback = 'autres') {
  const brut = String(valeur == null ? '' : valeur)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  if (!brut) return fallback;
  const slug = brut.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (!slug) return fallback;
  const alias = {
    paysage: 'paysages',
    paysages: 'paysages',
    autre: 'autres',
    autres: 'autres'
  };
  return alias[slug] || slug;
}

/** Orientation d'œuvre autorisée (portrait | paysage | carre), sinon ''. */
export function normaliserOrientationOffre(valeur) {
  const brut = String(valeur == null ? '' : valeur)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  return ['portrait', 'paysage', 'carre'].includes(brut) ? brut : '';
}

/** Normalise un libellé pour comparaison (accents/casse/espaces). */
function normaliserLibelle(valeur) {
  return String(valeur == null ? '' : valeur)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/** Montages autorisés, DÉRIVÉS du catalogue courant (aucune liste en dur). */
export function montagesAutorises() {
  return analyserCatalogue(getCurrentCatalog()).montages.map((m) => m.id);
}

/**
 * Montage : la valeur renvoyée par l'IA n'est acceptée que si elle correspond
 * à un montage RÉELLEMENT présent dans contenu.js (comparaison normalisée).
 * Une valeur inconnue renvoie null : l'appelant la marque `metaIncertaine`.
 */
export function normaliserMontageOffre(valeur) {
  const cible = normaliserLibelle(valeur);
  if (!cible) return null;
  return montagesAutorises().find((label) => normaliserLibelle(label) === cible) || null;
}

/**
 * 🧩 Normalise la réponse JSON de l'IA vision vers la fiche 16 champs métier.
 * Nouveaux champs : `type` (type public, existant ou inédit), `triptyque`
 * (3 panneaux distincts) et `metaIncertaine` (détection non fiable).
 * Le schéma COMPACT à clés courtes (nom, desc, cat, type, style, env, coul[],
 * amb, mat, mont, trip, fallback) réduit la taille de sortie pour rester sous
 * le plafond OTPM du tier gratuit Groq. Les clés longues restent acceptées.
 * Prix : TOUJOURS la référence v8 (80×120 bâche tendue châssis pin),
 * soit 335 MAD, ou 1005 MAD pour un triptyque — jamais hérité du rang 1.
 */
export function parseVisionChamps(parsed) {
  const normalizeTaxonomy = (val, allowed, defaultVal) => {
    if (!val) return defaultVal;
    const lower = String(val).toLowerCase().trim();
    const match = allowed.find(a => a.toLowerCase() === lower);
    return match || defaultVal;
  };

  const typeRaw = parsed.type || parsed.typeOffre || parsed.cat || parsed.categorie;
  const typeNormalise = normaliserTypeOffre(typeRaw, 'autres');
  const typeValide = Boolean(typeRaw) && typeNormalise !== 'autres';
  const type = typeValide ? typeNormalise : 'autres';

  // Taxonomies DÉRIVÉES du contenu.js courant (aucune liste en dur).
  const categories = categoriesAutorisees();
  const styles = stylesAutorises();
  const environnements = environnementsAutorises();

  // `categorie` reste la taxonomie historique éditoriale ; un type inédit
  // n'est pas injecté de force dans cette liste fermée.
  const categorie = categories.includes(type)
    ? type
    : normalizeTaxonomy(parsed.cat || parsed.categorie, categories, 'autres');
  const style = normalizeTaxonomy(parsed.style, styles, 'traditionnel');
  const environnement = normalizeTaxonomy(parsed.env || parsed.environnement, environnements, 'salon');

  const matRaw = String(parsed.mat || parsed.materiauRecommande || '').toLowerCase();
  let materiauRecommande = 'Toile Canvas';
  if (matRaw.includes('bâche') || matRaw.includes('bache') || matRaw.includes('haute définition') || matRaw.includes('haute definition')) {
    materiauRecommande = 'bâche premium';
  } else if (matRaw !== '' && !matRaw.includes('canvas') && !matRaw.includes('toile')) {
    // Matiere explicite mais inconnue : echec fort (mission MICRO 26/09) —
    // jamais de repli silencieux qui imiterait le rang 1 precedent.
    throw new Error(`Matiere non reconnue pour le plancher tarifaire : « ${parsed.mat || parsed.materiauRecommande} » (attendu : bâche premium ou Toile Canvas).`);
  }

  const montRaw = parsed.mont || parsed.montageRecommande;
  const montageDetecte = normaliserMontageOffre(montRaw);
  const montageIncertaine = montRaw != null && String(montRaw).trim() !== '' && !montageDetecte;
  // Aucun libellé de montage codé en dur : repli sur le premier montage réel
  // du catalogue ; catalogue vide = erreur actionnable.
  const montageRecommande = montageDetecte || montagesAutorises()[0] || null;
  if (!montageRecommande) {
    throw new Error('Aucun montage exploitable dans contenu.js — insertion refusée.');
  }

  const tripRaw = parsed.trip !== undefined ? parsed.trip : parsed.triptyque;
  let triptyque = false;
  let triptyqueIncertaine = false;
  if (typeof tripRaw === 'boolean') {
    triptyque = tripRaw;
  } else if (typeof tripRaw === 'string') {
    const v = tripRaw.trim().toLowerCase();
    if (['true', 'oui', '1', 'yes'].includes(v)) triptyque = true;
    else if (['false', 'non', '0', 'no'].includes(v)) triptyque = false;
    else triptyqueIncertaine = true;
  } else if (tripRaw == null) {
    // Ancien schéma sans `trip` : hypothèse uni EXPLICITE, pas une incertitude.
    triptyque = false;
  } else {
    triptyqueIncertaine = true;
  }

  // `panneaux` explicite (si un hook l'a fourni) : seules les valeurs 1 et 3
  // sont valides ; 2/4 ⇒ metaIncertaine (fiche à arbitrer, jamais écrasée).
  const panneauxExplicite = Number(parsed.panneaux);
  const panneauxFourni = Number.isFinite(panneauxExplicite) && panneauxExplicite > 0
    ? panneauxExplicite
    : null;
  const panneauxProvisoire = panneauxFourni != null ? panneauxFourni : (triptyque ? 3 : 1);
  const panneauxIncertaine = panneauxFourni != null && panneauxFourni !== 1 && panneauxFourni !== 3;

  const rawCouleurs = parsed.coul || parsed.couleurs;
  const couleurs = Array.isArray(rawCouleurs) && rawCouleurs.length > 0
    ? rawCouleurs.slice(0, 5)
    : ['Beige', 'Doré', 'Noir'];

  const rawBadge = parsed.bd || parsed.badge;
  const incertainDéclaré = parsed.metaIncertaine === true || parsed.incertain === true ||
    ['true', 'oui', '1'].includes(String(parsed.metaIncertaine || parsed.incertain || '').toLowerCase());
  const metaIncertaine = Boolean(
    incertainDéclaré || !typeValide || montageIncertaine || triptyqueIncertaine || panneauxIncertaine
  );

  // Détection non fiable → repli conservateur, jamais silencieux :
  // type « autres », triptyque false, metaIncertaine true + journal.
  const typeFinal = metaIncertaine && !typeValide ? 'autres' : type;
  const triptyqueFinal = panneauxFourni != null
    ? panneauxFourni === 3
    : (triptyqueIncertaine ? false : triptyque);
  const panneaux = panneauxFourni != null
    ? panneauxFourni
    : (triptyqueFinal ? 3 : 1);

  // Orientation de l'ŒUVRE (et non du fichier mockup, souvent carré) :
  // demandée au modèle vision, normalisée ici, puis écrite dans la fiche.
  // Sans valeur valide, le réconciliateur garde ses replis (format puis image).
  const orientation = normaliserOrientationOffre(parsed.orient ?? parsed.orientation);

  // `prix` de contenu.js = PLANCHER RÉEL de la combinaison, jamais la
  // référence publique 335 : l'UI calcule la référence à l'affichage.
  // Le format de plancher dépend de l'orientation (40×50 ou plus petit carré
  // de la grille) et la finition réelle (tendu/flottant) est toujours incluse.
  const grilleTarifs = lireTarifs();
  const prix = libellePrixPlancher(
    prixPlancherOrientation(grilleTarifs, {
      orientation,
      support: materiauRecommande,
      finition: montageRecommande,
      panneaux
    })
  );

  return {
    nom: parsed.nom || 'Calligraphie & Arabesques Dorées',
    description: parsed.desc || parsed.description || 'Tableau mural d\'exception alliant la noblesse de la calligraphie à des finitions contemporaines haut de gamme.',
    categorie,
    type: typeFinal,
    style,
    environnement,
    imageFallback: parsed.fallback || parsed.imageFallback || (categorie === 'calligraphie' ? '📜' : '🎨'),
    prix,
    badge: rawBadge !== undefined ? rawBadge : 'Nouveau',
    materiauRecommande,
    montageRecommande,
    panneaux,
    triptyque: triptyqueFinal,
    metaIncertaine,
    couleurs,
    ambiance: parsed.amb || parsed.ambiance || 'Spirituelle, noble et chaleureuse',
    orientation: orientation || null
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 👁️ VRAIE ANALYSE VISUELLE DE L'IMAGE PAR GROQ VISION
 * ═══════════════════════════════════════════════════════════════════════════
 * Déduit fidèlement les 13 attributs métier d'après l'image réelle déposée.
 * Utilisée par les 3 chemins de la Tour : insertion, remplacement, régénération.
 * 🛑 Garde-fous :
 * - Timeout 3 minutes par requête (AbortController)
 * - max_tokens plafonné à 950 (tier gratuit Groq : limite OTPM 1000/min)
 * - Schéma JSON compact à clés courtes (≈ 700 tokens réels de sortie)
 * - Modèle qwen : directive « /no_think » en FIN de prompt (sinon le mode
 *   thinking vide le budget max_tokens → réponse vide → 400 json_validate_failed)
 * - 400 json_validate_failed : UN seul retry IMMÉDIAT avec rappel de compacité
 * - 3 tentatives normales avec pause de 15 secondes
 * - 429 OTPM : 2 tentatives supplémentaires espacées de 65 s (fenêtre OTPM)
 * - Si échec total : interruption propre et explicite (jamais de copier-coller),
 *   aucune fiche écrite, maquette en attente / staging conservés.
 */
export async function analyzeMockupWithAI(imagePath) {
  // 🔌 Crochet de TEST déterministe (hors production) : si CONTROL_TOWER_FAKE_AI contient
  // un JSON valide, il est renvoyé tel quel SANS appel réseau (tests a→g reproductibles).
  if (process.env.CONTROL_TOWER_FAKE_AI) {
    try {
      const fake = JSON.parse(process.env.CONTROL_TOWER_FAKE_AI);
      if (fake && typeof fake === 'object') return JSON.parse(JSON.stringify(fake));
    } catch (e) { /* JSON invalide : on ignore et on poursuit vers la vraie IA */ }
  }
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error(
      "Analyse visuelle indisponible : renseignez GROQ_API_KEY dans votre fichier .env à la racine du projet.\n" +
      "Obtenez votre clé Groq 100% gratuite et sans carte bancaire sur https://console.groq.com/keys"
    );
  }

  if (!fs.existsSync(imagePath)) {
    throw new Error(`Le fichier image de la maquette est introuvable : ${imagePath}`);
  }

  const ext = path.extname(imagePath).toLowerCase();
  let mimeType = 'image/jpeg';
  if (ext === '.png') mimeType = 'image/png';
  else if (ext === '.webp') mimeType = 'image/webp';

  const imageBuffer = fs.readFileSync(imagePath);
  const base64Data = imageBuffer.toString('base64');
  const imageUrl = `data:${mimeType};base64,${base64Data}`;

  const systemPrompt = `Tu es l'expert en histoire de l'art décoratif et conservateur de collection pour la maison d'artisanat d'art « Tableaux Muraux » à Marrakech.

Ton rôle est d'analyser l'image fournie de cette maquette de tableau mural et d'en extraire avec une PRÉCISION ABSOLUE les éléments de sa fiche technique pour le catalogue officiel (le moteur complète ensuite les 16 champs métier).

INSTRUCTIONS D'OBSERVATION VISUELLE STRICTE :
1. SUJET RÉEL :
   - Si l'œuvre est une calligraphie islamique / arabe (ex: "الله", "سبحان الله و بحمده", calligraphie kufique ou thuluth noire sur fond texturé beige/crème/or), la catégorie DOIT impérativement être "calligraphie". Le nom et la description doivent expliciter la calligraphie sacrée et ses arabesques.
   - Si l'œuvre montre un patio de riad avec fontaine, zelliges, arcades, palmiers, la catégorie est "paysages".
   - Si l'œuvre montre des motifs purement géométriques / rosaces zelliges, la catégorie est "geometrique".
   - Si l'œuvre est abstraite minérale / texturée sans texte, la catégorie est "abstrait".
   - Si l'œuvre représente des fleurs / végétation, la catégorie est "floral".

2. PALETTE DE COULEURS OBSERVÉE (champ "coul") :
   - Extrais uniquement les 3 à 5 teintes RÉELLEMENT et VISIBLEMENT présentes dans l'image (ex: ["Beige", "Crème", "Doré", "Noir Profond"] pour une calligraphie dorée sur fond crème, ou ["Bleu Majorelle", "Vert Émeraude", "Blanc"] pour un patio).

3. SUPPORT ET MATÉRIAU RECOMMANDÉ (champ "mat") :
   - Choisis "Toile Canvas" si l'image présente un grain texturé artistique, un effet de peinture sur toile, un fond granuleux, de la matière ou des touches dorées artisanales.
   - Choisis "bâche premium" si l'image est un rendu photographique ultra-lisse, brillant, à haute netteté ou contemporain.

4. TAXONOMIE (valeurs exactes autorisées, à reporter dans les clés courtes) :
   - "cat" : STRICTEMENT l'une de ["abstrait", "paysages", "calligraphie", "moderne", "geometrique", "floral", "autres"].
   - "type" : type public de l'œuvre. Réutilise EXACTEMENT "cat" si le sujet correspond ; sinon propose un type court, en minuscules, sans accent (ex: "portrait", "nature-morte"). Les types inédits sont acceptés.
   - "style" : STRICTEMENT l'une de ["contemporain", "traditionnel", "minimaliste", "boheme", "art-deco", "autres"].
   - "env" : STRICTEMENT l'une de ["salon", "chambre", "bureau", "entree", "riad", "cabinet", "ecole-primaire", "autres"].
   - "orient" : STRICTEMENT "portrait", "paysage" ou "carre". Observe le CADRE DE L'ŒUVRE elle-même (plus large que haute = "paysage" ; plus haute que large = "portrait" ; carrée = "carre"), JAMAIS les dimensions du fichier image (les maquettes sont souvent carrées avec un décor autour) ni le mur/la pièce.
   - "mat" : STRICTEMENT "Toile Canvas" ou "bâche premium".
   - "mont" : STRICTEMENT "Cadre Américain", "Châssis Bois" ou "Toile Tendue". N'écris "Cadre Américain" QUE si un cadre extérieur/flottant est réellement visible autour de l'œuvre. Une œuvre tendue sans cadre extérieur visible (bords fins, toile/bâche sur châssis) est "Toile Tendue".
   - "trip" : true UNIQUEMENT si l'image montre TROIS panneaux physiques distincts séparés par des espaces ; false pour un panneau unique ou un diptyque.
   - "fallback" : Un emoji adapté (ex: "📜" pour calligraphie, "🏺" pour riad/poterie, "✨" pour or/zellige, "🕌" pour islamique, "🎨" pour abstrait, "🌴" pour paysages).

5. FORMAT DE RÉPONSE (SCHÉMA COMPACT — budget de sortie STRICT, clés courtes obligatoires) :
Réponds UNIQUEMENT avec un objet JSON pur, sans bloc markdown, en utilisant EXACTEMENT ces clés courtes :
{"nom":"Titre poétique et noble en français","desc":"2 phrases maximum, précises (composition, textures, lumière)","cat":"calligraphie","type":"calligraphie","style":"traditionnel","env":"salon","orient":"portrait","coul":["Beige","Crème","Doré"],"amb":"Spirituelle, noble et chaleureuse","mat":"Toile Canvas","mont":"Cadre Américain","trip":false,"fallback":"📜"}

CONTRAINTES DE COMPACITÉ (non négociables — plafond de tokens de sortie) :
- "desc" : 2 phrases MAXIMUM, pas une de plus.
- "coul" : 3 à 4 teintes VISIBLES maximum, un seul mot par teinte.
- AUCUN champ supplémentaire, AUCUN commentaire, AUCUN texte hors du JSON.`;

  let lastError = null;

  // Si GEMINI_API_KEY est configurée, prioriser Gemini 3.6 Flash
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey.trim().length > 5) {
    try {
      console.log(`[Gemini Vision] Analyse visuelle haute précision via gemini-3.6-flash...`);
      const ai = new GoogleGenAI({ apiKey: geminiKey.trim() });
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          { text: systemPrompt },
          { inlineData: { mimeType, data: base64Data } }
        ],
        config: {
          responseMimeType: 'application/json'
        }
      });

      const rawContent = response.text?.trim() || '';
      if (!rawContent) {
        throw new Error("L'API Gemini Vision n'a retourné aucun contenu pour cette image.");
      }

      const cleanJson = rawContent.replace(/^```json/i, '').replace(/^```/i, '').replace(/```$/i, '').trim();
      const result = parseVisionChamps(JSON.parse(cleanJson));

      console.log(`[Gemini Vision] ✅ Analyse réussie pour « ${result.nom} » (Catégorie : ${result.categorie})`);
      return result;
    } catch (err) {
      console.warn(`[Gemini Vision] ⚠️ Erreur Gemini : ${err.message}, basculement vers Groq si disponible...`);
      lastError = err;
    }
  }

  // Si Groq Vision est demandé ou en fallback
  // 🔁 Boucle à trois budgets : 3 essais normaux (pause 15 s), UN retry JSON
  // immédiat (400 json_validate_failed) et 2 retries 429 OTPM (pause 65 s).
  let lastWasRateLimit = false;
  let rateLimitRetriesUsed = 0;
  let totalAttempts = 0;
  // 🧠 Directive anti-thinking : uniquement si le modèle Groq commence par
  // « qwen » (le mode thinking consomme le budget max_tokens → réponse vide).
  const isQwenModel = String(GROQ_VISION_MODEL).trim().toLowerCase().startsWith('qwen');
  let jsonValidateRetriesUsed = 0;
  let compactReminder = false;

  for (let attempt = 1; attempt <= GROQ_MAX_RETRIES; attempt++) {
    console.log(`[Groq Vision] Tentative ${attempt}/${GROQ_MAX_RETRIES} d'analyse visuelle via ${GROQ_VISION_MODEL}...`);

    try {
      totalAttempts++;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);

      const requestBody = {
        model: GROQ_VISION_MODEL,
        // 🛑 Garde-fou OTPM (tier gratuit : 1000 tokens de sortie/min) : sans
        // max_tokens, Groq réservait 1689 tokens → 429 systématique. 950 +
        // schéma compact à clés courtes ≈ 700 tokens réels de sortie.
        max_tokens: GROQ_MAX_TOKENS,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                // 🧠 /no_think TOUJOURS EN FIN de prompt utilisateur (modèles
                // qwen) ; après un 400 json_validate_failed, le rappel de
                // compacité précède la directive.
                text: systemPrompt
                  + (compactReminder ? GROQ_COMPACT_REMINDER : '')
                  + (isQwenModel ? GROQ_NO_THINK : '')
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl
                }
              }
            ]
          }
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' }
      };

      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': 'tableaux-muraux-control-tower/1.0'
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errBody = await response.text();
        const apiError = new Error(`Erreur API Groq (${response.status} ${response.statusText}): ${errBody}`);
        if (response.status === 429) apiError.isGroqRateLimit = true; // 429 OTPM → retry spécial 65 s
        if (response.status === 400 && /json_validate_failed|failed_generation/i.test(errBody)) {
          apiError.isGroqJsonValidate = true; // 400 json_validate_failed → UN seul retry immédiat
        }
        throw apiError;
      }

      const jsonResponse = await response.json();
      const rawContent = jsonResponse.choices?.[0]?.message?.content?.trim() || '';

      if (!rawContent) {
        // Réponse vide : p.ex. mode thinking ayant épuisé le budget max_tokens
        // (même politique que le 400 json_validate_failed → UN seul retry immédiat).
        const emptyError = new Error("L'API Groq Vision n'a retourné aucun contenu pour cette image.");
        emptyError.isGroqJsonValidate = true;
        throw emptyError;
      }

      const cleanJson = rawContent.replace(/^```json/i, '').replace(/^```/i, '').replace(/```$/i, '').trim();

      // 🔧 Réparation défensive d'un JSON tronqué (budget max_tokens atteint en
      // pleine génération) : fermeture des guillemets/accolades/crochets manquants.
      let parsed;
      try {
        parsed = JSON.parse(cleanJson);
      } catch (parseErr) {
        parsed = JSON.parse(repairTruncatedJson(cleanJson));
      }
      const result = parseVisionChamps(parsed);

      console.log(`[Groq Vision] ✅ Analyse réussie pour « ${result.nom} » (Catégorie : ${result.categorie})`);
      return result;

    } catch (err) {
      lastError = err;
      const isAbort = err.name === 'AbortError';
      lastWasRateLimit = err.isGroqRateLimit === true ||
        /\b429\b/.test(err.message || '') ||
        /rate_?limit/i.test(err.message || '');
      const errMsg = isAbort ? 'Délai d\'attente dépassé (Timeout 3 min)' : err.message;
      console.warn(`[Groq Vision] ⚠️ Échec tentative ${attempt}/${GROQ_MAX_RETRIES} : ${errMsg}`);

      // 🆕 400 json_validate_failed (failed_generation:"" : le mode thinking a vidé
      // le budget max_tokens → réponse vide) → UN seul retry IMMÉDIAT avec rappel
      // de compacité. Pas de pause 15 s : chaque tentative consomme l'OTPM.
      const isJsonValidate = err.isGroqJsonValidate === true ||
        /json_validate_failed|failed_generation/i.test(err.message || '');
      if (isJsonValidate) {
        if (jsonValidateRetriesUsed < GROQ_JSON_RETRIES_MAX) {
          jsonValidateRetriesUsed++;
          attempt--;
          compactReminder = true;
          console.warn(`[Groq Vision] 🔁 400 json_validate_failed (réponse vide/tronquée) — retry immédiat ${jsonValidateRetriesUsed}/${GROQ_JSON_RETRIES_MAX} avec rappel de compacité...`);
          continue;
        }
        // Budget de retries JSON épuisé → abort propre (toast existant).
        break;
      }

      // 🔁 Retry SPÉCIAL 429 OTPM : jusqu'à 2 tentatives supplémentaires espacées
      // de 65 s (fenêtre OTPM Groq). Elles ne consomment PAS le budget des 3 essais
      // normaux (l'essai rejeté en 429 est « recrédité » : rien n'a été traité).
      if (lastWasRateLimit) {
        if (rateLimitRetriesUsed < GROQ_RATE_LIMIT_RETRIES) {
          rateLimitRetriesUsed++;
          attempt--;
          console.warn(
            `[Groq Vision] ⏳ 429 OTPM (plafond sortie Groq) — ${GROQ_RATE_LIMIT_TOAST} ` +
            `(pause ${Math.round(GROQ_RATE_LIMIT_DELAY_MS / 1000)}s, retry spécial ${rateLimitRetriesUsed}/${GROQ_RATE_LIMIT_RETRIES})...`
          );
          await new Promise(resolve => setTimeout(resolve, GROQ_RATE_LIMIT_DELAY_MS));
          continue;
        }
        // Quota toujours dépassé après les 2 retries spéciaux : re-tenter dans 15 s
        // ne peut pas franchir la fenêtre OTPM → abort propre immédiat.
        break;
      }

      if (attempt < GROQ_MAX_RETRIES) {
        console.log(`[Groq Vision] ⏳ Pause de ${GROQ_RETRY_DELAY_MS / 1000}s avant nouvelle tentative...`);
        await new Promise(resolve => setTimeout(resolve, GROQ_RETRY_DELAY_MS));
      }
    }
  }

  // Si toutes les tentatives échouent : arrêt bloquant sans copier-coller
  // (aucune fiche écrite, maquette en attente / staging conservés).
  if (lastWasRateLimit) {
    throw new Error(
      `Quota Groq atteint (429 OTPM — sortie plafonnée à ${GROQ_MAX_TOKENS} tokens) après ${totalAttempts} tentatives : ${GROQ_RATE_LIMIT_TOAST}. ` +
      `Aucune fiche n'a été écrite et la maquette en attente est conservée (staging intact) — relancez l'action dans ~1 minute.`
    );
  }
  throw new Error(
    `Échec de l'analyse visuelle par l'IA Groq (${GROQ_VISION_MODEL}) après ${totalAttempts} tentatives : ${lastError?.message || 'Erreur inconnue'}.\n` +
    `L'intégration a été interrompue afin de préserver l'intégrité du catalogue et d'éviter toute fausse fiche.`
  );
}

/**
 * Crée une sauvegarde horodatée de sécurité complète
 */
export function createSecurityBackup() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}h${pad(now.getMinutes())}m${pad(now.getSeconds())}s`;
  const backupFolder = path.join(BACKUPS_DIR, `backup_${timestamp}`);

  fs.mkdirSync(backupFolder, { recursive: true });

  const copiedFiles = [];
  const filesToCheck = [
    'contenu.js',
    'site-config.js',
    'index.html',
    'materials.html',
    'process.html',
    'privacy.html',
    'social.html',
    'social-data.js'
  ];

  for (const filename of filesToCheck) {
    const src = path.join(SITE_DIR, filename);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(backupFolder, filename));
      copiedFiles.push(filename);
    }
  }

  if (fs.existsSync(FICHE_TXT)) {
    fs.copyFileSync(FICHE_TXT, path.join(backupFolder, 'ajouter_produit_auto.txt'));
  }

  return {
    timestamp,
    backupFolder,
    relativeFolder: `sauvegardes/backup_${timestamp}`,
    copiedFiles
  };
}

/**
 * 📝 Écrit la fiche 16 champs dans ../ajouter_produit_auto.txt à la racine
 */
export function writeFicheTxt(champs, mockupFullPath) {
  const sourcePath = mockupFullPath.replace(/\\/g, '/');
  const triptyque = champs.triptyque === true;
  const panneaux = Number.isFinite(Number(champs.panneaux)) && Number(champs.panneaux) > 0
    ? Number(champs.panneaux)
    : (triptyque ? 3 : 1);

  const content = `# ═══════════════════════════════════════════════════════════════
#  📋 FICHE PRODUIT — lue automatiquement par ajouter_produit_auto.py
# ═══════════════════════════════════════════════════════════════
#  Générée automatiquement par la Tour de Contrôle (Analyse Visuelle Groq Vision)
#  Date : ${new Date().toLocaleString('fr-FR')}
# ═══════════════════════════════════════════════════════════════

# 📸 CHEMIN ABSOLU DE LA NOUVELLE IMAGE
source: "${sourcePath}"

# 🖼️ MÉTADONNÉES DU PRODUIT (16 champs métier déduits de l'image)
nom: "${champs.nom.replace(/"/g, '\\"')}"
description: "${champs.description.replace(/"/g, '\\"')}"
categorie: "${champs.categorie}"
type: "${champs.type || champs.categorie}"
style: "${champs.style}"
environnement: "${champs.environnement}"
image: "images/produit-1.jpg"
imageFallback: "${champs.imageFallback}"
prix: "${champs.prix}"
badge: ${champs.badge ? `"${champs.badge}"` : 'null'}
materiauRecommande: "${champs.materiauRecommande}"
montageRecommande: "${champs.montageRecommande}"
orientation: "${normaliserOrientationOffre(champs.orientation)}"
panneaux: ${panneaux}
triptyque: ${triptyque}
metaIncertaine: ${champs.metaIncertaine === true}
couleurs: ${JSON.stringify(champs.couleurs)}
ambiance: "${champs.ambiance.replace(/"/g, '\\"')}"
`;

  fs.writeFileSync(FICHE_TXT, content, 'utf-8');
  return FICHE_TXT;
}

/**
 * Tarifs v8 — chargement + garde de contrat.
 * Les FORMULES vivent dans registre/formules_tarifs.mjs (implémentation Node
 * unique, miroir de site-web/prix.js). Aucun montant codé en dur ici.
 */
export function lireTarifs(tarifsPath = path.join(ROOT_DIR, 'tarifs.json')) {
  if (!fs.existsSync(tarifsPath)) {
    throw new Error(`Tarifs introuvables : ${tarifsPath} — prix plancher incalculable, insertion refusee.`);
  }
  const tarifs = JSON.parse(fs.readFileSync(tarifsPath, 'utf-8'));
  const etat = validerGrilleTarifs(tarifs);
  if (!etat.ok) {
    throw new Error(`tarifs.json v8 : ${etat.erreurs.join(' ; ')}.`);
  }
  return tarifs;
}

export function lireTauxTarifs(tarifsPath = path.join(ROOT_DIR, 'tarifs.json')) {
  return lireTarifs(tarifsPath).taux_matieres_premieres;
}

export function formatReferenceTarifs(tarifs = lireTarifs()) {
  const id = tarifs.reference_format || '80x120';
  const format = (tarifs.formats || []).find((f) => String(f.id) === String(id));
  if (!format || !Number.isFinite(Number(format.l_m)) || !Number.isFinite(Number(format.h_m))) {
    throw new Error(`tarifs.json v8 : format de reference « ${id} » introuvable ou invalide.`);
  }
  return format;
}

export function normaliserMatiereTarifs(label) {
  return normaliserMatiereFormule(label);
}

export function normaliserMontageTarifs(label) {
  return normaliserMontageFormule(label);
}

/**
 * Prix d'une combinaison reelle, calcule depuis la grille v8.
 * @param {string} matiereLabel
 * @param {string} montageLabel
 * @param {number} [panneaux]
 * @param {string} [formatId] defaut : reference_format
 * @param {object} [tarifs] grille deja lue (evite une relecture)
 */
export function prixCombinaisonTarifs(matiereLabel, montageLabel, panneaux = 1, formatId = null, tarifs = null) {
  const grille = tarifs || lireTarifs();
  const matiere = normaliserMatiereFormule(matiereLabel);
  if (!matiere) {
    throw new Error(`Matiere non reconnue pour le plancher tarifaire : « ${matiereLabel} » (attendu : bâche premium ou Toile Canvas).`);
  }
  const montage = normaliserMontageFormule(montageLabel);
  const resultat = calculerPrixTarifs(grille, {
    formatId: formatId || null,
    support: matiere,
    finition: montage,
    triptyque: Number(panneaux) >= 3
  });
  return resultat.montant;
}

export function prixPlancherTarifs(matiereLabel, montageLabel, panneaux = 1, formatId = null) {
  return prixCombinaisonTarifs(matiereLabel, montageLabel, panneaux, formatId);
}

/**
 * Reference publique affichee sur les cartes : 80x120 bache tendue chassis pin.
 * 335 MAD (ou 1005 MAD pour un triptyque 3 panneaux). Le champ `prix` de
 * contenu.js reste, lui, le plancher reel de combinaison (70/140/210/420).
 */
export function prixReferenceTarifs(triptyque = false) {
  return prixReferenceFormule(lireTarifs(), triptyque);
}

/** Promotion LIVE depuis tarifs.json (curseur) — aucune constante. */
export function lirePromotionTarifs(tarifsPath = path.join(ROOT_DIR, 'tarifs.json')) {
  return lirePromotionFormule(lireTarifs(tarifsPath));
}

/** Détail { plein, remise, pourcentage } d'une combinaison (promo lue en direct). */
export function prixCombinaisonRemiseTarifs(matiereLabel, montageLabel, panneaux = 1, formatId = null, tarifs = null) {
  const grille = tarifs || lireTarifs();
  const plein = prixCombinaisonTarifs(matiereLabel, montageLabel, panneaux, formatId, grille);
  const promotion = lirePromotionFormule(grille);
  return { ...appliquerRemiseFormule(plein, promotion), promotion };
}

export function libellePrixPlancher(montant) {
  return `À partir de ${montant} MAD`;
}

/**
 * Backup horodate de contenu.js avant insertion (mission 26/09).
 * Convention existante : sauvegardes/backup_YYYY-MM-DD_HHhMMmSS_<motif>/.
 */
export function backupContenuAvantInsert(motif = 'pre-insert') {
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}_${p2(d.getHours())}h${p2(d.getMinutes())}m${p2(d.getSeconds())}s`;
  const dir = path.join(ROOT_DIR, 'sauvegardes', `backup_${stamp}_${motif}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(CONTENU_JS, path.join(dir, 'contenu.js'));
  return dir;
}

/**
 * MICRO-8 — Définit fiche.videoUrl (URL publique Archive liée à la FICHE).
 * Recherche la fiche par nom EXACT (jamais par rang — les rangs décalent) ;
 * remplace la valeur existante ou insère après la ligne image:.
 * Backup horodaté AVANT écriture (convention backup_*_videourl-maj).
 * BOM initial et fins de ligne préservés (seul le bloc fiche est réécrit).
 * @returns {{maj:boolean, ancienne:string, backupDir:string|null}} (maj=false si identique)
 */
export function definirVideoUrlFiche({ nom, videoUrl, contenuPath = CONTENU_JS, backupBase = BACKUPS_DIR } = {}) {
  const cible = String(nom || '').trim();
  const url = String(videoUrl || '').trim();
  if (!cible) throw new Error('[videoUrl] nom de fiche manquant.');
  if (!/^https:\/\//i.test(url)) throw new Error('[videoUrl] URL publique https requise.');
  if (!contenuPath || !fs.existsSync(contenuPath)) throw new Error('[videoUrl] contenu.js introuvable.');
  const raw = fs.readFileSync(contenuPath, 'utf8'); // BOM conservé (\uFEFF réécrit tel quel)
  // Localise le tableau produits: puis chaque bloc {…} (guillemets respectés).
  const m = raw.match(/produits\s*:\s*\[/);
  if (!m) throw new Error('[videoUrl] tableau `produits: [` introuvable.');
  const debut = m.index + m[0].length;
  const blocs = [];
  let profondeur = 1, i = debut, blocDebut = -1, guillemet = null;
  for (; i < raw.length; i++) {
    const ch = raw[i];
    if (guillemet) {
      if (ch === '\\') { i++; continue; }
      if (ch === guillemet) guillemet = null;
      continue;
    }
    if (ch === '"' || ch === "'") { guillemet = ch; continue; }
    if (ch === '[' || ch === '{') {
      profondeur++;
      if (ch === '{' && profondeur === 2 && blocDebut === -1) blocDebut = i;
    } else if (ch === ']' || ch === '}') {
      if (ch === '}' && profondeur === 2 && blocDebut !== -1) {
        blocs.push({ start: blocDebut, end: i + 1, text: raw.slice(blocDebut, i + 1) });
        blocDebut = -1;
      }
      profondeur--;
      if (profondeur === 0) break;
    }
  }
  const parseNom = (bloc) => {
    const r = bloc.match(/nom\s*:\s*(?:"((?:\\"|[^"])*)"|'((?:\\'|[^\'])*)')/);
    return r ? (r[1] ?? r[2] ?? '') : null;
  };
  const trouve = blocs.find((b) => parseNom(b.text) === cible);
  if (!trouve) throw new Error(`[videoUrl] fiche « ${cible} » introuvable (recherche par nom exact — jamais créée).`);
  const ancienne = ((trouve.text.match(/videoUrl\s*:\s*"((?:\\"|[^"])*)"/) || [])[1] || '');
  if (ancienne === url) return { maj: false, ancienne, backupDir: null };
  const safeUrl = url.replace(/"/g, '\\"');
  let blocMaj;
  if (/videoUrl\s*:/.test(trouve.text)) {
    blocMaj = trouve.text.replace(/(videoUrl\s*:\s*")((?:\\"|[^"])*)(")/, `$1${safeUrl}$3`);
  } else {
    if (!/image\s*:/.test(trouve.text)) throw new Error('[videoUrl] champ image introuvable dans la fiche.');
    blocMaj = trouve.text.replace(/(image\s*:\s*"[^"]*"\s*,?)/, `$1\n      videoUrl: "${safeUrl}",`);
  }
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}_${p2(d.getHours())}h${p2(d.getMinutes())}m${p2(d.getSeconds())}s`;
  const dir = path.join(backupBase, `backup_${stamp}_videourl-maj`);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(contenuPath, path.join(dir, 'contenu.js'));
  fs.writeFileSync(contenuPath, raw.slice(0, trouve.start) + blocMaj + raw.slice(trouve.end), 'utf8');
  return { maj: true, ancienne, backupDir: dir };
}

/**
 * Assertion anti-desync (mission 26/09) : pour tout rang r (position 1-based
 * dans `produits: [`), le champ image: doit valoir `images/produit-r.<ext>`
 * (suffixe ?v= tolere) ET le fichier correspondant doit exister sur disque.
 * En cas d'ecart : Error listant les rangs fautifs (message actionnable).
 */
export function assertCatalogueAligne(contenuTexte, imagesDir = IMAGES_DIR) {
  const sansBom = String(contenuTexte).replace(/^﻿/, '');
  const m = sansBom.match(/produits\s*:\s*\[/);
  if (!m) throw new Error('Assertion anti-desync : tableau `produits: [` introuvable.');
  const debut = m.index + m[0].length;
  const fiches = [];
  let profondeur = 1, i = debut, blocDebut = -1, guillemet = null;
  for (; i < sansBom.length; i++) {
    const ch = sansBom[i];
    if (guillemet) {
      if (ch === '\\') { i++; continue; }
      if (ch === guillemet) guillemet = null;
      continue;
    }
    if (ch === '"' || ch === "'") { guillemet = ch; continue; }
    if (ch === '[' || ch === '{') {
      profondeur++;
      if (ch === '{' && profondeur === 2 && blocDebut === -1) blocDebut = i;
    } else if (ch === ']' || ch === '}') {
      if (ch === '}' && profondeur === 2 && blocDebut !== -1) {
        fiches.push(sansBom.slice(blocDebut, i + 1));
        blocDebut = -1;
      }
      profondeur--;
      if (profondeur === 0) break;
    }
  }
  const fautifs = [];
  const extOk = /^(jpg|jpeg|png|webp)$/i;
  fiches.forEach((bloc, idx) => {
    const rang = idx + 1;
    const mi = bloc.match(/image:\s*"([^"]+)"/);
    const champ = mi ? mi[1] : '(absent)';
    const sansQuery = String(champ).split('?')[0];
    const mf = sansQuery.match(/^images\/produit-(\d+)\.([A-Za-z0-9]+)$/);
    const attendu = `images/produit-${rang}.<ext>`;
    if (!mf || parseInt(mf[1], 10) !== rang || !extOk.test(mf[2])) {
      fautifs.push(`rang ${rang} : champ=${champ} (attendu ${attendu})`);
      return;
    }
    const fichier = path.join(imagesDir, `produit-${rang}.${mf[2]}`);
    if (!fs.existsSync(fichier)) {
      fautifs.push(`rang ${rang} : fichier manquant ${fichier} (champ=${champ})`);
    }
  });
  if (fautifs.length > 0) {
    throw new Error(`Assertion anti-desync ECHOUEE (${fautifs.length} rang(s)) : ` + fautifs.join(' ; '));
  }
  return { rangs: fiches.length, fautifs: 0 };
}

/**
 * ⚡ Moteur JavaScript de secours pour le décalage et l'insertion de produit
 */

/**
 * 🎬 Décale les vidéos d'un rang (N → N+1) lors d'une insertion en tête.
 * Miroir du shift images : itération N décroissant (aucun écrasement),
 * casse normalisée en minuscule (Produit-N.mp4 → produit-N+1.mp4).
 * Dossier absent, non-dossier ou vide → no-op (retour shifted:0, JAMAIS d'erreur).
 * Seuls les fichiers produit-N.mp4 sont décalés ; les variantes
 * produit-N-reel.mp4 (si un jour créées) sont volontairement ignorées
 * (scope mission vidéos 10/2026 — les reels se gèrent par montage dédié).
 * Chaque déplacement est journalisé (append) dans video-shifts.log.
 * @returns {{shifted:number, moves:Array<{from:string,to:string}>, noop:boolean}}
 */
export function decalerVideosInsert(videosDir = VIDEOS_DIR, logFile = VIDEO_SHIFTS_LOG) {
  const vide = { shifted: 0, moves: [], noop: true };
  if (!videosDir || !fs.existsSync(videosDir)) return vide;
  let stat = null;
  try { stat = fs.statSync(videosDir); } catch (e) { return vide; }
  if (!stat.isDirectory()) return vide;
  const pattern = /^produit-(\d+)\.mp4$/i;
  const items = [];
  for (const fname of fs.readdirSync(videosDir)) {
    const m = fname.match(pattern);
    if (m) {
      const num = parseInt(m[1], 10);
      if (num >= 1) items.push({ num, fname });
    }
  }
  if (items.length === 0) return vide;
  // Garde-fou : deux fichiers pour le même rang (ex. Produit-5.mp4 + produit-5.mp4)
  // s'écraseraient mutuellement → abort AVANT tout renommage.
  const nums = items.map(i => i.num);
  if (new Set(nums).size !== nums.length) {
    const doublons = nums.filter((n, i) => nums.indexOf(n) !== i);
    throw new Error(`[Vidéos] Doublons de rang détectés (${[...new Set(doublons)].join(', ')}) — décalage annulé, AUCUN fichier touché.`);
  }
  items.sort((a, b) => b.num - a.num); // décroissant : la cible N+1 est toujours libre
  const moves = [];
  for (const item of items) {
    const newFname = `produit-${item.num + 1}.mp4`;
    fs.renameSync(path.join(videosDir, item.fname), path.join(videosDir, newFname));
    moves.push({ from: item.fname, to: newFname });
  }
  try {
    fs.mkdirSync(path.dirname(logFile), { recursive: true });
    fs.appendFileSync(logFile, `[${new Date().toISOString()}] shift insert : ` + moves.map(m => `${m.from} → ${m.to}`).join(' ; ') + '\n', 'utf8');
  } catch (e) { /* journal non bloquant */ }
  return { shifted: moves.length, moves, noop: false };
}

/**
 * ⚡ Moteur JavaScript de secours pour le décalage et l'insertion de produit
 */
export function executeNodeShiftAndInsert(fichePath = FICHE_TXT) {
  if (!fs.existsSync(fichePath)) {
    throw new Error(`Fiche produit introuvable : ${fichePath}`);
  }

  const lines = fs.readFileSync(fichePath, 'utf-8').split('\n');
  const data = {};
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = line.match(/^([a-zA-Z0-9_]+)\s*:\s*(.*)$/);
    if (match) {
      let [, key, val] = match;
      val = val.trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      } else if (val.startsWith('[') && val.endsWith(']')) {
        try { val = JSON.parse(val); } catch (e) {}
      } else if (val.toLowerCase() === 'null') {
        val = null;
      } else if (val.toLowerCase() === 'true') {
        val = true;
      } else if (val.toLowerCase() === 'false') {
        val = false;
      }
      data[key] = val;
    }
  }

  const source = data.source;
  if (!source || !fs.existsSync(source)) {
    throw new Error(`Fichier image source introuvable : ${source}`);
  }

  if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
  }

  // Backup prealable obligatoire (mission 26/09) : contenu.js avant toute ecriture.
  const backupDir = backupContenuAvantInsert('pre-insert');
  const renommages = []; // { from, to } — ordre descendant, rollback en sens inverse
  let p1Ecrase = false;
  let nomInsere = 'Nouveau Tableau'; // hisse hors du try (return en a besoin)
  let cibleInseree = '';
  let shiftedCount = 0;
  let shiftedVideosCount = 0;
  const videoRenommages = []; // { from, to } absolus — rollback en sens inverse
  try {
  // Décalage des images : ordre DESCENDANT garanti par insertion-remap.js
  // (queue → tête) — jamais produit-0, aucune cible écrasée, zéro doublon.
  const resImages = decalerImagesInsert(IMAGES_DIR);
  for (const m of resImages.moves) {
    renommages.push({ from: m.from, to: m.to });
  }
  shiftedCount = resImages.shifted;

  // 🎬 Cause racine (mission vidéos 10/2026) : les vidéos suivent le même
  // décalage que les images. Dossier absent/vide → no-op. Échec → throw
  // (rollback global ci-dessous, vidéos incluses).
  const resVideos = decalerVideosInsert();
  shiftedVideosCount = resVideos.shifted;
  for (const m of resVideos.moves) {
    videoRenommages.push({ from: path.join(VIDEOS_DIR, m.from), to: path.join(VIDEOS_DIR, m.to) });
  }

  const sourceExt = path.extname(source).toLowerCase() || '.jpg';
  const targetP1 = path.join(IMAGES_DIR, `produit-1${sourceExt}`);
  fs.copyFileSync(source, targetP1);
  p1Ecrase = true;
  const targetImageRel = `images/produit-1${sourceExt}`;
  cibleInseree = targetImageRel;

  // Mettre à jour contenu.js
  if (!fs.existsSync(CONTENU_JS)) {
    throw new Error(`contenu.js introuvable : ${CONTENU_JS}`);
  }

  let content = fs.readFileSync(CONTENU_JS, 'utf-8');

  // Décaler les images existantes dans contenu.js
  const nums = new Set();
  const regexNums = /images\/produit-(\d+)\.(?:jpg|jpeg|png|webp)/g;
  let rm;
  while ((rm = regexNums.exec(content)) !== null) {
    nums.add(parseInt(rm[1], 10));
  }
  const sortedNums = Array.from(nums).sort((a, b) => b - a);
  for (const n of sortedNums) {
    if (n >= 1) {
      content = content.replace(new RegExp(`images/produit-${n}\\.([a-zA-Z0-9]+)`, 'g'), `images/produit-${n + 1}.$1`);
    }
  }

  const nom = data.nom || 'Nouveau Tableau';
  nomInsere = nom;
  const desc = data.description || '';
  const cat = data.categorie || 'autres';
  const type = data.type || cat;
  const style = data.style || 'traditionnel';
  const env = data.environnement || 'salon';
  const fallback = data.imageFallback || '🎨';
  // Orientation de l'œuvre lue depuis la fiche IA (le mockup est souvent
  // carré : se fier à ses dimensions seules produisait un « carre » erroné).
  const orientationLue = normaliserOrientationOffre(data.orientation);
  // Prix/matiere JAMAIS herites (mission MICRO 26/09) : la fiche peut porter le
  // prix brut Groq (ex. 180 MAD, valeur de l'ancienne tete) — il est IGNORE et
  // recalcule comme plancher tarifs.json depuis la classification (matiere x
  // montage x panneaux). Matiere inconnue -> throw (rollback).
  const mat = data.materiauRecommande || 'Toile Canvas';
  const montage = data.montageRecommande || montagesAutorises()[0] || null;
  if (!montage) {
    throw new Error('Aucun montage exploitable dans contenu.js — insertion refusée.');
  }
  const panneauxDeclares = Number(data.panneaux);
  const panneauxInsert = Number.isFinite(panneauxDeclares) && panneauxDeclares > 0
    ? panneauxDeclares
    : (data.triptyque === true || data.triptyque === 'true' ? 3 : 1);
  // Le champ `panneaux` fait foi (D4) : 2/4 n'est JAMAIS écrasé ; la fiche est
  // marquée metaIncertaine et une entrée d'alerte est journalisée.
  const panneauxIncertaine = panneauxInsert !== 1 && panneauxInsert !== 3;
  const triptyque = panneauxInsert === 3;
  const metaIncertaine = data.metaIncertaine === true || data.metaIncertaine === 'true' || panneauxIncertaine;
  if (panneauxIncertaine) {
    journaliserAlerteFiche({
      type: 'META_INCERTAINE',
      date: new Date().toISOString(),
      produit: 'produit-1',
      nom,
      panneaux: panneauxInsert,
      motif: 'panneaux hors {1,3} — fiche marquée metaIncertaine, à arbitrer',
      statut: 'alerte'
    });
  }
  // `prix` de contenu.js = PLANCHER RÉEL de la combinaison, jamais la
  // référence publique 335/670 calculée à l'affichage. Le format de plancher
  // suit l'orientation (40×50 ou plus petit carré) et inclut la finition.
  const grilleTarifs = lireTarifs();
  const formatPlancher = panneauxInsert === 3
    ? FORMAT_PLANCHER
    : formatPlancherPourOrientation(grilleTarifs, orientationLue);
  const prixPlancher = prixCombinaisonTarifs(mat, montage, panneauxInsert, formatPlancher, grilleTarifs);
  const prix = libellePrixPlancher(prixPlancher);
  const badge = data.badge ? `"${data.badge}"` : 'null';
  const couleurs = Array.isArray(data.couleurs) ? data.couleurs : ['Beige', 'Doré', 'Noir'];
  const couleursStr = JSON.stringify(couleurs);
  const ambiance = data.ambiance || 'Chaleureuse et authentique';

  const ligneOrientation = orientationLue ? `\n      orientation: "${orientationLue}",` : '';
  const newBlock = `    {\n      nom: "${nom.replace(/"/g, '\\"')}",\n      description: "${desc.replace(/"/g, '\\"')}",\n      categorie: "${cat}",\n      type: "${type}",\n      style: "${style}",\n      environnement: "${env}",\n      image: "${targetImageRel}",\n      imageFallback: "${fallback}",\n      prix: "${prix}",\n      badge: ${badge},\n      materiauRecommande: "${mat}",\n      montageRecommande: "${montage}",${ligneOrientation}\n      panneaux: ${panneauxInsert},\n      triptyque: ${triptyque},\n      metaIncertaine: ${metaIncertaine},\n      couleurs: ${couleursStr},\n      ambiance: "${ambiance.replace(/"/g, '\\"')}"\n    },`;

  const match = content.match(/(produits\s*:\s*\[)/);
  if (!match) {
    throw new Error("Tableau `produits: [` introuvable dans contenu.js");
  }

  const insertPos = match.index + match[0].length;
  content = content.slice(0, insertPos) + '\n' + newBlock + content.slice(insertPos);

  fs.writeFileSync(CONTENU_JS, content, 'utf-8');

  // Assertion post-insertion (mission 26/09) : rang r = fiche r = image r,
  // sinon abort + rollback + message actionnable. Ne pas desactiver.
  assertCatalogueAligne(content, IMAGES_DIR);
  // Assertion prix/matiere (mission MICRO 26/09) : la fiche inseree porte le
  // plancher tarifs.json, jamais le prix de l'ancienne tete.
  {
    const m1 = content.match(/produits\s*:\s*\[\s*\{([\s\S]*?)\n    \},/);
    const bloc1 = m1 ? m1[1] : '';
    const prixEcrit = (bloc1.match(/prix:\s*"([^"]+)"/) || [])[1] || '(absent)';
    const prixAttendu = libellePrixPlancher(prixPlancher);
    if (prixEcrit !== prixAttendu) {
      throw new Error(`Assertion prix ECHOUEE rang 1 : ecrit « ${prixEcrit} » (attendu « ${prixAttendu} » = plancher ${mat} x ${montage} x ${panneauxInsert} panneau(x), repère ${FORMAT_PLANCHER}).`);
    }
  }
  } catch (err) {
    // Rollback : supprimer la copie produit-1, inverser les renommages
    // (vidéos puis images), restaurer contenu.js depuis le backup, puis echec explicite.
    try { if (p1Ecrase) fs.unlinkSync(path.join(IMAGES_DIR, `produit-1${path.extname(source).toLowerCase() || '.jpg'}`)); } catch (e) {}
    for (let k = videoRenommages.length - 1; k >= 0; k--) {
      try { fs.renameSync(videoRenommages[k].to, videoRenommages[k].from); } catch (e) {}
    }
    for (let k = renommages.length - 1; k >= 0; k--) {
      try { fs.renameSync(renommages[k].to, renommages[k].from); } catch (e) {}
    }
    try { fs.copyFileSync(path.join(backupDir, 'contenu.js'), CONTENU_JS); } catch (e) {}
    throw new Error(`[Anti-desync] Insertion ANNULEE + rollback (backup: ${backupDir}). Cause : ${err && err.message ? err.message : err}`);
  }

  // Cache-bust : le chemin insertion ne l'appelait pas (?v= perime le 26/09).
  // Echec non bloquant (donnees deja verifiees par l'assertion).
  try {
    bumpCacheBust();
  } catch (e) {
    console.warn(`[Node Engine] bumpCacheBust ignore : ${e && e.message ? e.message : e}`);
  }

  return {
    code: 0,
    stdout: `[Node Engine] ✅ ${shiftedCount} images décalées avec succès.\n[Node Engine] 🎬 ${shiftedVideosCount} vidéos décalées avec succès.\n[Node Engine] ✅ Nouveau tableau « ${nomInsere} » inséré en position n°1 dans contenu.js (${cibleInseree}).\n`,
    stderr: ''
  };
}

/**
 * 🐍 Exécute le moteur Python racine `python ../ajouter_produit_auto.py` (avec fallback Node)
 */
export function runPythonEngine() {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(PYTHON_SCRIPT)) {
      console.log(`[Engine] Script Python introuvable, exécution via le moteur JavaScript intégré...`);
      try {
        const result = executeNodeShiftAndInsert();
        return resolve(result);
      } catch (err) {
        return reject(err);
      }
    }

    const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';

    // DEP0190 : spawn SANS shell (args en tableau, pas d'interpreteur).
    const child = spawn(pythonCmd, [PYTHON_SCRIPT], {
      cwd: ROOT_DIR,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (data) => {
      stdout += data.toString('utf-8');
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString('utf-8');
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve({ code, stdout, stderr });
      } else {
        console.warn(`[Python Engine] Erreur Python (Code ${code}), basculement vers le moteur JavaScript : ${stderr || stdout}`);
        try {
          const result = executeNodeShiftAndInsert();
          resolve(result);
        } catch (nodeErr) {
          reject(new Error(`Erreur Python (${code}) et échec fallback Node : ${nodeErr.message}`));
        }
      }
    });

    child.on('error', (err) => {
      console.warn(`[Python Engine] Impossible de lancer Python (${pythonCmd}) : ${err.message}, basculement vers le moteur JavaScript...`);
      try {
        const result = executeNodeShiftAndInsert();
        resolve(result);
      } catch (nodeErr) {
        reject(new Error(`Erreur commande Python et échec fallback Node : ${nodeErr.message}`));
      }
    });
  });
}

/**
 * Enregistrement dans le journal d'historique (JSON + TXT)
 */
export function appendToJournal(entry) {
  let history = [];
  try {
    if (fs.existsSync(JOURNAL_JSON)) {
      history = JSON.parse(fs.readFileSync(JOURNAL_JSON, 'utf-8'));
    }
  } catch (e) {
    history = [];
  }
  history.unshift(entry);
  fs.writeFileSync(JOURNAL_JSON, JSON.stringify(history, null, 2), 'utf-8');

  const txtLine = entry.type === 'REMPLACEMENT'
    ? `[${entry.date}] REMPLACEMENT ${entry.produit || 'produit-N'} : « ${entry.ancienNom} » → « ${entry.nouveauNom} » | Prix saisi : ${entry.prix} | Sauvegarde : ${entry.backupFolder} | Statut : ${entry.statut}\n` +
      `  ↳ Détails : Catégorie: ${entry.champs.categorie} | Style: ${entry.champs.style} | Pièce: ${entry.champs.environnement} | Matériau: ${entry.champs.materiauRecommande} | Finition: ${entry.champs.montageRecommande} | Couleurs: ${JSON.stringify(entry.champs.couleurs)}\n\n`
    : `[${entry.date}] NOUVEAU TABLEAU N°1 : « ${entry.nouveauNom} » (Ancien n°1 : « ${entry.ancienNom} ») | Sauvegarde : ${entry.backupFolder} | Statut : ${entry.statut}\n` +
      `  ↳ Détails : Catégorie: ${entry.champs.categorie} | Style: ${entry.champs.style} | Pièce: ${entry.champs.environnement} | Matériau: ${entry.champs.materiauRecommande} | Finition: ${entry.champs.montageRecommande} | Couleurs: ${JSON.stringify(entry.champs.couleurs)}\n\n`;

  try {
    fs.appendFileSync(JOURNAL_TXT, txtLine, 'utf-8');
  } catch (e) {
    console.error('Erreur écriture journal TXT:', e);
  }
}

/**
 * Alerte de fiche (metaIncertaine, panneaux hors {1,3}…) : entrée JSON seule,
 * sans le gabarit TXT des insertions/remplacements.
 */
export function journaliserAlerteFiche(entry) {
  try {
    let history = [];
    if (fs.existsSync(JOURNAL_JSON)) {
      try { history = JSON.parse(fs.readFileSync(JOURNAL_JSON, 'utf-8')); } catch (e) { history = []; }
    }
    if (!Array.isArray(history)) history = [];
    history.unshift(entry);
    fs.writeFileSync(JOURNAL_JSON, JSON.stringify(history, null, 2), 'utf-8');
  } catch (e) {
    console.warn('[journal] alerte fiche non écrite :', e.message);
  }
}

/**
 * Lecture du journal
 */
export function getJournalHistory() {
  try {
    if (fs.existsSync(JOURNAL_JSON)) {
      return JSON.parse(fs.readFileSync(JOURNAL_JSON, 'utf-8'));
    }
  } catch (e) {
    console.error('Erreur lecture journal JSON:', e);
  }
  return [];
}

/**
 * Liste des sauvegardes
 */
export function listBackups() {
  try {
    if (!fs.existsSync(BACKUPS_DIR)) return [];
    const dirs = fs.readdirSync(BACKUPS_DIR);
    return dirs
      .filter(d => d.startsWith('backup_'))
      .sort()
      .reverse()
      .map(name => {
        const fullPath = path.join(BACKUPS_DIR, name);
        const stats = fs.statSync(fullPath);
        return {
          id: name,
          name,
          date: stats.mtime,
          formattedDate: stats.mtime.toLocaleString('fr-FR')
        };
      });
  } catch (e) {
    return [];
  }
}

/**
 * Restauration d'une sauvegarde
 */
export function restoreBackup(backupName) {
  const backupFolder = path.join(BACKUPS_DIR, backupName);
  if (!fs.existsSync(backupFolder)) {
    throw new Error(`La sauvegarde ${backupName} est introuvable.`);
  }

  const restored = [];
  for (const file of fs.readdirSync(backupFolder)) {
    const src = path.join(backupFolder, file);
    const dest = file === 'ajouter_produit_auto.txt'
      ? path.join(ROOT_DIR, file)
      : path.join(SITE_DIR, file);

    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dest);
      restored.push(file);
    }
  }

  return {
    success: true,
    backupName,
    restored
  };
}

/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🚀 PIPELINE COMPLET D'INTÉGRATION AUTOMATIQUE
 * ═══════════════════════════════════════════════════════════════════════════
 */
export async function executeAutoIntegration() {
  // 1. Détection de la maquette dans images/produit-0.jpg
  const pending = detectPendingMockup();
  if (!pending.exists) {
    throw new Error("Aucune maquette `produit-0` détectée dans `site-web/images/`. Déposez une image avant de lancer.");
  }

  const currentCatalogBefore = getCurrentCatalog();
  const ancienNumero1 = currentCatalogBefore.length > 0 ? currentCatalogBefore[0].nom : 'Aucun tableau précédent';

  // 2. VRAIE Analyse Visuelle par Groq Vision (bloquant si clé absente ou échec)
  const champs = await analyzeMockupWithAI(pending.fullPath);

  // 3. Sauvegarde préalable de sécurité
  const backupResult = createSecurityBackup();

  // 4. Écriture de la fiche dans ../ajouter_produit_auto.txt à la racine
  writeFicheTxt(champs, pending.fullPath);

  // 5. Exécution du moteur Python racine (décalage + insertion dans contenu.js)
  const pyResult = await runPythonEngine();

  // 6. Nettoyage de la maquette temporaire pour réarmer la Tour
  try {
    if (fs.existsSync(pending.fullPath)) {
      fs.unlinkSync(pending.fullPath);
    }
  } catch (e) {
    console.warn('Nettoyage maquette temporaire:', e.message);
  }
  clearPendingMeta();

  // 7. Enregistrement dans le journal
  const now = new Date();
  const journalEntry = {
    id: `integ_${Date.now()}`,
    date: now.toLocaleString('fr-FR'),
    isoDate: now.toISOString(),
    nouveauNom: champs.nom,
    ancienNom: ancienNumero1,
    backupFolder: backupResult.relativeFolder,
    champs,
    pythonOutput: pyResult.stdout,
    statut: 'Intégration Réussie via Groq Vision & moteur JavaScript (Python quarantiné, audit 24/09)'
  };
  appendToJournal(journalEntry);

  return {
    success: true,
    nouveauNom: champs.nom,
    ancienNom: ancienNumero1,
    rang: 1,
    champs,
    targetImageRel: 'images/produit-1.jpg',
    backupFolder: backupResult.relativeFolder,
    pythonOutput: pyResult.stdout,
    messageClair: `Le tableau « ${champs.nom} » (Catégorie : ${champs.categorie}, Matériau : ${champs.materiauRecommande}) est désormais n°1 du catalogue ! Le moteur JavaScript a décalé les anciens tableaux sans aucune perte (Python quarantiné, audit 24/09).`
  };
}
// ═══════════════════════════════════════════════════════════════════════════
// 🔁 PIPELINE COMPLET — MODE REMPLACEMENT AUTOMATIQUE (SANS DÉCALAGE)
// ═══════════════════════════════════════════════════════════════════════════
// 1. Drop droit → staging images/_staging/produit-N.<ext> (image vivante JAMAIS touchée)
// 2. « Lancer remplacer_produit_auto » → prepareReplacement() → aperçu + fiche pré-remplie
// 3. « Régénérer la fiche produit » → regenerateFiche() → IA vision (prix préservé)
// 4. « Déployer » → executeReplacement() → backup horodaté + copie image + réécriture
//    fiche N (ZÉRO décalage) + journal + commit/push site-web + purge staging
// 5. « Annuler » → clearReplacementStaging() → ZÉRO écriture durable
// ═══════════════════════════════════════════════════════════════════════════

/**
 * 👁️ Aperçu de remplacement (préparation du panneau côté UI).
 * Analyse IA vision de l'image staging (réutilise analyzeMockupWithAI),
 * prix pré-rempli = ANCIEN prix du rang N (modifiable côté UI).
 */
export async function prepareReplacement() {
  const meta = readPendingMeta();
  if (!meta || meta.mode !== 'replace' || !meta.productRank) {
    throw new Error('Aucune maquette de remplacement en attente. Déposez un fichier nommé produit-N.ext.');
  }
  const staging = detectReplacementStaging();
  if (!staging.exists || !fs.existsSync(staging.fullPath)) {
    throw new Error('Aucune maquette de remplacement détectée dans site-web/images/_staging/.');
  }
  const catalog = getCurrentCatalog();
  const rank = Number(meta.productRank);
  if (!Number.isInteger(rank) || rank < 1 || rank > catalog.length) {
    throw new Error(`produit-${rank} introuvable (catalogue : 1..${catalog.length}) — dépôt annulé`);
  }

  let champs = meta.aiChamps;
  if (!champs) {
    champs = await analyzeMockupWithAI(staging.fullPath);
    meta.aiChamps = champs;
    writePendingMeta(meta);
  }

  const oldProduct = catalog[rank - 1];
  return {
    success: true,
    mode: 'replace',
    productRank: rank,
    originalName: meta.originalName || staging.filename,
    currentImageUrl: oldProduct.image || `images/produit-${rank}.jpg`,
    droppedImageUrl: staging.url,
    oldPrix: oldProduct.prix || 'Prix sur demande',
    oldProduct,
    newChamps: JSON.parse(JSON.stringify(champs))
  };
}

/**
 * ♻️ Régénère la fiche produit via IA vision : TOUS les champs sont réécrits
 * SAUF le prix saisi (prixCourant) qui est préservé tel quel.
 */
export async function regenerateFiche(prixCourant) {
  const meta = readPendingMeta();
  if (!meta || meta.mode !== 'replace' || !meta.productRank) {
    throw new Error('Aucune maquette de remplacement en attente. Déposez un fichier nommé produit-N.ext.');
  }
  const staging = detectReplacementStaging();
  if (!staging.exists || !fs.existsSync(staging.fullPath)) {
    throw new Error('Aucune maquette de remplacement en staging.');
  }
  const champs = await analyzeMockupWithAI(staging.fullPath);
  if (typeof prixCourant === 'string' && prixCourant.trim()) {
    champs.prix = prixCourant.trim();
  }
  meta.aiChamps = champs;
  writePendingMeta(meta);
  return {
    success: true,
    productRank: Number(meta.productRank),
    newChamps: JSON.parse(JSON.stringify(champs)),
    prixPreserve: champs.prix
  };
}

/**
 * 🗂️ Sauvegarde horodatée de sécurité dédiée au remplacement :
 * contenu.js + ancienne image du rang N + image de remplacement en staging.
 */
export function createReplacementBackup(productRank) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}h${pad(now.getMinutes())}m${pad(now.getSeconds())}s`;
  const backupFolder = path.join(BACKUPS_DIR, `backup_${timestamp}_replacement_p${productRank}`);
  fs.mkdirSync(backupFolder, { recursive: true });

  const filesToCheck = ['contenu.js', 'site-config.js', 'index.html', 'materials.html', 'process.html', 'privacy.html'];
  for (const f of filesToCheck) {
    const src = path.join(SITE_DIR, f);
    if (fs.existsSync(src)) {
      try { fs.copyFileSync(src, path.join(backupFolder, f)); } catch (e) { /* copie best-effort */ }
    }
  }

  const catalog = getCurrentCatalog();
  const oldProduct = catalog[productRank - 1] || {};
  const oldImgName = path.basename(oldProduct.image || '');
  if (oldImgName) {
    const oldImgFull = path.join(IMAGES_DIR, oldImgName);
    if (fs.existsSync(oldImgFull)) {
      try { fs.copyFileSync(oldImgFull, path.join(backupFolder, `images_${oldImgName}`)); } catch (e) { console.warn('Snapshot image remplacement:', e.message); }
    }
  }

  const staging = detectReplacementStaging();
  if (staging.exists && fs.existsSync(staging.fullPath)) {
    try { fs.copyFileSync(staging.fullPath, path.join(backupFolder, `images_staging_${staging.filename}`)); } catch (e) { /* best effort */ }
  }

  return { backupFolder, relativeFolder: path.basename(backupFolder), timestamp, productRank };
}

/**
 * 🔗 FUSION — extrait les propriétés de premier niveau { clé: valeur brute }
 * d'un bloc objet `{ … }` (respecte chaînes quotées et accolades/crochets
 * imbriqués). Sert à préserver les champs éditoriaux NON gérés par le gabarit
 * d'édition (ex. `panneaux`) lors d'une réécriture de fiche.
 */
function extrairePropsNiveau1(bloc) {
  const props = [];
  let depth = 0, propDebut = -1;
  let inQuote = null;
  for (let i = 0; i < bloc.length; i++) {
    const c = bloc[i];
    if (inQuote) {
      if (c === '\\') { i++; continue; }
      if (c === inQuote) inQuote = null;
      continue;
    }
    if (c === '"' || c === "'") { inQuote = c; continue; }
    if (c === '{' || c === '[') { depth++; continue; }
    if (c === '}' || c === ']') {
      depth--;
      if (depth === 0 && propDebut >= 0) {
        // dernière propriété (sans virgule) juste avant l'accolade fermante
        const morceau = bloc.slice(propDebut, i);
        const p = morceau.indexOf(':');
        if (p > 0) props.push({ cle: morceau.slice(0, p).trim(), brut: morceau.slice(p + 1).trim() });
        propDebut = -1;
      }
      continue;
    }
    if (depth === 1) {
      if (propDebut < 0 && !/\s/.test(c)) propDebut = i;
      if (c === ',' && propDebut >= 0) {
        const morceau = bloc.slice(propDebut, i);
        const p = morceau.indexOf(':');
        if (p > 0) props.push({ cle: morceau.slice(0, p).trim(), brut: morceau.slice(p + 1).trim() });
        propDebut = -1;
      }
    }
  }
  return props;
}

/**
 * ✍️ Réécriture de la fiche N dans contenu.js (préservation BOM + CRLF),
 * AUCUN décalage : les autres fiches restent littéralement inchangées.
 */
export function rewriteProductAtRank(productRank, champs, newImageRel) {
  const catalog = getCurrentCatalog();
  if (!Number.isInteger(productRank) || productRank < 1 || productRank > catalog.length) {
    throw new Error(`produit-${productRank} introuvable (catalogue : 1..${catalog.length}) — dépôt annulé`);
  }
  const oldProduct = catalog[productRank - 1] || {};
  if (!fs.existsSync(CONTENU_JS)) throw new Error(`contenu.js introuvable : ${CONTENU_JS}`);

  // 🛡️ Garde-fou atomique : ne JAMAIS écrire contenu.js si l'image cible du remplacement
  // est absente du disque (sinon fiche publiée avec une image 404 sur le site déployé).
  if (newImageRel && !fs.existsSync(path.resolve(SITE_DIR, newImageRel))) {
    throw new Error(`copie d'image échouée : l'image cible « ${newImageRel} » est introuvable sur le disque — contenu.js LAISSÉ INTACT, staging conservé.`);
  }

  const raw = fs.readFileSync(CONTENU_JS, 'utf-8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const hasBom = raw.startsWith('\uFEFF');
  const bodyStart = hasBom ? raw.slice(1) : raw;

  const arrayMatch = bodyStart.match(/(produits\s*:\s*\[)/);
  if (!arrayMatch) throw new Error("Tableau `produits: [` introuvable dans contenu.js — abandon du remplacement.");
  const arrayStart = arrayMatch.index + arrayMatch[0].length;
  const blockArea = bodyStart.slice(arrayStart);
  const objectRegex = /\{([\s\S]*?)\}(?=,|\s*\]|$)/g;
  const objects = [];
  let m;
  while ((m = objectRegex.exec(blockArea)) !== null) {
    objects.push({ start: arrayStart + m.index, end: arrayStart + m.index + m[0].length });
  }
  if (productRank < 1 || productRank > objects.length) {
    throw new Error(`produit-${productRank} introuvable dans le catalogue (1..${objects.length}) — dépôt annulé`);
  }
  const target = objects[productRank - 1];

  // 🔗 FUSION (correctif régression) : toute propriété de la fiche existante
  // NON gérée par le gabarit ci-dessous (ex. champ éditorial `panneaux`) est
  // réinjectée TELLE QUELLE dans la fiche réécrite — l'édition ne peut plus
  // faire perdre panneaux/matière/montage ni aucun champ futur.
  const CLES_GABARIT = new Set([
    'nom', 'description', 'categorie', 'type', 'style', 'environnement', 'image',
    'imageFallback', 'prix', 'badge', 'materiauRecommande',
    'montageRecommande', 'orientation', 'panneaux', 'triptyque', 'metaIncertaine',
    'couleurs', 'ambiance'
  ]);
  const blocExistant = bodyStart.slice(target.start, target.end);
  const propsPreservees = extrairePropsNiveau1(blocExistant)
    .filter((p) => !CLES_GABARIT.has(p.cle) && p.brut && p.brut !== 'undefined')
    .map((p) => `      ${p.cle}: ${p.brut},`);

  const clean = (val) => String(val ?? '').replace(/"/g, '\\"').replace(/\r?\n/g, ' ').trim();
  const couleurs = Array.isArray(champs.couleurs)
    ? `[${champs.couleurs.map((c) => `"${clean(c)}"`).join(', ')}]`
    : `["${clean(champs.couleurs)}"]`;
  const badge = champs.badge ? `"${clean(champs.badge)}"` : 'null';
  const type = champs.type || oldProduct.type || champs.categorie || oldProduct.categorie || 'autres';
  const panneaux = Number.isFinite(Number(champs.panneaux)) && Number(champs.panneaux) > 0
    ? Number(champs.panneaux)
    : (Number.isFinite(Number(oldProduct.panneaux)) && Number(oldProduct.panneaux) > 0
      ? Number(oldProduct.panneaux)
      : (oldProduct.triptyque ? 3 : 1));
  // `panneaux` fait foi (D4) : 1 ⇒ uni, 3 ⇒ triptyque, 2/4 ⇒ incertain (jamais écrasé).
  const panneauxIncertaine = panneaux !== 1 && panneaux !== 3;
  const triptyque = panneaux === 3;
  const metaIncertaine = (champs.metaIncertaine != null
    ? (champs.metaIncertaine === true || champs.metaIncertaine === 'true')
    : oldProduct.metaIncertaine === true) || panneauxIncertaine;
  if (panneauxIncertaine) {
    journaliserAlerteFiche({
      type: 'META_INCERTAINE',
      date: new Date().toISOString(),
      produit: 'produit-' + productRank,
      nom: champs.nom || oldProduct.nom || null,
      panneaux,
      motif: 'panneaux hors {1,3} — fiche marquée metaIncertaine, à arbitrer',
      statut: 'alerte'
    });
  }

  const fields = [
    `nom: "${clean(champs.nom)}"`,
    `description: "${clean(champs.description)}"`,
    `categorie: "${clean(champs.categorie)}"`,
    `type: "${clean(type)}"`,
    `style: "${clean(champs.style)}"`,
    `environnement: "${clean(champs.environnement)}"`,
    `image: "${newImageRel || (oldProduct.image || `images/produit-${productRank}.jpg`)}"`,
    `imageFallback: "${clean(champs.imageFallback || oldProduct.imageFallback || '🎨')}"`,
    `prix: "${clean(champs.prix)}"`,
    `badge: ${badge}`,
    `materiauRecommande: "${clean(champs.materiauRecommande)}"`,
    `montageRecommande: "${clean(champs.montageRecommande)}"`,
    `orientation: "${clean(champs.orientation || oldProduct.orientation || 'portrait')}"`,
    `panneaux: ${panneaux}`,
    `triptyque: ${triptyque}`,
    `metaIncertaine: ${metaIncertaine}`,
    `couleurs: ${couleurs}`,
    `ambiance: "${clean(champs.ambiance)}"`
  ];

  const lignes = fields.map((f) => `      ${f},`).concat(propsPreservees);
  const newBlock = `{${eol}${lignes.join(eol)}${eol}    }`;
  const newContent = bodyStart.slice(0, target.start) + newBlock + bodyStart.slice(target.end);
  fs.writeFileSync(CONTENU_JS, (hasBom ? '\uFEFF' : '') + newContent, 'utf-8');

  // 💨 Cache-bust dynamique (MICRO 24/09) : ?v= recalculé après chaque réécriture.
  const cacheBust = bumpCacheBust();

  return { code: 0, productRank, newImageRel, oldImageRel: oldProduct.image || '', cacheBust };
}

/**
 * 💨 Cache-bust dynamique (MICRO 24/09) : recalcule le hash court (8 hex sha256)
 * de contenu.js ET injection-contenu.js et remplace leur ?v= dans
 * SITE_DIR/index.html et <racine>/dashboard/dashboard.html.
 * Regex : contenu\.js\?v=[0-9a-f]+ (idem injection) — ne touche rien si aucun
 * ?v= présent ; index.html/dashboard.html sont réécrits à l'identique sinon
 * (EOL/BOM intacts : remplacement regex seul, sans reformatage).
 */
export function bumpCacheBust() {
  const sha8 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
  const contenuHash = sha8(CONTENU_JS);
  const injectionPath = path.join(SITE_DIR, 'injection-contenu.js');
  const injectionHash = fs.existsSync(injectionPath) ? sha8(injectionPath) : null;
  const cibles = [
    path.join(SITE_DIR, 'index.html'),
    path.join(ROOT_DIR, 'dashboard', 'dashboard.html')
  ];
  const fichiersModifies = [];
  for (const f of cibles) {
    if (!fs.existsSync(f)) continue;
    const avant = fs.readFileSync(f, 'utf-8');
    let apres = avant.replace(/contenu\.js\?v=[0-9a-f]+/g, `contenu.js?v=${contenuHash}`);
    if (injectionHash) apres = apres.replace(/injection-contenu\.js\?v=[0-9a-f]+/g, `injection-contenu.js?v=${injectionHash}`);
    if (apres !== avant) {
      fs.writeFileSync(f, apres, 'utf-8');
      fichiersModifies.push(path.relative(ROOT_DIR, f).replace(/\\/g, '/'));
    }
  }
  return { contenuHash, injectionHash, fichiersModifies };
}
/**
 * 🔐 SHA256 d'un fichier (lecture synchrone par blocs). Source de vérité de la
 * vérification atomique du déploiement : la maquette staging et le fichier vivant
 * doivent être identiques octet-pour-octet avant toute écriture de contenu.js.
 */
export function sha256File(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`fichier introuvable : ${filePath}`);
  }
  const stat = fs.statSync(filePath);
  if (!stat.isFile() || stat.size <= 0) {
    throw new Error(`fichier vide ou invalide : ${filePath}`);
  }
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
  try {
    const size = stat.size;
    const buf = Buffer.alloc(Math.min(1024 * 1024, size));
    let pos = 0;
    while (pos < size) {
      const read = fs.readSync(fd, buf, 0, buf.length, pos);
      if (read <= 0) break;
      hash.update(read === buf.length ? buf : buf.subarray(0, read));
      pos += read;
    }
    return hash.digest('hex');
  } finally {
    fs.closeSync(fd);
  }
}
/**
 * 🚀 EXÉCUTION COMPLÈTE DU MODE REMPLACEMENT (« Déployer ») — ATOMIQUE et VÉRIFIÉ :
 * sauvegarde horodatée → copie staging → images/produit-N.<ext> avec vérification SHA256
 * immédiate (maquette identique à l'existante ou copie corrompue ⇒ ABORT complet :
 * contenu.js intact, staging conservé) → suppression éventuelle de l'ancienne extension
 * APRÈS vérification → réécriture fiche N (ZÉRO décalage, badge « Nouveau ») → journal
 * « REMPLACEMENT produit-N » (avec SHA256) → staging vidé → commit + push site-web.
 */
export async function executeReplacement(productRank, prixSaisi, uiChamps) {
  const meta = readPendingMeta();
  if (!meta || meta.mode !== 'replace' || !meta.productRank) {
    throw new Error('Aucune maquette de remplacement en attente. Déposez un fichier nommé produit-N.ext.');
  }
  const catalog = getCurrentCatalog();
  const rank = Number(productRank);
  if (!Number.isInteger(rank) || rank < 1 || rank > catalog.length) {
    throw new Error(`produit-${rank} introuvable (catalogue : 1..${catalog.length}) — dépôt annulé`);
  }
  const staging = detectReplacementStaging();
  if (!staging.exists || !fs.existsSync(staging.fullPath)) {
    throw new Error('Aucune maquette de remplacement détectée dans site-web/images/_staging/.');
  }
  const oldProduct = catalog[rank - 1] || {};

  // 1. Fiche : champs UI si fournis, sinon analyse IA cachée, sinon IA vision à la volée
  let champs = null;
  if (uiChamps && typeof uiChamps === 'object' && (uiChamps.nom || uiChamps.description)) {
    champs = JSON.parse(JSON.stringify(uiChamps));
  }
  if (!champs && meta.aiChamps) champs = JSON.parse(JSON.stringify(meta.aiChamps));
  if (!champs) champs = await analyzeMockupWithAI(staging.fullPath);

  champs.prix = (typeof prixSaisi === 'string' && prixSaisi.trim())
    ? prixSaisi.trim()
    : (oldProduct.prix || champs.prix || 'Prix sur demande');
  champs.badge = 'Nouveau';

  // 2. Sauvegarde horodatée (ancienne image + contenu.js + staging) AVANT toute modification
  const backupResult = createReplacementBackup(rank);

  // 3. Copie staging → image vivante images/produit-N.<ext> — ATOMIQUE et VÉRIFIÉE (SHA256)
  const newExt = staging.ext || path.extname(oldProduct.image || '') || '.jpg';
  const newName = `produit-${rank}${newExt}`;
  const newImageRel = `images/${newName}`;
  const targetFull = path.join(IMAGES_DIR, newName);
  const oldImgName = path.basename(oldProduct.image || '');
  const oldImgFull = oldImgName ? path.join(IMAGES_DIR, oldImgName) : null;

  if (!fs.existsSync(IMAGES_DIR)) fs.mkdirSync(IMAGES_DIR, { recursive: true });

  // 3a. Hash SHA256 de la maquette staging (source de vérité du déploiement)
  let stagingHash;
  try {
    stagingHash = sha256File(staging.fullPath);
  } catch (e) {
    throw new Error(`copie d'image échouée : maquette staging « ${staging.filename} » illisible (${e.message}) — ABORT complet : contenu.js inchangé, staging conservé.`);
  }

  // 3b. 🛡️ Garde-fou anti-régression (run 3d84f72 du 10/09/2026) : refuser une maquette
  //     staging identique à l'image vivante qu'elle remplace. Sinon la copie « réussit »
  //     sans rien changer, git ne stage aucune image, et le commit publie la nouvelle
  //     fiche produit avec l'ANCIENNE image (fiche/image désynchronisés).
  if (oldImgFull && fs.existsSync(oldImgFull) && sha256File(oldImgFull) === stagingHash) {
    throw new Error(
      `image déposée identique à l'existante — remplacement annulé : la maquette staging « ${staging.filename} » ` +
      `possède le même SHA256 (${stagingHash.slice(0, 16)}…) que l'image vivante « ${oldImgName} » du produit-${rank}. ` +
      `ABORT complet : aucune écriture de contenu.js, staging conservé. ` +
      `Déposez la VRAIE nouvelle image dans site-web/images/_staging/ puis relancez « Déployer ».`
    );
  }

  // 3c. Copie vers un fichier temporaire → vérification SHA256 du temporaire → renommage
  //     atomique (même volume) → vérification IMMÉDIATE du fichier vivant : images/produit-N.<ext>
  //     doit être octet-pour-octet la maquette staging, sinon ABORT complet.
  const tmpFull = `${targetFull}.deploy-tmp`;
  try {
    fs.copyFileSync(staging.fullPath, tmpFull);
    const tmpHash = sha256File(tmpFull);
    if (tmpHash !== stagingHash) {
      throw new Error(`SHA256 du fichier temporaire ${path.basename(tmpFull)} (${tmpHash.slice(0, 16)}…) ≠ maquette staging (${stagingHash.slice(0, 16)}…).`);
    }
    fs.renameSync(tmpFull, targetFull); // renommage atomique : jamais d'image vivante partielle
    const liveHash = sha256File(targetFull);
    if (liveHash !== stagingHash) {
      throw new Error(`SHA256 de l'image vivante ${newImageRel} (${liveHash.slice(0, 16)}…) ≠ maquette staging (${stagingHash.slice(0, 16)}…).`);
    }
  } catch (deployErr) {
    // ABORT complet : aucune écriture contenu.js, staging conservé, image vivante restaurée si altérée
    try { fs.rmSync(tmpFull, { force: true, recursive: true, maxRetries: 2 }); } catch (e2) { /* nettoyage best-effort */ }
    const oldSnapshot = (oldImgFull && path.basename(oldImgFull) === newName)
      ? path.join(backupResult.backupFolder, `images_${oldImgName}`)
      : null;
    if (oldSnapshot && fs.existsSync(oldSnapshot) && fs.existsSync(targetFull)) {
      try { fs.copyFileSync(oldSnapshot, targetFull); } catch (e2) { console.warn('Restauration image vivante:', e2.message); }
    }
    throw new Error(
      `copie d'image échouée : ${deployErr.message} — ABORT complet : aucune écriture de contenu.js, ` +
      `staging conservé (site-web/images/_staging/${staging.filename}).`
    );
  }

  // 4. Si l'extension déposée ≠ ancienne : suppression de l'ancienne image (même rang, pas de
  //    doublon) — UNIQUEMENT APRÈS vérification SHA256 de la nouvelle image vivante.
  let oldImgDeleted = false;
  if (oldImgName && oldImgName !== newName && oldImgFull && fs.existsSync(oldImgFull)) {
    try { fs.unlinkSync(oldImgFull); oldImgDeleted = true; } catch (e) { console.warn('Suppression ancienne image:', e.message); }
  }

  // 5. Réécriture de la fiche N dans contenu.js (BOM + CRLF préservés, AUCUN décalage)
  rewriteProductAtRank(rank, champs, newImageRel);

  // 6. Purge du staging + méta-données (l'image déployée est désormais l'image vivante)
  clearReplacementStaging();

  // 7. Journal des Intégrations : « REMPLACEMENT produit-N »
  const now = new Date();
  appendToJournal({
    type: 'REMPLACEMENT',
    id: `rep_${Date.now()}`,
    date: now.toLocaleString('fr-FR'),
    isoDate: now.toISOString(),
    produit: `produit-${rank}`,
    productRank: rank,
    nouveauNom: champs.nom,
    ancienNom: oldProduct.nom || '(sans nom)',
    ancienPrix: oldProduct.prix || '',
    prix: champs.prix,
    backupFolder: backupResult.relativeFolder,
    champs,
    imageSha256: stagingHash,
    statut: 'Remplacement Réussi via Groq Vision (copie image vérifiée SHA256)'
  });

  // 8. Commit + push site-web (fichiers ciblés uniquement — inclut la suppression
  //    de l'ancienne image si l'extension a changé)
  const commitFiles = [CONTENU_JS, targetFull];
  if (oldImgDeleted && oldImgFull) commitFiles.push(oldImgFull);
  const commitResult = commitAndPushSite(
    `chore: remplacement automatique produit-${rank} : « ${oldProduct.nom || 'œuvre'} » → « ${champs.nom} » (image vérifiée SHA256)`,
    commitFiles
  );

  return {
    success: true,
    type: 'REMPLACEMENT',
    productRank: rank,
    produit: `produit-${rank}`,
    ancienNom: oldProduct.nom || '(sans nom)',
    nouveauNom: champs.nom,
    prix: champs.prix,
    targetImageRel: newImageRel,
    imageSha256: stagingHash,
    backupFolder: backupResult.relativeFolder,
    backupName: backupResult.timestamp,
    commit: commitResult,
    messageClair: `L'œuvre n°${rank} « ${oldProduct.nom || 'sans nom'} » a été remplacée par « ${champs.nom} » (prix : ${champs.prix}). Aucun décalage : les autres fiches restent inchangées. Sauvegarde : ${backupResult.relativeFolder}.`
  };
}

/**
 * 🔄 Commit + push Git des fichiers ciblés dans le dépôt site-web.
 * Uniquement les fichiers du site sont ajoutés : les modifications de
 * développement en cours (moteur, serveur, UI) ne font PAS partie de ce commit.
 */
export function commitAndPushSite(message, files) {
  const results = { commit: null, push: null };
  const cwd = SITE_DIR;
  try {
    const rel = (files || []).map((f) => {
      const full = path.resolve(String(f));
      const base = path.resolve(cwd);
      if (!full.startsWith(base + path.sep)) {
        throw new Error(`Fichier hors du dépôt site-web : ${full}`);
      }
      return full.slice(base.length + 1).replace(/\\/g, '/');
    });
    spawnSync('git', ['add', '--', ...rel], { cwd });
    const commit = spawnSync('git', ['commit', '-m', message], { cwd });
    results.commit = {
      status: commit && commit.status,
      stdout: String(commit && commit.stdout || '').trim(),
      stderr: String(commit && commit.stderr || '').trim()
    };
  } catch (e) {
    results.commit = { error: e.message };
    return results;
  }
  try {
    const push = spawnSync('git', ['push'], { cwd });
    results.push = {
      status: push && push.status,
      stdout: String(push && push.stdout || '').trim(),
      stderr: String(push && push.stderr || '').trim()
    };
  } catch (e) {
    results.push = { error: e.message };
  }
  return results;
}

// ═════════════════════════════════════════════════════════════════════════════
// 💰 SYNCHRO PRIX — exécution cloisonnée des scripts registre/*.mjs
// (ajout Tour de Contrôle v2 : bouton « ⚡ Mise à jour des prix »)
// ═════════════════════════════════════════════════════════════════════════════

/**
 * 🔒 Masquage UNIQUE partagé (P2a C5 — server.js l'importe, aucun doublon).
 * Couvre : clés Groq (gsk_*** — assertion test-sync-prix conservée à l'identique),
 * clés ak_/sk_/pk_, Bearer, et les 4 valeurs d'env secrètes (jamais en clair).
 * Règle d'or : masquage AVANT toute troncature (voir masquerReponseBrute).
 */
export function masquerSecrets(texte) {
  let s = String(texte === undefined || texte === null ? '' : texte);
  s = s.replace(/gsk_[A-Za-z0-9]+/g, 'gsk_***');
  s = s.replace(/ak_[A-Za-z0-9_-]{4,}/g, 'ak_***');
  s = s.replace(/sk_[A-Za-z0-9_-]{4,}/g, 'sk_***');
  s = s.replace(/pk_[A-Za-z0-9_-]{4,}/g, 'pk_***');
  s = s.replace(/Bearer\s+[A-Za-z0-9._-]+/g, 'Bearer ***');
  const tower = String(process.env.TOWER_SYNC_TOKEN || '');
  if (tower.length >= 8) {
    s = s.split(tower).join('TOWER_***');
  }
  ['COMPOSIO_API_KEY', 'BUFFER_API_KEY', 'GROQ_API_KEY'].forEach((k) => {
    const v = String(process.env[k] || '');
    if (v.length >= 6) s = s.split(v).join(k + '_***');
  });
  return s;
}

/**
 * Réponse brute (GraphQL/HTTP) pour le journal : secrets masqués puis TRONQUÉE
 * à 2000 caractères (masquage AVANT troncature : jamais de secret tronqué).
 */
export function masquerReponseBrute(reponseBrute) {
  if (!reponseBrute) return undefined;
  return masquerSecrets(String(reponseBrute)).slice(0, 2000);
}

/**
 * 🧱 Liste blanche d'environnement transmise aux scripts de synchro.
 * Seules PATH, SystemRoot (Windows) et NODE_PATH sortent du process :
 * GROQ_* (ni aucune autre clé du .env) n'est JAMAIS transmis → la synchro
 * est 100 % indépendante de Groq, même sans clé ou avec une clé invalide.
 */
export function environnementSynchro() {
  const env = {};
  if (process.env.PATH !== undefined) env.PATH = process.env.PATH;
  const sysRoot = process.env.SystemRoot || process.env.SYSTEMROOT;
  if (sysRoot !== undefined) {
    env.SystemRoot = sysRoot;   // casse native Windows
    env.SYSTEMROOT = sysRoot;   // casse demandée par la spec
  }
  if (process.env.NODE_PATH !== undefined) env.NODE_PATH = process.env.NODE_PATH;
  return env;
}

/**
 * 🚀 spawnNode(script, args, onLog) — exécute un script Node avec l'env filtré.
 *
 *   - scriptPath : chemin absolu (ou relatif à ROOT_DIR) du script .mjs ;
 *   - args       : arguments CLI passés au script ;
 *   - onLog      : callback (ligneMasquée) appelé en streaming ligne par ligne ;
 *   - timeoutMs  : garde-fou 60 000 ms par défaut → kill forcé, code 124.
 *
 * Résolve TOUJOURS (ne rejette jamais) : { code, stdout, stderr, logs, timeout? }
 * stdout/stderr/logs sont systématiquement passés par masquerSecrets().
 */
export function spawnNode(scriptPath, args = [], onLog = null, timeoutMs = 60000) {
  return new Promise((resolve) => {
    const abs = path.isAbsolute(String(scriptPath))
      ? String(scriptPath)
      : path.join(ROOT_DIR, String(scriptPath));
    const logs = [];
    let stdoutTampon = '';
    let stderrTampon = '';
    let stdoutBrut = '';
    let stderrBrut = '';
    let termine = false;

    let child;
    try {
      child = spawn(process.execPath, [abs, ...args.map(String)], {
        cwd: ROOT_DIR,
        env: environnementSynchro(),
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true
      });
    } catch (err) {
      return resolve({
        code: -1,
        stdout: '',
        stderr: masquerSecrets('Erreur spawn : ' + err.message),
        logs: ['[engine] ⚠ Erreur spawn : ' + masquerSecrets(err.message)],
        error: err.message
      });
    }

    const pousserLigne = (canal, ligne) => {
      const masquee = masquerSecrets(ligne);
      const etiquetee = '[' + canal + '] ' + masquee;
      logs.push(etiquetee);
      if (typeof onLog === 'function') {
        try { onLog(etiquetee); } catch (e) { /* jamais bloquer le flux */ }
      }
    };

    const traiterFlux = (canal) => (data) => {
      const brut = data.toString('utf8');
      if (canal === 'stdout') { stdoutBrut += brut; } else { stderrBrut += brut; }
      const tampon = (canal === 'stdout' ? stdoutTampon : stderrTampon) + brut;
      const lignes = tampon.split(/\r?\n/);
      const reste = lignes.pop();
      if (canal === 'stdout') { stdoutTampon = reste; } else { stderrTampon = reste; }
      lignes.forEach((l) => pousserLigne(canal, l));
    };

    const viderTampons = () => {
      if (stdoutTampon) { pousserLigne('stdout', stdoutTampon); stdoutTampon = ''; }
      if (stderrTampon) { pousserLigne('stderr', stderrTampon); stderrTampon = ''; }
    };

    const timer = setTimeout(() => {
      if (termine) return;
      termine = true;
      try { child.kill('SIGKILL'); } catch (e) { /* déjà mort */ }
      viderTampons();
      pousserLigne('engine', '⏱ TIMEOUT ' + timeoutMs + ' ms — processus interrompu (kill)');
      resolve({
        code: 124,
        stdout: masquerSecrets(stdoutBrut),
        stderr: masquerSecrets(stderrBrut + '\n[engine] ⏱ TIMEOUT ' + timeoutMs + ' ms'),
        logs,
        timeout: true
      });
    }, timeoutMs);

    child.stdout.on('data', traiterFlux('stdout'));
    child.stderr.on('data', traiterFlux('stderr'));

    child.on('error', (err) => {
      if (termine) return;
      termine = true;
      clearTimeout(timer);
      pousserLigne('engine', '⚠ Erreur spawn : ' + err.message);
      resolve({
        code: -1,
        stdout: masquerSecrets(stdoutBrut),
        stderr: masquerSecrets(stderrBrut + '\n[engine] ' + err.message),
        logs,
        error: err.message
      });
    });

    child.on('close', (code) => {
      if (termine) return;
      termine = true;
      clearTimeout(timer);
      viderTampons();
      resolve({
        code: code === null ? -1 : code,
        stdout: masquerSecrets(stdoutBrut),
        stderr: masquerSecrets(stderrBrut),
        logs
      });
    });
  });
}
