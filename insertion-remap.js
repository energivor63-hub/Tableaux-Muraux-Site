/**
 * insertion-remap.js — REMAP DES IMAGES D'INSERTION EN TÊTE (ordre critique)
 * ═══════════════════════════════════════════════════════════════════════
 * Lors d'une insertion au rang 1, chaque image produit-N.ext devient
 * produit-(N+1).ext. L'ORDRE D'ITÉRATION EST LA CAUSE RACINE du doublon de
 * queue observé : une boucle CROISSANTE (tête → queue) réécrit la cible avant
 * de l'avoir déplacée et duplique le dernier rang, tandis qu'une boucle
 * DÉCROISSANTE (queue → tête) laisse toujours la cible N+1 libre.
 *
 * RÈGLE : itération N décroissante, produit-0 (maquette) jamais touché.
 * Fonction pure côté noms, I/O fs uniquement, testable sur un dossier
 * temporaire (banc : bijection SHA préservée, zéro doublon).
 * ═══════════════════════════════════════════════════════════════════════
 */
import fs from 'fs';
import path from 'path';

const PATTERN_PRODUIT = /^produit-(\d+)\.([a-zA-Z0-9]+)$/;

/**
 * Décale les images d'un rang (N → N+1) pour une insertion en tête.
 *
 * @param {string} imagesDir dossier des images (ex. site-web/images)
 * @param {{extensions?: string[]}} [options] extensions autorisées (défaut : toutes)
 * @returns {{shifted:number, moves:Array<{from:string,to:string}>, noop:boolean}}
 */
export function decalerImagesInsert(imagesDir, options = {}) {
  const vide = { shifted: 0, moves: [], noop: true };
  if (!imagesDir || !fs.existsSync(imagesDir)) return vide;
  let stat = null;
  try { stat = fs.statSync(imagesDir); } catch { return vide; }
  if (!stat.isDirectory()) return vide;

  const extensions = Array.isArray(options.extensions) && options.extensions.length
    ? new Set(options.extensions.map((e) => String(e).toLowerCase().replace(/^\./, '')))
    : null;

  const items = [];
  for (const fname of fs.readdirSync(imagesDir)) {
    const m = fname.match(PATTERN_PRODUIT);
    if (!m) continue;
    const num = parseInt(m[1], 10);
    if (!Number.isInteger(num) || num < 1) continue; // 🔒 produit-0 jamais décalé
    if (extensions && !extensions.has(m[2].toLowerCase())) continue;
    items.push({ num, fname, ext: m[2] });
  }
  if (!items.length) return vide;

  // Deux fichiers du MÊME rang + MÊME extension ne peuvent pas coexister dans
  // un dossier ; un couple jpg/png du même rang produit deux cibles distinctes
  // (2.jpg / 2.png) et reste donc sans collision.
  items.sort((a, b) => b.num - a.num); // 🔑 DESCENDANT : queue → tête, cible N+1 toujours libre

  const moves = [];
  for (const item of items) {
    const from = path.join(imagesDir, item.fname);
    const to = path.join(imagesDir, `produit-${item.num + 1}.${item.ext}`);
    fs.renameSync(from, to);
    moves.push({ from, to });
  }
  return { shifted: moves.length, moves, noop: false };
}

export default decalerImagesInsert;
